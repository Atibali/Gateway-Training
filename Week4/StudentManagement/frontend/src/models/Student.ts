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

export interface StudentDocumentResponse {
  _id: string;
  originalName: string;
  mimeType: string;
  size: number;
  createdAt: string;
}

export type CreateStudentRequest = Omit<StudentResponse, "_id" | "createdAt">;
