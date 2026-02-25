import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const result = await pool.query(
      "SELECT c.*, (SELECT COUNT(*) FROM tasks t WHERE t.category_id = c.id AND t.archived = false) as task_count FROM categories c WHERE c.user_id = $1 AND c.archived = false ORDER BY c.path",
      [userId]
    );
    return NextResponse.json(result.rows);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Get categories error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const body = await req.json();
    const { name, path, parent_id, color } = body;
    if (!name || !path) {
      return NextResponse.json({ error: "Name and path are required" }, { status: 400 });
    }

    const result = await pool.query(
      "INSERT INTO categories (name, path, parent_id, user_id, color) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [name, path, parent_id || null, userId, color || "#6366f1"]
    );
    return NextResponse.json(result.rows[0]);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Create category error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
