FROM node:20-alpine AS builder
WORKDIR /app

# Copy root workspace manifests so npm can resolve the workspace graph
COPY package*.json ./
COPY backend/package.json ./backend/
COPY packages/shell/package.json ./packages/shell/
COPY packages/vault-app/package.json ./packages/vault-app/
COPY packages/admin-app/package.json ./packages/admin-app/

RUN npm ci

COPY tsconfig.base.json ./
COPY backend/ ./backend/

RUN npm run build -w backend

# ── Production image ──────────────────────────────────────────────────────────
FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production

# Run as non-root — reduces blast radius of any container escape
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

# Reuse hoisted node_modules from builder (avoids a second npm install)
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/backend/dist ./dist

RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 4000
CMD ["node", "dist/index.js"]
