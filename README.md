# Quantum Crypto Vault

Quantum Crypto Vault is a portfolio-grade secure web platform prototype for managing and monitoring cryptographic assets. It demonstrates a modular frontend architecture, secure API integration, browser-side cryptographic key generation, operational analytics, security posture visibility, Docker-based packaging, and CI validation.

The project is intentionally scoped as an application platform prototype. It is not a production cryptographic discovery engine, HSM, PKI, or post-quantum cryptography implementation. The focus is web application engineering around crypto-related workflows: inventory, key generation, audit trails, analytics, and security controls.

## Architecture

```text
quantum-crypto-vault/
├── backend/                  # Node.js + Express + TypeScript REST API
├── packages/
│   ├── shell/                # React 18 + Vite host application
│   ├── vault-app/            # Angular 19 remote for key management
│   ├── admin-app/            # Vue 3 remote for analytics and activity
│   └── security-center/      # React 18 remote for security posture
├── docker-compose.yml
├── package.json              # npm workspaces root
└── .github/workflows/ci.yml
```

## Applications

| App | Port | Stack | Purpose |
| --- | ---: | --- | --- |
| Backend API | 4000 | Node.js, Express, TypeScript | Auth, keys, stats, audit, health endpoints |
| Shell | 3000 | React, Vite, Zustand, React Router | Host app, login, routing, session timeout, remote loading |
| Vault App | 3001 | Angular 19, Webpack Module Federation | Key list, key generation, audit log |
| Admin App | 3002 | Vue 3, Pinia, Vite Federation | Stats dashboard and recent activity |
| Security Center | 3003 | React, Vite Federation | Security controls, health, limitations, recommendations |

## Key Features

- Micro-frontend architecture with a React host and Angular, Vue, and React remotes.
- REST API backend with Express and TypeScript.
- Access token stored only in frontend memory.
- Refresh token stored in an HttpOnly cookie.
- Refresh token rotation with JTI revocation.
- Access token revocation on logout.
- Rate limiting, CORS, CSP, and secure cookie handling.
- WebCrypto-based ECDH P-256 key generation in the browser.
- Private keys never leave the browser context.
- Audit log for key-related activity.
- Security Center with readiness score, service health, known limitations, and production recommendations.
- Dockerfiles for all services and Docker Compose orchestration.
- GitHub Actions CI for security audit, lint/typecheck/test/build, and Docker build validation.
- Dependabot configuration for npm and GitHub Actions updates.

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer
- Docker Desktop, optional but recommended for container validation

Use the repository Node version when available:

```bash
nvm use
```

## Local Setup

Install dependencies from the workspace root:

```bash
npm install
```

The backend includes demo-safe development defaults, so no environment file is required for the first run. If you want to override ports, JWT secrets, CORS origins, or crypto provider selection, copy `backend/.env.example` to `backend/.env` and edit it.

Start all applications:

```bash
npm start
```

This starts the backend, shell, Angular remote, Vue remote, and Security Center remote.

## Local URLs

- Shell: http://localhost:3000
- Vault App remote: http://localhost:3001
- Admin App remote: http://localhost:3002
- Security Center remote: http://localhost:3003
- Backend API: http://localhost:4000
- Health endpoint: http://localhost:4000/api/health

## Demo Credentials

```text
Email: admin@quantumcryptovault.com
Password: password123
```

These credentials are hardcoded for the local portfolio prototype. Do not use this model in production.

## Available Scripts

From the workspace root:

```bash
npm start              # Start all services locally
npm run start:backend  # Start only the backend
npm run start:shell    # Start only the React shell
npm run start:vault    # Start only the Angular remote
npm run start:admin    # Start only the Vue remote
npm run start:security # Start only the Security Center remote
npm run build          # Build all workspaces
npm run test           # Run all workspace tests
npm run lint           # Run workspace type/framework checks
```

## Testing

Run the full test suite:

```bash
npm test
```

Run a specific workspace:

```bash
npm run test -w backend
npm run test -w packages/shell
npm run test -w packages/vault-app
npm run test -w packages/security-center
```

The current suite covers backend auth and key routes, shell auth/routing/API behavior, Angular key generation and key list behavior, Vue admin dashboard state, and Security Center readiness/health UI behavior.

## Docker

Build and run the full stack with Docker Compose:

```bash
docker compose up --build
```

The Compose file defines demo-safe defaults, healthchecks, and starts the shell after backend and remotes are healthy. Override `ACCESS_SECRET` and `REFRESH_SECRET` for non-demo environments.

## CI/CD

GitHub Actions runs three jobs:

- `security`: installs dependencies and runs `npm audit --audit-level=high`.
- `quality`: runs lint, typecheck, tests, and builds across workspaces.
- `docker`: validates Docker image builds on pushes to `main`.

## Security Notes

This project demonstrates secure web application patterns, but it is not production-ready as-is. Known prototype limits include in-memory persistence, a hardcoded demo user, process-local token revocation sets, no real PQC provider, no SIEM integration, and no enterprise discovery sensors.

Recommended production next steps include persistent storage, Redis-backed token revocation, real user management, RBAC, observability, E2E testing, and a real cryptographic provider or HSM integration.
