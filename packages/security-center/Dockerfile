FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY backend/package.json ./backend/
COPY packages/shell/package.json ./packages/shell/
COPY packages/vault-app/package.json ./packages/vault-app/
COPY packages/admin-app/package.json ./packages/admin-app/
COPY packages/security-center/package.json ./packages/security-center/

RUN npm ci

COPY tsconfig.base.json ./
COPY packages/security-center/ ./packages/security-center/

ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL

RUN npm run build -w packages/security-center

# ── Production image ──────────────────────────────────────────────────────────
FROM nginx:alpine
COPY --from=builder /app/packages/security-center/dist /usr/share/nginx/html
COPY packages/security-center/nginx.conf /etc/nginx/conf.d/default.conf

RUN chown -R nginx:nginx /usr/share/nginx/html && chmod -R 755 /usr/share/nginx/html

EXPOSE 3003
CMD ["nginx", "-g", "daemon off;"]
