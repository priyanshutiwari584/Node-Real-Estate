/* config/db.ts */
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI!);
    console.log(
      `[DB] Connected: ${conn.connection.host}:${conn.connection.db?.databaseName}`,
    );
  } catch (err: unknown) {
    console.error("[DB] Connection failed:", (err as Error).message);
    process.exit(1);
  }
};

export default connectDB;
