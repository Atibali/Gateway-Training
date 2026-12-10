import { AppError } from "../middleware/AppError";
import type {
  CreateStudentRequest,
  StudentPageData,
  StudentResponse,
} from "../models/StudentDto";

export interface StudentServiceRepository {
  existsByEmail(email: string): Promise<boolean>;
  create(student: CreateStudentRequest): Promise<StudentResponse>;
  findAll(): Promise<StudentResponse[]>;
  findPage(page: number, pageSize: number): Promise<StudentPageData>;
  invalidateStudentPagesCache(): void;
  deleteById(id: string): Promise<boolean>;
}

export function createStudentService(repository: StudentServiceRepository) {
  return {
    getAll: () => repository.findAll(),
    getPage: (page: number, pageSize: number) => repository.findPage(page, pageSize),

    async create(input: CreateStudentRequest): Promise<StudentResponse> {
      const student = { ...input, email: input.email.toLowerCase() };
      if (await repository.existsByEmail(student.email)) {
        throw new AppError("A student with that email already exists", 409);
      }

      const createdStudent = await repository.create(student);
      repository.invalidateStudentPagesCache();
      return createdStudent;
    },

    async delete(id: string): Promise<void> {
      if (!(await repository.deleteById(id))) {
        throw new AppError("Student not found", 404);
      }
      repository.invalidateStudentPagesCache();
    },
  };
}
