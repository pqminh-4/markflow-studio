param(
  [Parameter(Mandatory = $true)]
  [string]$DockerHubUser,
  [string]$VersionTag = "v1.2.0"
)

$ErrorActionPreference = "Stop"

# Tự động định vị Docker CLI (kể cả khi chưa nằm trong PATH)
$dockerExe = (Get-Command docker -ErrorAction SilentlyContinue).Source
if (-not $dockerExe) {
  $candidate = "C:\Program Files\Docker\Docker\resources\bin\docker.exe"
  if (Test-Path $candidate) {
    $env:PATH += ";C:\Program Files\Docker\Docker\resources\bin"
    $dockerExe = $candidate
  } else {
    throw "Không tìm thấy docker.exe. Vui lòng cài đặt hoặc mở Docker Desktop."
  }
}

Write-Host "=== 1. Kiểm tra Docker Desktop Daemon ===" -ForegroundColor Cyan
docker info --format "Docker Engine {{.ServerVersion}} ({{.OSType}}/{{.Architecture}})"
if ($LASTEXITCODE -ne 0) {
  throw "Docker Desktop chưa khởi động! Hãy mở ứng dụng Docker Desktop trước khi chạy script."
}

$rootDir = Split-Path -Parent $PSScriptRoot
Push-Location $rootDir

try {
  Write-Host "`n=== 2. Build & gắn đa Tags cho Backend Image (root workspace context) ===" -ForegroundColor Cyan
  docker build -f ./backend/Dockerfile `
               -t "${DockerHubUser}/markflow-backend:${VersionTag}" `
               -t "${DockerHubUser}/markflow-backend:latest" `
               -t "${DockerHubUser}/markflow-backend:prod" `
               .

  Write-Host "`n=== 3. Build & gắn đa Tags cho Frontend Image (root workspace context) ===" -ForegroundColor Cyan
  docker build -f ./frontend/Dockerfile `
               -t "${DockerHubUser}/markflow-frontend:${VersionTag}" `
               -t "${DockerHubUser}/markflow-frontend:latest" `
               -t "${DockerHubUser}/markflow-frontend:prod" `
               .

  Write-Host "`n=== 4. Push tất cả Tags lên Docker Hub Public ===" -ForegroundColor Cyan
  Write-Host "(Đảm bảo bạn đã đăng nhập trước bằng lệnh: docker login)" -ForegroundColor Yellow
  foreach ($repo in @("markflow-backend", "markflow-frontend")) {
    foreach ($tag in @($VersionTag, "latest", "prod")) {
      $full = "${DockerHubUser}/${repo}:${tag}"
      Write-Host " -> Pushing $full ..." -ForegroundColor Green
      docker push $full
    }
  }

  Write-Host "`nHOÀN TẤT! Kiểm tra Public Registry tại:" -ForegroundColor Green
  Write-Host "  https://hub.docker.com/r/${DockerHubUser}/markflow-backend"
  Write-Host "  https://hub.docker.com/r/${DockerHubUser}/markflow-frontend"
} finally {
  Pop-Location
}
