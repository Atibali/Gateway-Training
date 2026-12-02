import { describe, expect, it } from "vitest";
import request from "supertest";
import { createApp } from "../app";

describe("API health check", () => {
  it("returns an ok status", async () => {
    const response = await request(createApp()).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });

  it("returns a JSON 404 for an unknown API route", async () => {
    const response = await request(createApp()).get("/api/missing");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "API route not found",
      statusCode: 404,
    });
  });

  it("returns structured validation errors for an invalid login body", async () => {
    const response = await request(createApp())
      .post("/api/auth/login")
      .send({ email: "not-an-email", password: "" });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      success: false,
      message: "Validation failed",
      statusCode: 400,
      errors: expect.arrayContaining([
        expect.objectContaining({ field: "email" }),
        expect.objectContaining({ field: "password" }),
      ]),
    });
  });

  it("returns a structured 400 for malformed JSON", async () => {
    const response = await request(createApp())
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{invalid");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid JSON request body",
      statusCode: 400,
    });
  });
});
