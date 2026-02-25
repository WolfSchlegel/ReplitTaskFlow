"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { dashboard } from "@/lib/api";
import { useAuth } from "@/components/auth-context";
import { format } from "date-fns";
import { formatDistanceToNow } from "date-fns";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Plus, CheckCircle, AlertTriangle, Pause, Search, Clock } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  Todo: "#3b82f6",
  "In Progress": "#f59e0b",
  Done: "#10b981",
  Completed: "#10b981",
  "On Hold": "#ef4444",
};

interface DashboardData {
  stats: {
    created: number;
    createdChange: number;
    completed: number;
    completedChange: number;
    overdue: number;
    onHold: number;
  };
  statusBreakdown: { status: string; count: string }[];
  recentActivity: {
    id: number;
    action: string;
    task_title: string;
    created_at: string;
    category_path: string;
  }[];
  upcomingTasks: {
    id: number;
    title: string;
    priority: string;
    status: string;
    due_date: string;
    category_path: string;
  }[];
}

const activityIcons: Record<string, { icon: React.ReactNode; bg: string; color: string }> = {
  Created: { icon: <Plus size={14} />, bg: "bg-blue-100 dark:bg-blue-900/30", color: "text-blue-500" },
  Completed: { icon: <CheckCircle size={14} />, bg: "bg-green-100 dark:bg-green-900/30", color: "text-green-500" },
  Updated: { icon: <Clock size={14} />, bg: "bg-amber-100 dark:bg-amber-900/30", color: "text-amber-500" },
  "Put on hold": { icon: <Pause size={14} />, bg: "bg-pink-100 dark:bg-pink-900/30", color: "text-pink-500" },
};

function formatDueDate(dateStr: string) {
  if (!dateStr) return "";
  const due = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((due.getTime() - today.getTime()) / 86400000);
  if (diff < 0) return "Overdue";
  if (diff === 0) return "Due Today";
  if (diff === 1) return "Due Tomorrow";
  return `Due ${format(due, "MMM d")}`;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  useAuth();

  useEffect(() => {
    dashboard
      .get()
      .then((d: DashboardData) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-20 text-gray-500 dark:text-gray-400">
        <h3 className="text-lg font-semibold">Unable to load dashboard</h3>
      </div>
    );
  }

  const today = new Date();
  const pieData = data.statusBreakdown.map((s) => ({
    name: s.status,
    value: parseInt(s.count),
  }));
  const totalTasks = pieData.reduce((a, b) => a + b.value, 0);

  return (
    <div>
      <div className="flex justify-between items-start mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">7-day productivity overview</p>
        </div>
        <div className="text-right">
          <div className="text-xl font-bold text-gray-800 dark:text-white">
            {format(today, "MMM d, yyyy")}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {format(today, "EEEE")}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <Plus size={22} className="text-blue-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-800 dark:text-white">{data.stats.created}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Created</div>
            <div className={`text-xs mt-0.5 ${data.stats.createdChange >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {data.stats.createdChange >= 0 ? "↑" : "↓"} {Math.abs(data.stats.createdChange)}% vs last week
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
            <CheckCircle size={22} className="text-green-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-800 dark:text-white">{data.stats.completed}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Completed</div>
            <div className={`text-xs mt-0.5 ${data.stats.completedChange >= 0 ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"}`}>
              {data.stats.completedChange >= 0 ? "↑" : "↓"} {Math.abs(data.stats.completedChange)}% vs last week
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
            <AlertTriangle size={22} className="text-red-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-800 dark:text-white">{data.stats.overdue}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">Overdue</div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-4 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center">
            <Pause size={22} className="text-amber-500" />
          </div>
          <div>
            <div className="text-2xl font-bold text-gray-800 dark:text-white">{data.stats.onHold}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">On Hold</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Status Breakdown</h3>
            {totalTasks > 0 ? (
              <>
                <div className="flex justify-center">
                  <ResponsiveContainer width={300} height={250}>
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        dataKey="value"
                        label={({ name, percent }: { name: string; percent: number }) =>
                          `${name} ${(percent * 100).toFixed(0)}%`
                        }
                      >
                        {pieData.map((entry, index) => (
                          <Cell key={index} fill={STATUS_COLORS[entry.name] || "#6b7280"} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex flex-wrap gap-4 mt-3 justify-center">
                  {pieData.map((s) => (
                    <div key={s.name} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: STATUS_COLORS[s.name] || "#6b7280" }}
                      />
                      {s.name}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                No tasks yet. Create your first task to see the breakdown.
              </p>
            )}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Recent Activity</h3>
            {data.recentActivity.length > 0 ? (
              <div className="space-y-3">
                {data.recentActivity.map((a) => {
                  const style = activityIcons[a.action] || activityIcons.Updated;
                  return (
                    <div key={a.id} className="flex items-start gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${style.bg} ${style.color}`}>
                        {style.icon}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm text-gray-700 dark:text-gray-300">
                          <span className="font-semibold">{a.action}</span> {a.task_title}
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                          {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })} • {a.category_path}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">No activity yet</p>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors"
                onClick={() => router.push("/tasks?new=1")}
              >
                <Plus size={18} /> New Task
              </button>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 font-medium text-sm transition-colors"
                onClick={() => router.push("/search")}
              >
                <Search size={18} /> Jump to Search
              </button>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 font-medium text-sm transition-colors"
                onClick={() => router.push("/tasks?filter=overdue")}
              >
                <AlertTriangle size={18} /> Review Overdue
              </button>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Upcoming Due Tasks</h3>
            {data.upcomingTasks.length > 0 ? (
              <div className="space-y-3">
                {data.upcomingTasks.map((t) => {
                  const dueLabel = formatDueDate(t.due_date);
                  const isOverdue = dueLabel === "Overdue";
                  const isDueToday = dueLabel === "Due Today";
                  const borderColor =
                    isOverdue || isDueToday
                      ? "border-red-500"
                      : t.priority === "High"
                      ? "border-red-500"
                      : t.priority === "Medium"
                      ? "border-amber-500"
                      : "border-gray-400";

                  return (
                    <div
                      key={t.id}
                      className={`border-l-[3px] ${borderColor} pl-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-r-lg transition-colors`}
                      onClick={() => router.push(`/tasks/${t.id}`)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-gray-800 dark:text-white truncate">{t.title}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium badge-${t.priority.toLowerCase()}`}>
                          {t.priority}
                        </span>
                      </div>
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">{t.category_path}</div>
                      <div className="flex items-center justify-between mt-1">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium badge-${t.status.toLowerCase().replace(" ", "")}`}>
                          {t.status}
                        </span>
                        <span className={`text-xs ${isOverdue || isDueToday ? "text-red-500 font-medium" : "text-gray-500 dark:text-gray-400"}`}>
                          {dueLabel}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-gray-500 dark:text-gray-400 py-8">No upcoming tasks</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
