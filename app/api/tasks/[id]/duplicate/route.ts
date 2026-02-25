import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    const orig = await pool.query("SELECT * FROM tasks WHERE id = $1 AND user_id = $2", [id, userId]);
    if (orig.rows.length === 0) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    const t = orig.rows[0];

    const countResult = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1", [userId]);
    const displayId = `T${parseInt(countResult.rows[0].count) + 101}`;

    const result = await pool.query(
      `INSERT INTO tasks (display_id, title, description, priority, status, due_date, recurring_rule, category_id, category_path, user_id)
       VALUES ($1, $2, $3, $4, 'Todo', $5, $6, $7, $8, $9) RETURNING *`,
      [displayId, t.title + " (Copy)", t.description, t.priority, t.due_date, t.recurring_rule, t.category_id, t.category_path, userId]
    );

    return NextResponse.json(result.rows[0]);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Duplicate task error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
