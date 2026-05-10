FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY backend/package.json ./backend/
COPY packages/shell/package.json ./packages/shell/
COPY packages/vault-app/package.json ./packages/vault-app/
COPY packages/admin-app/package.json ./packages/admin-app/

RUN npm ci

COPY tsconfig.base.json ./
COPY packages/vault-app/ ./packages/vault-app/

ARG API_URL
ENV API_URL=$API_URL
ARG VAULT_APP_URL
ENV VAULT_APP_URL=$VAULT_APP_URL

RUN npm run build -w packages/vault-app

# ── Production image ──────────────────────────────────────────────────────────
FROM nginx:alpine
COPY --from=builder /app/packages/vault-app/dist /usr/share/nginx/html
COPY packages/vault-app/nginx.conf /etc/nginx/conf.d/default.conf

RUN chown -R nginx:nginx /usr/share/nginx/html && chmod -R 755 /usr/share/nginx/html

EXPOSE 3001
CMD ["nginx", "-g", "daemon off;"]
