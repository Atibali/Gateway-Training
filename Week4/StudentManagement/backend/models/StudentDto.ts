import { z } from "zod";

export const createStudentRequestSchema = z.object({
  name: z.string().trim().min(3, "Name must contain at least 3 characters"),
  email: z.string().trim().email(),
  course: z.string().trim().min(1),
});
export const studentPaginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});
export const studentIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid student ID");

export type CreateStudentRequest = z.infer<typeof createStudentRequestSchema>;
export type StudentPaginationQuery = z.infer<typeof studentPaginationQuerySchema>;

export interface StudentResponse {
  _id: string;
  name: string;
  email: string;
  course: string;
  createdAt: string;
}

export interface StudentPageData {
  students: StudentResponse[];
  hasNextPage: boolean;
}

export function toStudentResponse(student: {
  _id: { toString(): string };
  name: string;
  email: string;
  course: string;
  createdAt: Date;
}): StudentResponse {
  return {
    _id: student._id.toString(),
    name: student.name,
    email: student.email,
    course: student.course,
    createdAt: student.createdAt.toISOString(),
  };
}
