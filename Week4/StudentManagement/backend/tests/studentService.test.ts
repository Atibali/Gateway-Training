import { describe, expect, it, vi } from "vitest";
import { createStudentService } from "../services/studentService";
import type { CreateStudentRequest, StudentResponse } from "../models/StudentDto";

const request: CreateStudentRequest = {
  name: "A Student",
  email: "STUDENT@example.com",
  course: "Computer Science",
};

const response: StudentResponse = {
  _id: "student-1",
  name: "A Student",
  email: "student@example.com",
  course: "Computer Science",
  createdAt: "2025-01-02T03:04:05.000Z",
};

function createRepository(emailExists = false) {
  return {
    existsByEmail: vi.fn(async (_email: string) => emailExists),
    create: vi.fn(async (_student: CreateStudentRequest) => response),
    findAll: vi.fn(async () => [response]),
    findPage: vi.fn(async (_page: number, _pageSize: number) => ({
      students: [response],
      hasNextPage: false,
    })),
    invalidateStudentPagesCache: vi.fn(),
    deleteById: vi.fn(async (_id: string) => true),
  };
}

describe("student service", () => {
  it("normalizes the email before creating a student", async () => {
    const repository = createRepository();
    const service = createStudentService(repository);

    await expect(service.create(request)).resolves.toEqual(response);
    expect(repository.existsByEmail).toHaveBeenCalledWith("student@example.com");
    expect(repository.create).toHaveBeenCalledWith({
      ...request,
      email: "student@example.com",
    });
    expect(repository.invalidateStudentPagesCache).toHaveBeenCalledOnce();
  });

  it("rejects an email that is already registered", async () => {
    const repository = createRepository(true);
    const service = createStudentService(repository);

    await expect(service.create(request)).rejects.toMatchObject({
      message: "A student with that email already exists",
      statusCode: 409,
    });
    expect(repository.create).not.toHaveBeenCalled();
  });

  it("requests only the requested student page from the repository", async () => {
    const repository = createRepository();
    const service = createStudentService(repository);

    await expect(service.getPage(2, 10)).resolves.toEqual({
      students: [response],
      hasNextPage: false,
    });
    expect(repository.findPage).toHaveBeenCalledWith(2, 10);
  });

  it("reports a missing student when a delete finds no record", async () => {
    const repository = createRepository();
    repository.deleteById.mockResolvedValue(false);
    const service = createStudentService(repository);

    await expect(service.delete("missing-id")).rejects.toMatchObject({
      message: "Student not found",
      statusCode: 404,
    });
    expect(repository.invalidateStudentPagesCache).not.toHaveBeenCalled();
  });

  it("invalidates cached pages after deleting a student", async () => {
    const repository = createRepository();
    const service = createStudentService(repository);

    await expect(service.delete("student-1")).resolves.toBeUndefined();
    expect(repository.invalidateStudentPagesCache).toHaveBeenCalledOnce();
  });
});
