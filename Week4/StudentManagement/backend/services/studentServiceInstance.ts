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
  async findPage(page, pageSize) {
    const students = await Student.find()
      .select("_id name email course")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize + 1)
      .lean();
    return {
      students: students.slice(0, pageSize).map(toStudentResponse),
      hasNextPage: students.length > pageSize,
    };
  },
  async deleteById(id) {
    return (await Student.findByIdAndDelete(id)) !== null;
  },
});
