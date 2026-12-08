import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase(uri: string = env.MONGO_URI): Promise<mongoose.Connection> {
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
  });
  return mongoose.connection;
}

export async function disconnectDatabase(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}
