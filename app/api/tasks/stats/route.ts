import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const total = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false", [userId]);
    const inProgress = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status = 'In Progress'", [userId]);
    const completed = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status = 'Done'", [userId]);
    const overdue = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1 AND archived = false AND status != 'Done' AND due_date < CURRENT_DATE", [userId]);

    return NextResponse.json({
      total: parseInt(total.rows[0].count),
      inProgress: parseInt(inProgress.rows[0].count),
      completed: parseInt(completed.rows[0].count),
      overdue: parseInt(overdue.rows[0].count),
    });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Stats error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
