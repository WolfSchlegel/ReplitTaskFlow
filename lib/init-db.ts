import fs from "fs";
import path from "path";
import pool from "./db";

let initialized = false;

export async function initDB() {
  if (initialized) return;
  try {
    const schema = fs.readFileSync(path.join(process.cwd(), "schema.sql"), "utf8");
    await pool.query(schema);
    initialized = true;
    console.log("Database schema initialized");
  } catch (err) {
    console.error("Database init error:", err);
  }
}
