# Stage 1: Build React + Vite TypeScript bundle using npm workspaces (glibc for Rolldown/Vite 8)
FROM node:22-slim AS builder

WORKDIR /app

COPY package.json package-lock.json ./
COPY frontend/package.json ./frontend/package.json
COPY backend/package.json ./backend/package.json

RUN npm ci --workspace=markflow-frontend --include-workspace-root=false --no-audit --no-fund

COPY shared-brand-kit/brand-tokens.json ./shared-brand-kit/brand-tokens.json
COPY frontend ./frontend

RUN npm --workspace=markflow-frontend run build

# Stage 2: Serve static SPA + Reverse Proxy /api via lightweight Nginx
FROM nginx:1.27-alpine AS runner

COPY frontend/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/frontend/dist /usr/share/nginx/html

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -qO- http://127.0.0.1/ >/dev/null 2>&1 || exit 1

CMD ["nginx", "-g", "daemon off;"]
