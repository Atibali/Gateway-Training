import { describe, expect, it } from "vitest";
import { createStudentRequestSchema, toStudentResponse } from "../models/StudentDto";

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
      __v: 0,
    };

    expect(toStudentResponse(databaseStudent)).toEqual({
      _id: "student-1",
      name: "Student Name",
      email: "student@example.com",
      course: "Computer Science",
    });
  });
});
