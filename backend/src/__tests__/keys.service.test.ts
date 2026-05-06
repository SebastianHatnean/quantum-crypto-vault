import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../index";

describe("keys routes auth and behavior", () => {
  beforeAll(() => {
    process.env.ACCESS_SECRET = "test-access-secret";
  });

  it("returns 401 for GET /api/keys without token", async () => {
    const response = await request(app).get("/api/keys");
    expect(response.status).toBe(401);
  });

  it("returns 401 for POST /api/keys without token", async () => {
    const response = await request(app).post("/api/keys").send({
      name: "Key A",
      algorithm: "ECDH",
      publicKey: "{\"kty\":\"EC\"}",
      fingerprint: "aa:bb:cc",
    });

    expect(response.status).toBe(401);
  });

  it("returns 404 for DELETE /api/keys/nonexistent with valid token", async () => {
    const token = jwt.sign(
      { id: "1", email: "admin@quantumcryptovault.com" },
      process.env.ACCESS_SECRET!,
    );

    const response = await request(app)
      .delete("/api/keys/nonexistent")
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(404);
  });
});
