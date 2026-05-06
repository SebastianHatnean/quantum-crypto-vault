import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../index";
import { revokedRefreshJtis } from "../store/inMemory";

const ACCESS_SECRET = "ci-test-access-secret-not-used-in-production";
const REFRESH_SECRET = "ci-test-refresh-secret-not-used-in-production";

beforeAll(() => {
  process.env.ACCESS_SECRET = ACCESS_SECRET;
  process.env.REFRESH_SECRET = REFRESH_SECRET;
  process.env.NODE_ENV = "test";
});

// ── /login ─────────────────────────────────────────────────────────────────

describe("POST /api/auth/login", () => {
  it("returns 401 on wrong credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "bad@test.com", password: "wrong" });

    expect(res.status).toBe(401);
    expect(res.body).toMatchObject({ error: "Unauthorized" });
  });

  it("returns accessToken + user on valid credentials", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@quantumcryptovault.com", password: "password123" });

    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTruthy();
    expect(res.body.user).toMatchObject({ id: "1", email: "admin@quantumcryptovault.com" });
  });

  it("sets an HttpOnly, SameSite=Strict refresh cookie on login", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@quantumcryptovault.com", password: "password123" });

    const setCookie = res.headers["set-cookie"] as string[] | string | undefined;
    const cookieHeader = Array.isArray(setCookie) ? setCookie.join("; ") : setCookie ?? "";

    expect(cookieHeader).toMatch(/refreshToken=/);
    expect(cookieHeader).toMatch(/HttpOnly/i);
    expect(cookieHeader).toMatch(/SameSite=Strict/i);
  });
});

// ── /refresh ────────────────────────────────────────────────────────────────

describe("POST /api/auth/refresh", () => {
  async function login() {
    return request(app)
      .post("/api/auth/login")
      .send({ email: "admin@quantumcryptovault.com", password: "password123" });
  }

  function extractCookie(res: request.Response): string {
    const setCookie = res.headers["set-cookie"] as string[] | string | undefined;
    return Array.isArray(setCookie) ? setCookie[0] : setCookie ?? "";
  }

  it("returns 401 when no refresh cookie is present", async () => {
    const res = await request(app).post("/api/auth/refresh");
    expect(res.status).toBe(401);
  });

  it("returns a new accessToken and rotates the refresh cookie", async () => {
    const loginRes = await login();
    const cookie = extractCookie(loginRes);

    const refreshRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", cookie);

    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.accessToken).toBeTruthy();
    expect(refreshRes.body.accessToken).not.toBe(loginRes.body.accessToken);

    // A new Set-Cookie header means the cookie was rotated
    const newCookie = extractCookie(refreshRes);
    expect(newCookie).toBeTruthy();
    expect(newCookie).not.toBe(cookie);
  });

  it("rejects replay — the same refresh token cannot be used twice", async () => {
    const loginRes = await login();
    const cookie = extractCookie(loginRes);

    // First refresh succeeds
    await request(app).post("/api/auth/refresh").set("Cookie", cookie);

    // Replaying the original (now-revoked) token must fail
    const replayRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", cookie);

    expect(replayRes.status).toBe(401);
    expect(replayRes.body.error).toBe("Token already used");
  });

  it("rejects a token whose sessionIat exceeds the absolute session ceiling", async () => {
    // Craft a refresh token whose sessionIat is 8 days in the past (ceiling is 7 days)
    const pastSessionIat = Math.floor(Date.now() / 1000) - 8 * 24 * 60 * 60;
    const expiredToken = jwt.sign(
      { id: "1", jti: "expired-session-jti", sessionIat: pastSessionIat },
      REFRESH_SECRET,
      { expiresIn: "7d" },
    );

    const res = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", `refreshToken=${expiredToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Session expired");
  });

  it("rejects a tampered / invalid refresh token", async () => {
    const res = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", "refreshToken=not-a-valid-jwt");

    expect(res.status).toBe(401);
  });

  afterEach(() => {
    // Clean up any JTIs added during this describe block so tests don't bleed into each other
    revokedRefreshJtis.clear();
  });
});

// ── /logout ──────────────────────────────────────────────────────────────────

describe("POST /api/auth/logout", () => {
  it("returns 204 and clears the refresh cookie", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@quantumcryptovault.com", password: "password123" });

    const rawCookie = loginRes.headers["set-cookie"] as unknown as string[];
    const cookie = rawCookie[0];

    const logoutRes = await request(app)
      .post("/api/auth/logout")
      .set("Cookie", cookie)
      .set("Authorization", `Bearer ${loginRes.body.accessToken as string}`);

    expect(logoutRes.status).toBe(204);

    const setCookie = logoutRes.headers["set-cookie"] as unknown as string[] | undefined;
    const cookieHeader = Array.isArray(setCookie) ? setCookie.join("; ") : "";
    // Cookie cleared = Max-Age=0 or Expires in the past
    expect(cookieHeader).toMatch(/Max-Age=0|expires=Thu, 01 Jan 1970/i);
  });

  it("returns 204 even without a cookie (idempotent logout)", async () => {
    const res = await request(app).post("/api/auth/logout");
    expect(res.status).toBe(204);
  });

  afterEach(() => {
    revokedRefreshJtis.clear();
  });
});

// ── Access-token JTI revocation after logout ──────────────────────────────

describe("Access token revocation on logout", () => {
  it("revokes the access token JTI so protected routes return 401 after logout", async () => {
    const loginRes = await request(app)
      .post("/api/auth/login")
      .send({ email: "admin@quantumcryptovault.com", password: "password123" });

    const { accessToken } = loginRes.body as { accessToken: string };
    const cookie = (loginRes.headers["set-cookie"] as unknown as string[])[0];

    // Verify the token works before logout
    const beforeLogout = await request(app)
      .get("/api/keys")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(beforeLogout.status).toBe(200);

    // Logout
    await request(app)
      .post("/api/auth/logout")
      .set("Cookie", cookie)
      .set("Authorization", `Bearer ${accessToken}`);

    // Same token must now be rejected
    const afterLogout = await request(app)
      .get("/api/keys")
      .set("Authorization", `Bearer ${accessToken}`);
    expect(afterLogout.status).toBe(401);
  });

  afterEach(() => {
    revokedRefreshJtis.clear();
  });
});
