FROM node:20-alpine AS builder
WORKDIR /app

COPY package*.json ./
COPY backend/package.json ./backend/
COPY packages/shell/package.json ./packages/shell/
COPY packages/vault-app/package.json ./packages/vault-app/
COPY packages/admin-app/package.json ./packages/admin-app/

RUN npm ci

COPY tsconfig.base.json ./
COPY packages/shell/ ./packages/shell/

ARG VITE_API_URL
ENV VITE_API_URL=$VITE_API_URL
ARG VAULT_APP_URL
ENV VAULT_APP_URL=$VAULT_APP_URL
ARG ADMIN_APP_URL
ENV ADMIN_APP_URL=$ADMIN_APP_URL
ARG SECURITY_CENTER_URL
ENV SECURITY_CENTER_URL=$SECURITY_CENTER_URL

RUN npm run build -w packages/shell

# ── Production image ──────────────────────────────────────────────────────────
FROM nginx:alpine
COPY --from=builder /app/packages/shell/dist /usr/share/nginx/html
COPY packages/shell/nginx.conf /etc/nginx/conf.d/default.conf

# nginx worker processes run as the unprivileged nginx user by default;
# the master process needs root to bind the port then drops privileges.
RUN chown -R nginx:nginx /usr/share/nginx/html && chmod -R 755 /usr/share/nginx/html

EXPOSE 3000
CMD ["nginx", "-g", "daemon off;"]
