import { Router } from "express";
import { AppError } from "../middleware/AppError";
import { authenticate } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { validateBody } from "../middleware/validateBody";
import studentDocumentRoutes from "./studentDocumentRoutes";
import {
  createStudentRequestSchema,
  studentIdSchema,
  studentPaginationQuerySchema,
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
