import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { bulkActionSchema } from "@/lib/validations";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const body = await req.json();
    const parsed = bulkActionSchema.safeParse(body);
    if (!parsed.success) {
      const msg = parsed.error.issues?.[0]?.message || parsed.error.message || "Validation failed";
      return NextResponse.json({ error: msg }, { status: 400 });
    }
    const { taskIds, action, value } = parsed.data;

    let updated = 0;

    for (const id of taskIds) {
      let result;
      switch (action) {
        case "change_status":
          if (!["Todo", "In Progress", "On Hold", "Done"].includes(value || "")) {
            return NextResponse.json({ error: "Invalid status value" }, { status: 400 });
          }
          result = await pool.query(
            "UPDATE tasks SET status = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *",
            [value, id, userId]
          );
          break;
        case "change_priority":
          if (!["Low", "Medium", "High"].includes(value || "")) {
            return NextResponse.json({ error: "Invalid priority value" }, { status: 400 });
          }
          result = await pool.query(
            "UPDATE tasks SET priority = $1, updated_at = NOW() WHERE id = $2 AND user_id = $3 RETURNING *",
            [value, id, userId]
          );
          break;
        case "archive":
          result = await pool.query(
            "UPDATE tasks SET archived = true, updated_at = NOW() WHERE id = $1 AND user_id = $2 RETURNING *",
            [id, userId]
          );
          break;
        case "delete":
          result = await pool.query("DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING id", [id, userId]);
          break;
        default:
          return NextResponse.json({ error: "Invalid action" }, { status: 400 });
      }
      if (result && result.rows.length > 0) updated++;
    }

    return NextResponse.json({ success: true, updated });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Bulk action error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
