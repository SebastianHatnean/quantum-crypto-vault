const DEMO_ACCESS_SECRET = "quantum-crypto-vault-demo-access-secret";
const DEMO_REFRESH_SECRET = "quantum-crypto-vault-demo-refresh-secret";

export function getAccessSecret(): string {
  return process.env.ACCESS_SECRET ?? DEMO_ACCESS_SECRET;
}

export function getRefreshSecret(): string {
  return process.env.REFRESH_SECRET ?? DEMO_REFRESH_SECRET;
}

export function getPort(): number {
  return Number(process.env.PORT) || 4000;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isTest(): boolean {
  return process.env.NODE_ENV === "test";
}
