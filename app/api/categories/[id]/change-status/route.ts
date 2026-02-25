import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await initDB();
    const userId = await requireAuth();
    const { id } = await params;

    const body = await req.json();
    const { status } = body;

    await pool.query(
      "UPDATE tasks SET status = $1, updated_at = NOW() WHERE category_id = $2 AND user_id = $3 AND archived = false",
      [status, id, userId]
    );
    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
