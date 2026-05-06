import jwt from "jsonwebtoken";
import type { Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import type { AuthenticatedRequest } from "../middleware/auth.middleware";

describe("authenticate middleware", () => {
  beforeAll(() => {
    process.env.ACCESS_SECRET = "test-access-secret";
  });

  it("returns 401 when Authorization header is missing", () => {
    const req = { headers: {} } as unknown as AuthenticatedRequest;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({ error: "Unauthorized" });
    expect(next).not.toHaveBeenCalled();
  });

  it("returns 401 when token is invalid", () => {
    const req = {
      headers: { authorization: "Bearer invalid-token" },
    } as unknown as AuthenticatedRequest;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(status).toHaveBeenCalledWith(401);
    expect(json).toHaveBeenCalledWith({ error: "Invalid token" });
    expect(next).not.toHaveBeenCalled();
  });

  it("calls next and populates req.user when token is valid", () => {
    const token = jwt.sign(
      { id: "1", email: "admin@quantumcryptovault.com" },
      process.env.ACCESS_SECRET!,
    );

    const req = {
      headers: { authorization: `Bearer ${token}` },
    } as unknown as AuthenticatedRequest;
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const res = { status } as unknown as Response;
    const next: NextFunction = jest.fn();

    authenticate(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.user).toEqual({ id: "1", email: "admin@quantumcryptovault.com" });
  });
});
