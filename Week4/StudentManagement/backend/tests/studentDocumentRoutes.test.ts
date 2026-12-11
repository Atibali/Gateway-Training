import jwt from "jsonwebtoken";
import request from "supertest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../app";
import { Student } from "../models/Student";
import { StudentDocument } from "../models/StudentDocument";

const jwtSecret = "student-document-test-secret";
const studentId = "507f1f77bcf86cd799439011";
const previousJwtSecret = process.env.JWT_SECRET;

function tokenFor(role: "Admin" | "Teacher" | "Student"): string {
  return jwt.sign({ id: studentId, role }, jwtSecret);
}

describe("student document uploads", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = jwtSecret;
  });

  afterEach(() => {
    vi.restoreAllMocks();
    if (previousJwtSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousJwtSecret;
    }
  });

  it("requires authentication and staff authorization", async () => {
    const app = createApp();
    const anonymousResponse = await request(app)
      .get(`/api/students/${studentId}/documents`);
    const studentResponse = await request(app)
      .get(`/api/students/${studentId}/documents`)
      .set("Authorization", `Bearer ${tokenFor("Student")}`);

    expect(anonymousResponse.status).toBe(401);
    expect(studentResponse.status).toBe(403);
  });

  it("rejects a file with an unsupported media type", async () => {
    vi.spyOn(Student, "exists").mockResolvedValue({ _id: studentId } as never);

    const response = await request(createApp())
      .post(`/api/students/${studentId}/documents`)
      .set("Authorization", `Bearer ${tokenFor("Admin")}`)
      .attach("document", Buffer.from("not a supported document"), {
        filename: "notes.txt",
        contentType: "text/plain",
      });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      success: false,
      message: "Only PDF, JPEG, and PNG documents are allowed",
      statusCode: 400,
    });
  });

  it("rejects a file whose contents do not match its declared type", async () => {
    vi.spyOn(Student, "exists").mockResolvedValue({ _id: studentId } as never);

    const response = await request(createApp())
      .post(`/api/students/${studentId}/documents`)
      .set("Authorization", `Bearer ${tokenFor("Teacher")}`)
      .attach("document", Buffer.from("not a PDF"), {
        filename: "notes.pdf",
        contentType: "application/pdf",
      });

    expect(response.status).toBe(400);
    expect(response.body).toMatchObject({
      success: false,
      message: "The document contents do not match its file type",
      statusCode: 400,
    });
  });

  it("rejects files larger than 5 MB", async () => {
    vi.spyOn(Student, "exists").mockResolvedValue({ _id: studentId } as never);

    const response = await request(createApp())
      .post(`/api/students/${studentId}/documents`)
      .set("Authorization", `Bearer ${tokenFor("Admin")}`)
      .attach("document", Buffer.alloc(5 * 1024 * 1024 + 1), {
        filename: "large.pdf",
        contentType: "application/pdf",
      });

    expect(response.status).toBe(413);
    expect(response.body).toMatchObject({
      success: false,
      message: "Document must be 5 MB or smaller",
      statusCode: 413,
    });
  });

  it("scopes downloads to documents belonging to the requested student", async () => {
    vi.spyOn(Student, "exists").mockResolvedValue({ _id: studentId } as never);
    const findDocument = vi.spyOn(StudentDocument, "findOne").mockResolvedValue(null);

    const response = await request(createApp())
      .get(`/api/students/${studentId}/documents/507f1f77bcf86cd799439012/download`)
      .set("Authorization", `Bearer ${tokenFor("Teacher")}`);

    expect(response.status).toBe(404);
    expect(findDocument).toHaveBeenCalledWith({
      _id: "507f1f77bcf86cd799439012",
      studentId,
    });
  });
});
