import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import { basename, join } from "node:path";
import { Router } from "express";
import { AppError } from "../middleware/AppError";
import { authorize } from "../middleware/roleMiddleware";
import { Student } from "../models/Student";
import { StudentDocument } from "../models/StudentDocument";
import { studentIdSchema } from "../models/StudentDto";
import { logger } from "../config/logger";
import {
  createStorageName,
  hasValidFileSignature,
  isAllowedDocumentType,
  studentDocumentDirectory,
  studentDocumentUpload,
} from "../utils/studentDocumentUpload";

const router = Router({ mergeParams: true });

router.use(authorize("Admin", "Teacher"));

router.use(async (req, _res, next) => {
  const studentId = req.params["studentId"];
  if (typeof studentId !== "string") {
    return next(new AppError("Invalid student ID", 400));
  }
  const parsedId = studentIdSchema.safeParse(studentId);
  if (!parsedId.success) {
    return next(new AppError("Invalid student ID", 400));
  }
  if (!(await Student.exists({ _id: parsedId.data }))) {
    return next(new AppError("Student not found", 404));
  }

  _res.locals.studentId = parsedId.data;
  return next();
});

router.get("/", async (_req, res) => {
  const documents = await StudentDocument.find({ studentId: res.locals.studentId })
    .sort({ createdAt: -1 })
    .lean();

  return res.json(
    documents.map((document) => ({
      _id: document._id.toString(),
      originalName: document.originalName,
      mimeType: document.mimeType,
      size: document.size,
      createdAt: document.createdAt.toISOString(),
    }))
  );
});

router.post("/", studentDocumentUpload.single("document"), async (req, res) => {
  const file = req.file;
  if (!file) {
    throw new AppError("Choose a document to upload", 400);
  }
  if (!req.user) {
    throw new AppError("Authentication required", 401);
  }
  if (!isAllowedDocumentType(file.mimetype) || !hasValidFileSignature(file.buffer, file.mimetype)) {
    throw new AppError("The document contents do not match its file type", 400);
  }

  await fs.mkdir(studentDocumentDirectory, { recursive: true });
  const storageName = createStorageName(file.mimetype);
  const filePath = join(studentDocumentDirectory, storageName);
  const originalName = basename(file.originalname.replace(/\\/g, "/"))
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .slice(0, 120) || `document${storageName.slice(storageName.lastIndexOf("."))}`;
  let fileSaved = false;

  try {
    await fs.writeFile(filePath, file.buffer, { flag: "wx" });
    fileSaved = true;
    const document = await StudentDocument.create({
      studentId: res.locals.studentId,
      storageName,
      originalName,
      mimeType: file.mimetype,
      size: file.size,
      uploadedBy: req.user.id,
    });

    return res.status(201).json({
      _id: document._id.toString(),
      originalName: document.originalName,
      mimeType: document.mimeType,
      size: document.size,
      createdAt: document.createdAt.toISOString(),
    });
  } catch (error) {
    if (fileSaved) {
      try {
        await fs.unlink(filePath);
      } catch (cleanupError) {
        logger.error({ err: cleanupError, filePath }, "Failed to clean up an incomplete document upload");
      }
    }
    throw error;
  }
});

router.get("/:documentId/download", async (req, res, next) => {
  const documentId = req.params["documentId"];
  if (typeof documentId !== "string" || !/^[\da-f]{24}$/i.test(documentId)) {
    throw new AppError("Invalid document ID", 400);
  }
  const document = await StudentDocument.findOne({
    _id: documentId,
    studentId: res.locals.studentId,
  });
  if (!document) {
    throw new AppError("Document not found", 404);
  }
  if (!/^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}\.(?:pdf|jpg|png)$/i.test(document.storageName)) {
    throw new Error("Invalid stored document filename");
  }

  const filePath = join(studentDocumentDirectory, document.storageName);
  try {
    await fs.access(filePath);
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
      throw new AppError("Document file not found", 404);
    }
    throw error;
  }

  return res.download(filePath, document.originalName, (error) => {
    if (error) next(error);
  });
});

export default router;
