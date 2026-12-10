import { Student } from "../models/Student";
import { toStudentResponse } from "../models/StudentDto";
import type { StudentPageData } from "../models/StudentDto";
import { createStudentService } from "./studentService";
import { TtlCache } from "../utils/ttlCache";

const studentPageCache = new TtlCache<StudentPageData>(30_000, 100);
let studentPageCacheGeneration = 0;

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
    const cacheKey = `${page}:${pageSize}`;
    const cachedPage = studentPageCache.get(cacheKey);
    if (cachedPage) return cachedPage;

    const generation = studentPageCacheGeneration;
    const students = await Student.find()
      .select("_id name email course")
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * pageSize)
      .limit(pageSize + 1)
      .lean();
    const pageData = {
      students: students.slice(0, pageSize).map(toStudentResponse),
      hasNextPage: students.length > pageSize,
    };
    if (generation === studentPageCacheGeneration) {
      studentPageCache.set(cacheKey, pageData);
    }
    return pageData;
  },
  invalidateStudentPagesCache() {
    studentPageCacheGeneration += 1;
    studentPageCache.clear();
  },
  async deleteById(id) {
    return (await Student.findByIdAndDelete(id)) !== null;
  },
});
