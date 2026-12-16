import { model, Schema } from "mongoose";

const studentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    course: { type: String, required: true, trim: true },
    userId: { type: Schema.Types.ObjectId, ref: "User", required: false, index: true },
  },
  { timestamps: true }
);

studentSchema.index({ createdAt: -1, _id: -1 });

export const Student = model("Student", studentSchema);
