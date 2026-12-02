import apiClient from "../api/apiClient";
import type { CreateStudentRequest, StudentResponse } from "../models/Student";

export const studentService = {
  getAll: async (): Promise<StudentResponse[]> => {
    const response = await apiClient.get<StudentResponse[]>("/students");
    return response.data;
  },

  create: async (student: CreateStudentRequest): Promise<StudentResponse> => {
    const response = await apiClient.post<StudentResponse>("/students", student);
    return response.data;
  },
};