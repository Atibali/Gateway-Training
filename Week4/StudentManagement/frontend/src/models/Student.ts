export interface StudentResponse {
  _id: string;
  name: string;
  email: string;
  course: string;
}

export type CreateStudentRequest = Omit<StudentResponse, "_id">;
