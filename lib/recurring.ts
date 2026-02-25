import { addDays, addWeeks, addMonths, addYears, startOfDay } from "date-fns";
import pool from "./db";

export async function processRecurringTasks(): Promise<number> {
  const result = await pool.query(
    `SELECT * FROM tasks WHERE recurring_rule != 'None' AND status = 'Done' AND archived = false AND due_date < CURRENT_DATE`
  );

  for (const task of result.rows) {
    let nextDue = new Date(task.due_date);
    const today = startOfDay(new Date());

    while (nextDue < today) {
      switch (task.recurring_rule) {
        case "Daily": nextDue = addDays(nextDue, 1); break;
        case "Weekly": nextDue = addWeeks(nextDue, 1); break;
        case "Monthly": nextDue = addMonths(nextDue, 1); break;
        case "Yearly": nextDue = addYears(nextDue, 1); break;
      }
    }

    await pool.query(
      `UPDATE tasks SET status = 'Todo', due_date = $1, updated_at = NOW() WHERE id = $2`,
      [nextDue.toISOString().split("T")[0], task.id]
    );
    await pool.query(
      `INSERT INTO activity_log (action, task_id, task_title, category_path, user_id) VALUES ($1, $2, $3, $4, $5)`,
      ["Recurring reset", task.id, task.title, task.category_path || "", task.user_id]
    );
  }

  if (result.rows.length > 0) {
    console.log(`Processed ${result.rows.length} recurring tasks`);
  }
  return result.rows.length;
}
