import { Router } from "express";
import { z } from "zod";
import { authenticate } from "../middleware/authMiddleware";
import { authorize } from "../middleware/roleMiddleware";
import { AppError } from "../middleware/AppError";
import { validateBody } from "../middleware/validateBody";
import { Student } from "../models/Student";

const router = Router();
const studentSchema = z.object({
  name: z.string().trim().min(3, "Name must contain at least 3 characters"),
  email: z.string().trim().email(),
  course: z.string().trim().min(1),
});

router.use(authenticate);

router.get("/", async (_req, res) => {
  const students = await Student.find().sort({ createdAt: -1 });
  return res.json(students);
});

router.post("/", authorize("Admin", "Teacher"), validateBody(studentSchema), async (req, res) => {
  const student = await Student.create(req.body);
  return res.status(201).json(student);
});

router.delete("/:id", authorize("Admin"), async (req, res) => {
  const student = await Student.findByIdAndDelete(req.params.id);
  if (!student) {
    throw new AppError("Student not found", 404);
  }
  return res.status(204).end();
});

export default router;
