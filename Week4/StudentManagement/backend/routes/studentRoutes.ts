import { Router } from "express";
import { AppError } from "../middleware/AppError";
import { authenticate } from "../middleware/authMiddleware";
import { authorizeOwnerOrRole } from "../middleware/authorizationMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { validateBody } from "../middleware/validateBody";
import { Student } from "../models/Student";
import studentDocumentRoutes from "./studentDocumentRoutes";
import {
  createStudentRequestSchema,
  studentIdSchema,
  studentPaginationQuerySchema,
  toStudentResponse,
  type StudentResponse,
} from "../models/StudentDto";
import { studentService } from "../services/studentServiceInstance";

const router = Router();

router.use(authenticate);
router.use("/:studentId/documents", studentDocumentRoutes);

router.get("/", async (req, res) => {
  if (req.query.page !== undefined || req.query.pageSize !== undefined) {
    const parsedQuery = studentPaginationQuerySchema.safeParse(req.query);
    if (!parsedQuery.success) {
      throw new AppError("Invalid pagination parameters", 400);
    }

    const { page, pageSize } = parsedQuery.data;
    const result = await studentService.getPage(page, pageSize);
    return res.json({
      ...result,
      page,
      pageSize,
    });
  }

  const students = await studentService.getAll();
  return res.json(students);
});

router.get(
  "/:id",
  (req, _res, next) => {
    const parsedId = studentIdSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      return next(new AppError("Invalid student ID", 400));
    }
    return next();
  },
  authorizeOwnerOrRole({
    allowedRoles: ["Admin", "Teacher", "Student"],
    bypassRoles: ["Admin", "Teacher"],
    loadResource: async (req) =>
      await Student.findById(req.params.id)
        .select("_id name email course userId createdAt")
        .lean(),
    getOwnerId: (student) => student.userId?.toString() ?? null,
    // Hide existence with 404 when a Student requests another student's record (prevents ID enumeration).
    unauthorizedStatus: 404,
    notFoundMessage: "Student not found",
    attachResource: (res, student) => {
      res.locals.student = toStudentResponse(student);
    },
  }),
  (_req, res) => res.json(res.locals.student as StudentResponse)
);

router.post("/", authorize("Admin", "Teacher"), validateBody(createStudentRequestSchema), async (req, res) => {
  const student = await studentService.create(req.body);
  return res.status(201).json(student);
});

router.delete("/:id", authorize("Admin"), async (req, res) => {
  const parsedId = studentIdSchema.safeParse(req.params.id);
  if (!parsedId.success) {
    throw new AppError("Invalid student ID", 400);
  }
  await studentService.delete(parsedId.data);
  return res.status(204).end();
});

export default router;
