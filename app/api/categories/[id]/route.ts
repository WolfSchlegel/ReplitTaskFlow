import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    const body = await req.json();
    const { name, color } = body;
    if (!name || typeof name !== "string" || name.trim().length === 0) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    const result = await pool.query(
      "UPDATE categories SET name = $1, color = COALESCE($2, color) WHERE id = $3 AND user_id = $4 RETURNING *",
      [name, color, id, userId]
    );
    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }
    return NextResponse.json(result.rows[0]);
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    await pool.query("DELETE FROM categories WHERE id = $1 AND user_id = $2", [id, userId]);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
