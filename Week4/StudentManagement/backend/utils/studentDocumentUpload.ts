import { randomUUID } from "node:crypto";
import multer from "multer";
import { extname, resolve } from "node:path";
import { AppError } from "../middleware/AppError";
import type { StudentDocumentMimeType } from "../models/StudentDocument";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ["application/pdf", ".pdf"],
  ["image/jpeg", ".jpg"],
  ["image/png", ".png"],
]);

export const studentDocumentDirectory = resolve(process.cwd(), "uploads");

export function isAllowedDocumentType(mimeType: string): mimeType is StudentDocumentMimeType {
  return allowedTypes.has(mimeType);
}

export const studentDocumentUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE, files: 1, fields: 0, parts: 1 },
  fileFilter: (_req, file, callback) => {
    const expectedExtension = allowedTypes.get(file.mimetype);
    const extension = extname(file.originalname).toLowerCase();
    const extensionMatches = file.mimetype === "image/jpeg"
      ? [".jpg", ".jpeg"].includes(extension)
      : extension === expectedExtension;
    if (!expectedExtension || !extensionMatches) {
      return callback(new AppError("Only PDF, JPEG, and PNG documents are allowed", 400));
    }

    return callback(null, true);
  },
});

export function hasValidFileSignature(buffer: Buffer, mimeType: StudentDocumentMimeType): boolean {
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  }
  if (mimeType === "image/png") {
    return buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  }
  if (mimeType === "image/jpeg") {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  return false;
}

export function createStorageName(mimeType: StudentDocumentMimeType): string {
  const extension = allowedTypes.get(mimeType);
  if (!extension) {
    throw new AppError("Unsupported document type", 400);
  }
  return `${randomUUID()}${extension}`;
}
