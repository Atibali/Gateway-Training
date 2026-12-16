import { model, Schema, Types } from "mongoose";

export type StudentDocumentMimeType = "application/pdf" | "image/jpeg" | "image/png";

export interface StudentDocumentRecord {
  _id: Types.ObjectId;
  studentId: Types.ObjectId;
  storageName: string;
  originalName: string;
  mimeType: StudentDocumentMimeType;
  size: number;
  uploadedBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const studentDocumentSchema = new Schema<StudentDocumentRecord>(
  {
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    storageName: { type: String, required: true, unique: true },
    originalName: { type: String, required: true },
    mimeType: {
      type: String,
      enum: ["application/pdf", "image/jpeg", "image/png"],
      required: true,
    },
    size: { type: Number, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: true }
);

export const StudentDocument = model<StudentDocumentRecord>("StudentDocument", studentDocumentSchema);
