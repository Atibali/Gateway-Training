import { describe, expect, it } from "vitest";
import {
  createStudentRequestSchema,
  studentPaginationQuerySchema,
  toStudentResponse,
} from "../models/StudentDto";

describe("student request and response models", () => {
  it("trims and validates student creation input", () => {
    expect(
      createStudentRequestSchema.parse({
        name: " Student Name ",
        email: " student@example.com ",
        course: " Computer Science ",
      }),
    ).toEqual({
      name: "Student Name",
      email: "student@example.com",
      course: "Computer Science",
    });
  });

  it("exposes only the public student response fields", () => {
    const databaseStudent = {
      _id: { toString: () => "student-1" },
      name: "Student Name",
      email: "student@example.com",
      course: "Computer Science",
      createdAt: new Date("2025-01-02T03:04:05-05:00"),
      __v: 0,
    };

    expect(toStudentResponse(databaseStudent)).toEqual({
      _id: "student-1",
      name: "Student Name",
      email: "student@example.com",
      course: "Computer Science",
      createdAt: "2025-01-02T08:04:05.000Z",
    });
  });

  it("defaults pagination and rejects page sizes over the maximum", () => {
    expect(studentPaginationQuerySchema.parse({})).toEqual({ page: 1, pageSize: 10 });
    expect(studentPaginationQuerySchema.safeParse({ page: "0" }).success).toBe(false);
    expect(studentPaginationQuerySchema.safeParse({ pageSize: "51" }).success).toBe(false);
  });
});
