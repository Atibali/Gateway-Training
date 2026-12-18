import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app";

describe("NoSQL injection protection", () => {
  it("rejects MongoDB operator keys in request body", async () => {
    const response = await request(createApp())
      .post("/api/auth/login")
      .send({ email: { $ne: null }, password: { $gt: "" } });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid characters in request input",
      statusCode: 400,
    });
  });

  it("rejects MongoDB operator keys in query parameters", async () => {
    const response = await request(createApp()).get("/api/students?page[$gt]=1");

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      success: false,
      message: "Invalid characters in request input",
      statusCode: 400,
    });
  });
});
