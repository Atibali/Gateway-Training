import apiClient from "../api/apiClient";
import type {
  CreateStudentRequest,
  StudentDocumentResponse,
  StudentPageResponse,
  StudentResponse,
} from "../models/Student";

export const studentService = {
  getPage: async (page: number, pageSize: number): Promise<StudentPageResponse> => {
    const response = await apiClient.get<StudentPageResponse>("/students", {
      params: { page, pageSize },
    });
    return response.data;
  },

  getAll: async (): Promise<StudentResponse[]> => {
    const response = await apiClient.get<StudentResponse[]>("/students");
    return response.data;
  },

  create: async (student: CreateStudentRequest): Promise<StudentResponse> => {
    const response = await apiClient.post<StudentResponse>("/students", student);
    return response.data;
  },

  getDocuments: async (studentId: string): Promise<StudentDocumentResponse[]> => {
    const response = await apiClient.get<StudentDocumentResponse[]>(`/students/${studentId}/documents`);
    return response.data;
  },

  uploadDocument: async (studentId: string, file: File): Promise<StudentDocumentResponse> => {
    const formData = new FormData();
    formData.append("document", file);
    const response = await apiClient.post<StudentDocumentResponse>(
      `/students/${studentId}/documents`,
      formData
    );
    return response.data;
  },

  downloadDocument: async (studentId: string, documentId: string): Promise<Blob> => {
    const response = await apiClient.get<Blob>(
      `/students/${studentId}/documents/${documentId}/download`,
      { responseType: "blob" }
    );
    return response.data;
  },
};