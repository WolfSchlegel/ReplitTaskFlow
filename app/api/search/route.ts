import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function GET(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const { searchParams } = new URL(req.url);
    const q = searchParams.get("q");
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const category = searchParams.get("category");

    if (!q || q.trim().length === 0) {
      return NextResponse.json([]);
    }

    let query = `SELECT t.*, c.name as category_name FROM tasks t LEFT JOIN categories c ON t.category_id = c.id
                 WHERE t.user_id = $1 AND t.archived = false AND (t.title ILIKE $2 OR t.description ILIKE $2 OR t.category_path ILIKE $2)`;
    const params: any[] = [userId, `%${q}%`];
    let idx = 3;

    if (status) { query += ` AND t.status = $${idx++}`; params.push(status); }
    if (priority) { query += ` AND t.priority = $${idx++}`; params.push(priority); }
    if (category) { query += ` AND t.category_id = $${idx++}`; params.push(category); }

    query += " ORDER BY t.updated_at DESC LIMIT 50";

    const result = await pool.query(query, params);
    return NextResponse.json(result.rows);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Search error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
