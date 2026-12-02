import { Router } from "express";
import { AppError } from "../middleware/AppError";
import { authenticate } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { validateBody } from "../middleware/validateBody";
import { createStudentRequestSchema, studentIdSchema } from "../models/StudentDto";
import { studentService } from "../services/studentServiceInstance";

const router = Router();

router.use(authenticate);

router.get("/", async (_req, res) => {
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
