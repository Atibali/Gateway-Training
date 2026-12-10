export interface StudentResponse {
  _id: string;
  name: string;
  email: string;
  course: string;
  createdAt: string;
}

export interface StudentPageResponse {
  students: StudentResponse[];
  page: number;
  pageSize: number;
  hasNextPage: boolean;
}

export type CreateStudentRequest = Omit<StudentResponse, "_id" | "createdAt">;
