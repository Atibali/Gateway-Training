import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { AppError } from "../middleware/AppError";
import { validateBody } from "../middleware/validateBody";
import { User } from "../models/User";

const router = Router();
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post("/login", validateBody(loginSchema), async (req, res) => {
  const user = await User.findOne({ email: req.body.email.toLowerCase() }).select("+password");
  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    throw new AppError("Invalid email or password", 401);
  }

  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured");
  }

  const token = jwt.sign(
    { id: user.id, role: user.role },
    secret,
    { expiresIn: "1d" }
  );
  return res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

export default router;
