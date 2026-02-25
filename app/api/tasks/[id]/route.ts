import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { taskSchema } from "@/lib/validations";
import { initDB } from "@/lib/init-db";

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    const result = await pool.query(
      "SELECT t.*, u.name as created_by_name FROM tasks t JOIN users u ON t.user_id = u.id WHERE t.id = $1 AND t.user_id = $2",
      [id, userId]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }
    return NextResponse.json(result.rows[0]);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Get task error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    const body = await req.json();
    const parsed = taskSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues?.[0]?.message || parsed.error.message || "Validation failed";
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    const { title, description, priority, status, due_date, recurring_rule, category_path } = parsed.data;

    let categoryId = null;
    if (category_path) {
      const catResult = await pool.query("SELECT id FROM categories WHERE path = $1 AND user_id = $2", [category_path, userId]);
      if (catResult.rows.length > 0) categoryId = catResult.rows[0].id;
    }

    const oldTask = await pool.query("SELECT status FROM tasks WHERE id = $1 AND user_id = $2", [id, userId]);
    if (oldTask.rows.length === 0) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    const result = await pool.query(
      `UPDATE tasks SET title=$1, description=$2, priority=$3, status=$4, due_date=$5, recurring_rule=$6, category_id=$7, category_path=$8, updated_at=NOW()
       WHERE id=$9 AND user_id=$10 RETURNING *`,
      [title, description || "", priority || "Medium", status || "Todo", due_date || null, recurring_rule || "None", categoryId, category_path || "", id, userId]
    );

    let action = "Updated";
    if (oldTask.rows[0].status !== status) {
      if (status === "Done") action = "Completed";
      else if (status === "On Hold") action = "Put on hold";
      else action = "Updated";
    }

    await pool.query(
      "INSERT INTO activity_log (action, task_id, task_title, category_path, user_id) VALUES ($1, $2, $3, $4, $5)",
      [action, id, title, category_path || "", userId]
    );

    return NextResponse.json(result.rows[0]);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Update task error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    await pool.query("DELETE FROM tasks WHERE id = $1 AND user_id = $2", [id, userId]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Delete task error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
