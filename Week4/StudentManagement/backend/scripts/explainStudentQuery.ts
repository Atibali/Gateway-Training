import "dotenv/config";
import mongoose from "mongoose";
import { connectDatabase } from "../config/database";
import { Student } from "../models/Student";

async function explainStudentListQuery(): Promise<void> {
  await connectDatabase();
  try {
    const explanation = await Student.find()
      .select("_id name email course")
      .sort({ createdAt: -1, _id: -1 })
      .limit(10)
      .explain("executionStats");

    console.log(JSON.stringify(explanation, null, 2));
  } finally {
    await mongoose.disconnect();
  }
}

explainStudentListQuery().catch((error: unknown) => {
  console.error("Could not explain the student list query:", error);
  process.exitCode = 1;
});
