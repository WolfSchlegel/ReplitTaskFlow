import { NextRequest, NextResponse } from "next/server";
import pool from "@/lib/db";
import { requireAuth } from "@/lib/session";
import { initDB } from "@/lib/init-db";

export async function POST(req: NextRequest) {
  try {
    await initDB();
    const userId = await requireAuth();

    const demoCategories = [
      { name: "Work", path: "Work", parent: null, color: "#6366f1" },
      { name: "Projects", path: "Work/Projects", parent: "Work", color: "#8b5cf6" },
      { name: "Client", path: "Work/Projects/Client", parent: "Work/Projects", color: "#a78bfa" },
      { name: "Website", path: "Work/Projects/Website", parent: "Work/Projects", color: "#7c3aed" },
      { name: "Internal", path: "Work/Projects/Internal", parent: "Work/Projects", color: "#6d28d9" },
      { name: "Mobile", path: "Work/Projects/Mobile", parent: "Work/Projects", color: "#5b21b6" },
      { name: "Meetings", path: "Work/Meetings", parent: "Work", color: "#3b82f6" },
      { name: "Team", path: "Work/Meetings/Team", parent: "Work/Meetings", color: "#2563eb" },
      { name: "Marketing", path: "Work/Marketing", parent: "Work", color: "#f59e0b" },
      { name: "Strategy", path: "Work/Marketing/Strategy", parent: "Work/Marketing", color: "#d97706" },
      { name: "Development", path: "Work/Development", parent: "Work", color: "#10b981" },
      { name: "Review", path: "Work/Development/Review", parent: "Work/Development", color: "#059669" },
      { name: "Personal", path: "Personal", parent: null, color: "#f97316" },
      { name: "Health", path: "Personal/Health", parent: "Personal", color: "#ef4444" },
      { name: "Exercise", path: "Personal/Health/Exercise", parent: "Personal/Health", color: "#dc2626" },
      { name: "Portfolio", path: "Personal/Projects", parent: "Personal", color: "#ec4899" },
      { name: "Portfolio", path: "Personal/Projects/Portfolio", parent: "Personal/Projects", color: "#db2777" },
      { name: "Home", path: "Home", parent: null, color: "#ef4444" },
    ];

    const catIds: Record<string, number> = {};
    for (const cat of demoCategories) {
      const parentId = cat.parent ? catIds[cat.parent] || null : null;
      const result = await pool.query(
        "INSERT INTO categories (name, path, parent_id, user_id, color) VALUES ($1, $2, $3, $4, $5) ON CONFLICT DO NOTHING RETURNING id",
        [cat.name, cat.path, parentId, userId, cat.color]
      );
      if (result.rows.length > 0) catIds[cat.path] = result.rows[0].id;
    }

    const today = new Date();
    const demoTasks = [
      { title: "Complete project proposal", desc: "Finalize the project proposal document for the client meeting next week. Include budget breakdown, timeline, and deliverables.", priority: "High", status: "In Progress", due: -1, cat: "Work/Projects/Client" },
      { title: "Review client feedback", desc: "Go through all client feedback from the last sprint and create action items.", priority: "High", status: "Todo", due: 1, cat: "Work/Projects/Client" },
      { title: "Team meeting preparation", desc: "Prepare agenda and slides for the weekly team meeting.", priority: "Medium", status: "Todo", due: 1, cat: "Work/Meetings/Team" },
      { title: "Marketing campaign strategy", desc: "Draft the Q1 marketing campaign strategy with target metrics.", priority: "Medium", status: "In Progress", due: 2, cat: "Work/Marketing/Strategy" },
      { title: "Website redesign mockups", desc: "Create high-fidelity mockups for the new website design.", priority: "High", status: "Done", due: -1, cat: "Work/Projects/Website" },
      { title: "Code review session", desc: "Review pull requests and provide feedback on code quality.", priority: "Medium", status: "Todo", due: 2, cat: "Work/Development/Review" },
      { title: "Morning workout routine", desc: "Complete morning workout including cardio and strength training.", priority: "Medium", status: "Todo", due: 0, cat: "Personal/Health/Exercise", recurring: "Daily" },
      { title: "Update portfolio website", desc: "Add recent projects and update skills section on portfolio.", priority: "Low", status: "Todo", due: 4, cat: "Personal/Projects/Portfolio" },
      { title: "Mobile app development", desc: "Continue development on the mobile app MVP features.", priority: "High", status: "On Hold", due: 5, cat: "Work/Projects/Mobile" },
      { title: "Sprint retrospective", desc: "Facilitate sprint retrospective meeting with the team.", priority: "Medium", status: "Todo", due: 3, cat: "Work/Meetings/Team" },
      { title: "Database optimization", desc: "Optimize database queries and add indexes for performance.", priority: "High", status: "In Progress", due: 1, cat: "Work/Development/Review" },
      { title: "Content calendar", desc: "Plan social media content calendar for next month.", priority: "Low", status: "Todo", due: 7, cat: "Work/Marketing/Strategy" },
      { title: "Client onboarding docs", desc: "Create onboarding documentation for new clients.", priority: "Medium", status: "In Progress", due: 3, cat: "Work/Projects/Client" },
      { title: "Security audit", desc: "Conduct security audit of the main application.", priority: "High", status: "Todo", due: 5, cat: "Work/Development/Review" },
      { title: "Grocery shopping", desc: "Weekly grocery shopping list.", priority: "Low", status: "Todo", due: 0, cat: "Home", recurring: "Weekly" },
      { title: "Read technical articles", desc: "Read and summarize latest tech articles.", priority: "Low", status: "Todo", due: 2, cat: "Personal/Health/Exercise" },
      { title: "API documentation", desc: "Update API documentation with new endpoints.", priority: "Medium", status: "In Progress", due: 2, cat: "Work/Development/Review" },
      { title: "Budget review", desc: "Review monthly project budgets and expenses.", priority: "Medium", status: "Todo", due: 5, cat: "Work/Projects/Internal" },
      { title: "UI component library", desc: "Build reusable UI component library for the design system.", priority: "Medium", status: "In Progress", due: 7, cat: "Work/Projects/Website" },
      { title: "Email newsletter", desc: "Draft and send monthly email newsletter.", priority: "Low", status: "Todo", due: 10, cat: "Work/Marketing/Strategy", recurring: "Monthly" },
      { title: "Performance review prep", desc: "Prepare for upcoming performance reviews.", priority: "High", status: "Todo", due: 6, cat: "Work/Meetings/Team" },
      { title: "Clean house", desc: "Weekly house cleaning routine.", priority: "Medium", status: "Todo", due: 0, cat: "Home", recurring: "Weekly" },
      { title: "Backup servers", desc: "Run backup on all production servers.", priority: "High", status: "Done", due: -2, cat: "Work/Development/Review" },
      { title: "Design system tokens", desc: "Define design tokens for spacing, typography, and colors.", priority: "Low", status: "Done", due: -3, cat: "Work/Projects/Website" },
    ];

    for (let i = 0; i < demoTasks.length; i++) {
      const t = demoTasks[i];
      const dueDate = new Date(today);
      dueDate.setDate(dueDate.getDate() + t.due);
      const catId = catIds[t.cat] || null;

      await pool.query(
        `INSERT INTO tasks (display_id, title, description, priority, status, due_date, recurring_rule, category_id, category_path, user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [`T${101 + i}`, t.title, t.desc, t.priority, t.status, dueDate.toISOString().split("T")[0], t.recurring || "None", catId, t.cat, userId]
      );

      await pool.query(
        "INSERT INTO activity_log (action, task_id, task_title, category_path, user_id, created_at) VALUES ($1, (SELECT id FROM tasks WHERE display_id = $2 AND user_id = $3), $4, $5, $3, $6)",
        ["Created", `T${101 + i}`, userId, t.title, t.cat, new Date(today.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000)]
      );
    }

    return NextResponse.json({ success: true, tasksImported: demoTasks.length });
  } catch (err: any) {
    if (err.message === "Authentication required") {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }
    console.error("Import demo error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
