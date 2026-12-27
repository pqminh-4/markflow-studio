# Stage 1: Install workspace deps, generate Prisma Client & compile Backend TypeScript
FROM node:22-slim AS builder

WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
COPY backend/prisma ./backend/prisma

RUN npm ci --workspace=markflow-backend --include-workspace-root=false --no-audit --no-fund
RUN npx prisma generate --schema=backend/prisma/schema.prisma

COPY shared-brand-kit/brand-tokens.json ./shared-brand-kit/brand-tokens.json
COPY backend/tsconfig.json ./backend/tsconfig.json
COPY backend/src ./backend/src
COPY backend/assets ./backend/assets
RUN npm --workspace=markflow-backend run build

# Stage 2: Production runtime image (minimal footprint, non-root user, offline Prisma CLI)
FROM node:22-slim AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=4000

RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates curl \
  && rm -rf /var/lib/apt/lists/*

COPY package.json package-lock.json ./
COPY backend/package.json ./backend/package.json
COPY frontend/package.json ./frontend/package.json
COPY backend/prisma ./backend/prisma

RUN npm ci --workspace=markflow-backend --include-workspace-root=false --omit=dev --no-audit --no-fund

# Copy generated Prisma Client + local Prisma CLI binary from builder so startup runs offline without downloading via npx
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/prisma ./node_modules/prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma
COPY --from=builder /app/node_modules/.bin/prisma ./node_modules/.bin/prisma

COPY --from=builder /app/backend/dist ./backend/dist
COPY --from=builder /app/backend/assets ./backend/assets
COPY --from=builder /app/shared-brand-kit/brand-tokens.json ./shared-brand-kit/brand-tokens.json

RUN chown -R node:node /app
USER node

EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD curl -fsS http://127.0.0.1:4000/api/health || exit 1

CMD ["sh", "-c", "if [ -n \"$DATABASE_URL\" ]; then ./node_modules/.bin/prisma db push --skip-generate --schema=backend/prisma/schema.prisma || true; fi; node backend/dist/server.js"]
