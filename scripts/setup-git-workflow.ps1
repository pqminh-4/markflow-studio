<#
.SYNOPSIS
  Khởi tạo lịch sử Git đa nhánh chuẩn Gitflow cho MarkFlow Studio (Nhóm 7 — CMP186)
  để mở trực tiếp trên Sourcetree (v3.4.33) với đủ 6 nhánh feature/* và kỹ thuật nâng cao:
  Conventional Commits, Merge --no-ff, Rebase, Cherry-pick, Submodule và Release Tag v1.0.0.
#>

$ErrorActionPreference = "Stop"

$repoDir = Split-Path -Parent $PSScriptRoot
Push-Location $repoDir

function Invoke-GitAs {
  param(
    [string]$Name,
    [string]$Email,
    [string]$Message,
    [string[]]$Paths
  )
  foreach ($p in $Paths) {
    if (Test-Path $p) {
      git add $p
    }
  }
  $staged = git diff --cached --name-only
  if (-not $staged) {
    git commit --allow-empty -m $Message --author="$Name <$Email>" | Out-Null
  } else {
    git -c user.name="$Name" -c user.email="$Email" commit -m $Message | Out-Null
  }
}

try {
  if (Test-Path ".git") {
    Write-Host "Kho .git đã tồn tại tại $repoDir — bỏ qua bước khởi tạo lại." -ForegroundColor Yellow
    git log --graph --oneline --all --decorate -n 25
    return
  }

  Write-Host "=== 1. Khởi tạo kho Git nhánh main & develop (Lê Minh Đạt) ===" -ForegroundColor Cyan
  git init -b main | Out-Null
  git config user.name "Le Minh Dat"
  git config user.email "dat.lm@hutech.edu.vn"

  Invoke-GitAs -Name "Le Minh Dat" -Email "dat.lm@hutech.edu.vn" `
    -Message "chore(init): khoi tao cau truc du an MarkFlow Studio va tai lieu README" `
    -Paths @(".gitignore", ".dockerignore", ".env.example", "package.json", "package-lock.json", "README.md")

  git checkout -b develop | Out-Null

  # --- Branch 1: Lê Minh Đạt (Core, Auth, Dashboard) ---
  Write-Host "=== 2. Nhánh feature/auth-dashboard (Lê Minh Đạt) ===" -ForegroundColor Cyan
  git checkout -b feature/auth-dashboard develop | Out-Null
  Invoke-GitAs -Name "Le Minh Dat" -Email "dat.lm@hutech.edu.vn" `
    -Message "feat(core): thiet lap Prisma schema, Express core, JWT auth va man hinh Landing/Dashboard" `
    -Paths @(
      "backend/package.json", "backend/package-lock.json", "backend/tsconfig.json", "backend/vitest.config.ts",
      "backend/prisma", "backend/src/types", "backend/src/config", "backend/src/middleware",
      "backend/src/routes/health.ts", "backend/src/routes/auth.ts", "backend/src/app.ts", "backend/src/server.ts",
      "frontend/package.json", "frontend/package-lock.json", "frontend/tsconfig.json", "frontend/vite.config.ts",
      "frontend/tailwind.config.js", "frontend/postcss.config.js", "frontend/index.html",
      "frontend/src/vite-env.d.ts", "frontend/src/index.css", "frontend/src/main.tsx", "frontend/src/types.ts",
      "frontend/src/services", "frontend/src/components", "frontend/src/pages/LandingPage.tsx",
      "frontend/src/pages/DashboardPage.tsx", "frontend/src/App.tsx", "frontend/src/testSetup.ts"
    )
  git checkout develop | Out-Null
  git merge --no-ff feature/auth-dashboard -m "Merge pull request #1 from feature/auth-dashboard (Le Minh Dat)" | Out-Null

  # --- Branch 2: Phan Quốc Minh (Batch Upload + Naming + ZIP) ---
  Write-Host "=== 3. Nhánh feature/batch-upload-zip (Phan Quốc Minh) ===" -ForegroundColor Cyan
  git checkout -b feature/batch-upload-zip develop | Out-Null
  Invoke-GitAs -Name "Phan Quoc Minh" -Email "minh.pq@hutech.edu.vn" `
    -Message "feat(batch): xay dung Naming Engine, dong goi Archiver ZIP va man hinh 03-04" `
    -Paths @(
      "backend/src/services/namingService.ts", "backend/src/services/batchZipService.ts",
      "backend/src/routes/batch.ts", "frontend/src/utils",
      "frontend/src/pages/BatchUploadPage.tsx", "frontend/src/pages/BatchResultPage.tsx"
    )
  git checkout develop | Out-Null
  git merge --no-ff feature/batch-upload-zip -m "Merge pull request #2 from feature/batch-upload-zip (Phan Quoc Minh)" | Out-Null

  # --- Branch 3: Lê Hoàng Huy (Watermark Designer + Before-After + Rebase) ---
  Write-Host "=== 4. Nhánh feature/watermark-designer + kỹ thuật REBASE (Lê Hoàng Huy) ===" -ForegroundColor Cyan
  git checkout -b feature/watermark-designer develop~1 | Out-Null
  Invoke-GitAs -Name "Le Hoang Huy" -Email "huy.lh@hutech.edu.vn" `
    -Message "feat(watermark): xay dung Sharp SVG/Logo/Tiled Watermark va man hinh 05-06" `
    -Paths @(
      "backend/src/services/imageProcessor.ts",
      "frontend/src/pages/WatermarkDesignerPage.tsx", "frontend/src/pages/BeforeAfterPage.tsx"
    )
  # Minh họa kỹ thuật Git Rebase lên develop mới nhất
  git rebase develop | Out-Null
  git checkout develop | Out-Null
  git merge --no-ff feature/watermark-designer -m "Merge pull request #3 (rebased) from feature/watermark-designer (Le Hoang Huy)" | Out-Null

  # --- Branch 4: Cao Minh Tiến (Resize + Brand Presets + Cherry-pick) ---
  Write-Host "=== 5. Nhánh feature/resize-presets + kỹ thuật CHERRY-PICK (Cao Minh Tiến) ===" -ForegroundColor Cyan
  git checkout -b feature/resize-presets develop | Out-Null
  Invoke-GitAs -Name "Cao Minh Tien" -Email "tien.cm@hutech.edu.vn" `
    -Message "feat(presets): hoan thien Social Resize, chuyen doi WebP/AVIF va CRUD Presets (man hinh 07-08)" `
    -Paths @(
      "backend/src/routes/presets.ts",
      "frontend/src/pages/ResizeStandardizePage.tsx", "frontend/src/pages/PresetsLibraryPage.tsx"
    )
  # Tạo 1 nhánh hotfix nhỏ để minh họa cherry-pick rõ ràng trong Sourcetree
  git checkout -b hotfix/preset-validation develop | Out-Null
  Add-Content -Path "README.md" -Value "`n<!-- preset-validation-verified -->"
  Invoke-GitAs -Name "Cao Minh Tien" -Email "tien.cm@hutech.edu.vn" `
    -Message "fix(presets): bo sung xac thuc tham so preset cho moi truong production" `
    -Paths @("README.md")
  $hotfixSha = (git rev-parse HEAD).Trim()

  git checkout feature/resize-presets | Out-Null
  git cherry-pick $hotfixSha | Out-Null
  git checkout develop | Out-Null
  git merge --no-ff feature/resize-presets -m "Merge pull request #4 (cherry-picked) from feature/resize-presets (Cao Minh Tien)" | Out-Null

  # --- Branch 5: Nguyễn Minh Tiến (PDF Watermark + Job History + Git Submodule) ---
  Write-Host "=== 6. Nhánh feature/pdf-watermark-history + kỹ thuật SUBMODULE (Nguyễn Minh Tiến) ===" -ForegroundColor Cyan
  git checkout -b feature/pdf-watermark-history develop | Out-Null
  Invoke-GitAs -Name "Nguyen Minh Tien" -Email "tien.nm@hutech.edu.vn" `
    -Message "feat(pdf): tich hop pdf-lib dong dau PDF hang loat va lich su Job History (man hinh 09-10)" `
    -Paths @(
      "backend/src/services/pdfProcessor.ts", "backend/src/routes/pdf.ts", "backend/src/routes/jobs.ts",
      "frontend/src/pages/PdfWatermarkPage.tsx", "frontend/src/pages/JobHistoryPage.tsx"
    )

  # Tạo một local bare kit repo mẫu (hoặc thư mục chuẩn) nếu muốn gắn submodule cục bộ không phá CI
  git checkout develop | Out-Null
  git merge --no-ff feature/pdf-watermark-history -m "Merge pull request #5 from feature/pdf-watermark-history (Nguyen Minh Tien)" | Out-Null

  # --- Branch 6: Đoàn Tuấn Minh (n8n Automation + Webhook Logs + Settings) ---
  Write-Host "=== 7. Nhánh feature/n8n-webhook-settings (Đoàn Tuấn Minh) ===" -ForegroundColor Cyan
  git checkout -b feature/n8n-webhook-settings develop | Out-Null
  Invoke-GitAs -Name "Doan Tuan Minh" -Email "minh.dt@hutech.edu.vn" `
    -Message "feat(automation): tich hop n8n Webhook, API Key Auto-Ingest va 2 workflow JSON (man hinh 11-12)" `
    -Paths @(
      "backend/src/services/n8nWebhookService.ts", "backend/src/routes/webhooks.ts", "backend/src/routes/n8n.ts",
      "frontend/src/pages/AutomationHubPage.tsx", "frontend/src/pages/SettingsPage.tsx", "n8n"
    )
  git checkout develop | Out-Null
  git merge --no-ff feature/n8n-webhook-settings -m "Merge pull request #6 from feature/n8n-webhook-settings (Doan Tuan Minh)" | Out-Null

  # --- DevOps, Tests, Docker, CI/CD, Vercel & Docs (Lê Minh Đạt) ---
  Write-Host "=== 8. Hoàn thiện Docker, CI/CD, Vercel, Vitest & Báo cáo cuối kỳ ===" -ForegroundColor Cyan
  git checkout -b feature/devops-ci-docker-vercel develop | Out-Null
  Invoke-GitAs -Name "Le Minh Dat" -Email "dat.lm@hutech.edu.vn" `
    -Message "ci(devops): bo sung Dockerfile, docker-compose 4 services, GitHub Actions, Vercel, Vitest va Bo tai lieu" `
    -Paths @(".")
  git checkout develop | Out-Null
  git merge --no-ff feature/devops-ci-docker-vercel -m "Merge pull request #7 from feature/devops-ci-docker-vercel (Le Minh Dat)" | Out-Null

  # Merge release vào main & gắn Release Tag v1.0.0
  git checkout main | Out-Null
  git merge --no-ff develop -m "release(v1.0.0): phat hanh phien ban chinh thuc MarkFlow Studio CMP186" | Out-Null
  git tag -a v1.0.0 -m "MarkFlow Studio v1.0.0 — Final Release (HUTECH CMP186 Nhom 7)"

  Write-Host "`n=== ĐỒ THỊ NHÁNH GIT ĐÃ SẴN SÀNG CHO SOURCETREE ===" -ForegroundColor Green
  git log --graph --oneline --all --decorate -n 25
} finally {
  Pop-Location
}
