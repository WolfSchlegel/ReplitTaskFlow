import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { taskSchema } from "@/lib/validations";
import { initDB } from "@/lib/init-db";

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const due_from = searchParams.get("due_from");
    const due_to = searchParams.get("due_to");
    const sort = searchParams.get("sort");
    const archived = searchParams.get("archived");

    let query = "SELECT t.*, c.name as category_name FROM tasks t LEFT JOIN categories c ON t.category_id = c.id WHERE t.user_id = $1";
    const params: any[] = [userId];
    let idx = 2;

    if (archived === "true") {
      query += " AND t.archived = true";
    } else {
      query += " AND t.archived = false";
    }
    if (category) { query += ` AND t.category_id = $${idx++}`; params.push(category); }
    if (status) { query += ` AND t.status = $${idx++}`; params.push(status); }
    if (priority) { query += ` AND t.priority = $${idx++}`; params.push(priority); }
    if (due_from) { query += ` AND t.due_date >= $${idx++}`; params.push(due_from); }
    if (due_to) { query += ` AND t.due_date <= $${idx++}`; params.push(due_to); }

    switch (sort) {
      case "priority_desc": query += " ORDER BY CASE t.priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 WHEN 'Low' THEN 3 END"; break;
      case "priority_asc": query += " ORDER BY CASE t.priority WHEN 'Low' THEN 1 WHEN 'Medium' THEN 2 WHEN 'High' THEN 3 END"; break;
      case "due_date_asc": query += " ORDER BY t.due_date ASC NULLS LAST"; break;
      case "due_date_desc": query += " ORDER BY t.due_date DESC NULLS LAST"; break;
      case "status": query += " ORDER BY CASE t.status WHEN 'In Progress' THEN 1 WHEN 'Todo' THEN 2 WHEN 'On Hold' THEN 3 WHEN 'Done' THEN 4 END"; break;
      case "created_desc": query += " ORDER BY t.created_at DESC"; break;
      default: query += " ORDER BY CASE t.priority WHEN 'High' THEN 1 WHEN 'Medium' THEN 2 WHEN 'Low' THEN 3 END, t.created_at DESC";
    }

    const result = await pool.query(query, params);
    return NextResponse.json(result.rows);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Get tasks error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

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

    const countResult = await pool.query("SELECT COUNT(*) FROM tasks WHERE user_id = $1", [userId]);
    const displayId = `T${parseInt(countResult.rows[0].count) + 101}`;

    const result = await pool.query(
      `INSERT INTO tasks (display_id, title, description, priority, status, due_date, recurring_rule, category_id, category_path, user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [displayId, title, description || "", priority || "Medium", status || "Todo", due_date || null, recurring_rule || "None", categoryId, category_path || "", userId]
    );

    await pool.query(
      "INSERT INTO activity_log (action, task_id, task_title, category_path, user_id) VALUES ($1, $2, $3, $4, $5)",
      ["Created", result.rows[0].id, title, category_path || "", userId]
    );

    return NextResponse.json(result.rows[0]);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Create task error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
