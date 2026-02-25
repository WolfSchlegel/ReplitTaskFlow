"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import { tasks } from "@/lib/api";
import { useAuth } from "@/components/auth-context";
import { format } from "date-fns";
import { ArrowLeft, Save, Copy, Archive, Trash2 } from "lucide-react";

interface Task {
  id: number;
  display_id: string;
  title: string;
  description: string | null;
  priority: string;
  status: string;
  due_date: string | null;
  category_path: string | null;
  recurring_rule: string | null;
  created_at: string;
  updated_at: string;
  created_by_name: string;
}

export default function TaskDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  useAuth();

  useEffect(() => {
    tasks.get(id)
      .then((t: Task) => { setTask(t); setLoading(false); })
      .catch(() => { setLoading(false); router.push("/tasks"); });
  }, [id, router]);

  const handleSave = async () => {
    if (!task) return;
    setSaving(true);
    try {
      await tasks.update(id, task);
      const updated = await tasks.get(id);
      setTask(updated);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to save");
    }
    setSaving(false);
  };

  const handleDuplicate = async () => {
    const dup = await tasks.duplicate(id);
    router.push(`/tasks/${dup.id}`);
  };

  const handleArchive = async () => {
    await tasks.archive(id);
    router.push("/tasks");
  };

  const handleDelete = async () => {
    if (confirm("Are you sure you want to delete this task?")) {
      await tasks.delete(id);
      router.push("/tasks");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner" />
      </div>
    );
  }

  if (!task) {
    return (
      <div className="text-center py-20 text-gray-500 dark:text-gray-400">
        <h3 className="text-lg font-semibold">Task not found</h3>
      </div>
    );
  }

  const isOverdue = task.due_date && task.status !== "Done" && new Date(task.due_date) < new Date(new Date().toDateString());
  const overdueDays = isOverdue ? Math.ceil((Date.now() - new Date(task.due_date!).getTime()) / 86400000) : 0;

  const formatDateTime = (dateStr: string) => {
    try {
      return format(new Date(dateStr), "MMMM d, yyyy") + " at " + format(new Date(dateStr), "h:mm a");
    } catch {
      return dateStr;
    }
  };

  return (
    <div>
      <div className="text-sm text-gray-500 dark:text-gray-400 mb-4">
        <button onClick={() => router.push("/tasks")} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Tasks</button>
        <span className="mx-2">&gt;</span>
        <span className="text-gray-700 dark:text-gray-300">Task Details</span>
      </div>

      <div className="flex justify-between items-start mb-6">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="text-sm text-gray-400 dark:text-gray-500">ID: {task.display_id}</span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium badge-${task.priority.toLowerCase()}`}>{task.priority} Priority</span>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium badge-${task.status.toLowerCase().replace(" ", "")}`}>{task.status}</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{task.title}</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{task.category_path ? task.category_path.split("/").join(" / ") : "No category"}</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
          onClick={() => router.push("/tasks")}
        >
          <ArrowLeft size={16} /> Back to Tasks
        </button>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-5 shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Task Title <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={task.title}
              onChange={e => setTask({ ...task, title: e.target.value })}
              aria-label="Task title"
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Minimum 3 characters required</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Category Path <span className="text-red-500">*</span>
            </label>
            <input
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={task.category_path || ""}
              onChange={e => setTask({ ...task, category_path: e.target.value })}
              aria-label="Category path"
            />
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Use &quot;/&quot; to separate nested categories</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Priority <span className="text-red-500">*</span>
            </label>
            <select
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={task.priority}
              onChange={e => setTask({ ...task, priority: e.target.value })}
              aria-label="Priority"
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Status <span className="text-red-500">*</span>
            </label>
            <select
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={task.status}
              onChange={e => setTask({ ...task, status: e.target.value })}
              aria-label="Status"
            >
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Due Date <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={task.due_date ? task.due_date.split("T")[0] : ""}
              onChange={e => setTask({ ...task, due_date: e.target.value })}
              aria-label="Due date"
            />
            {isOverdue && (
              <p className="text-xs text-red-500 font-medium mt-1">
                ⚠️ Overdue by {overdueDays} day{overdueDays > 1 ? "s" : ""}
              </p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Recurring Rule</label>
            <select
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={task.recurring_rule || "None"}
              onChange={e => setTask({ ...task, recurring_rule: e.target.value })}
              aria-label="Recurring rule"
            >
              <option value="None">None</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Leave empty for one-time tasks</p>
          </div>
        </div>

        <div className="mb-5">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
          <textarea
            className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 min-h-[120px] resize-y"
            value={task.description || ""}
            onChange={e => setTask({ ...task, description: e.target.value })}
            rows={5}
            aria-label="Description"
          />
        </div>

        <div className="border-t border-gray-200 dark:border-slate-700 pt-5 mb-5">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Audit Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="text-xs text-gray-400 dark:text-gray-500">Created At</div>
              <div className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{formatDateTime(task.created_at)}</div>
            </div>
            <div>
              <div className="text-xs text-gray-400 dark:text-gray-500">Created By</div>
              <div className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{task.created_by_name}</div>
            </div>
            <div>
              <div className="text-xs text-gray-400 dark:text-gray-500">Last Updated</div>
              <div className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{formatDateTime(task.updated_at)}</div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-between gap-3 border-t border-gray-200 dark:border-slate-700 pt-5">
          <div className="flex gap-2">
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-colors disabled:opacity-50"
              onClick={handleSave}
              disabled={saving}
            >
              <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              onClick={handleDuplicate}
            >
              <Copy size={16} /> Duplicate
            </button>
          </div>
          <div className="flex gap-2">
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
              onClick={handleArchive}
            >
              <Archive size={16} /> Archive
            </button>
            <button
              className="flex items-center gap-2 px-4 py-2 text-sm rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium transition-colors"
              onClick={handleDelete}
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
