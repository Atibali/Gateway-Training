import { Student } from "../models/Student";
import { toStudentResponse } from "../models/StudentDto";
import { createStudentService } from "./studentService";

export const studentService = createStudentService({
  async existsByEmail(email) {
    return (await Student.exists({ email })) !== null;
  },
  async create(input) {
    return toStudentResponse(await Student.create(input));
  },
  async findAll() {
    const students = await Student.find().sort({ createdAt: -1 });
    return students.map(toStudentResponse);
  },
  async deleteById(id) {
    return (await Student.findByIdAndDelete(id)) !== null;
  },
});
