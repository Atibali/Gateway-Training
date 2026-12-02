import "dotenv/config";
import { connectDatabase } from "./config/database";
import { logger } from "./config/logger";
import { createApp } from "./app";

async function startServer(): Promise<void> {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing. Add a long random secret to backend/.env.");
  }

  await connectDatabase();

  const port = Number(process.env.PORT) || 5000;
  createApp().listen(port, () => logger.info({ port }, "API listening"));
}

startServer().catch((error: unknown) => {
  logger.fatal({ err: error }, "Could not start the API");
  process.exitCode = 1;
});
