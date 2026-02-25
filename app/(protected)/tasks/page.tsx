"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { tasks, categories as catApi } from "@/lib/api";
import { useAuth } from "@/components/auth-context";
import { Plus, Eye, Copy, X, Archive, Trash2 } from "lucide-react";

interface Task {
  id: number;
  display_id: string;
  title: string;
  description: string;
  priority: string;
  status: string;
  due_date: string | null;
  category_path: string | null;
  recurring_rule: string | null;
  created_at: string;
  updated_at: string;
}

interface Stats {
  total: number;
  inProgress: number;
  completed: number;
  overdue: number;
}

interface Category {
  id: number;
  name: string;
  path: string;
  parent_id: number | null;
}

const PRIORITY_STYLES: Record<string, string> = {
  High: "bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400",
  Medium: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
  Low: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
};

const STATUS_STYLES: Record<string, string> = {
  Todo: "bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400",
  "In Progress": "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400",
  "On Hold": "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400",
  Done: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400",
};

export default function TasksPage() {
  const [taskList, setTaskList] = useState<Task[]>([]);
  const [stats, setStats] = useState<Stats>({ total: 0, inProgress: 0, completed: 0, overdue: 0 });
  const [cats, setCats] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: "", status: "", priority: "", due_from: "", due_to: "" });
  const [sort, setSort] = useState("priority_desc");
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: "", description: "", priority: "Medium", status: "Todo", due_date: "", category_path: "", recurring_rule: "None" });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState("");
  const [bulkValue, setBulkValue] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  useAuth();

  const loadData = useCallback(async () => {
    try {
      const params: Record<string, string> = { sort };
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.due_from) params.due_from = filters.due_from;
      if (filters.due_to) params.due_to = filters.due_to;
      const [taskData, statsData, catData] = await Promise.all([
        tasks.list(params),
        tasks.stats(),
        catApi.list(),
      ]);
      setTaskList(taskData);
      setStats(statsData);
      setCats(catData);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }, [filters, sort]);

  useEffect(() => { loadData(); }, [loadData]);
  useEffect(() => {
    if (searchParams.get("new") === "1") setShowNewModal(true);
  }, [searchParams]);

  const validateForm = () => {
    const errors: Record<string, string> = {};
    if (!newTask.title || newTask.title.trim().length < 3) errors.title = "Title must be at least 3 characters";
    if (newTask.title && newTask.title.length > 500) errors.title = "Title must not exceed 500 characters";
    if (newTask.due_date) {
      const d = new Date(newTask.due_date);
      if (isNaN(d.getTime())) errors.due_date = "Please enter a valid date";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await tasks.create(newTask);
      setShowNewModal(false);
      setNewTask({ title: "", description: "", priority: "Medium", status: "Todo", due_date: "", category_path: "", recurring_rule: "None" });
      setFormErrors({});
      loadData();
    } catch (err: unknown) {
      setFormErrors({ submit: err instanceof Error ? err.message : "Failed to create task" });
    }
  };

  const clearFilters = () => setFilters({ category: "", status: "", priority: "", due_from: "", due_to: "" });

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === taskList.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(taskList.map(t => t.id));
    }
  };

  const handleBulkAction = async () => {
    if (selectedIds.length === 0 || !bulkAction) return;
    try {
      await tasks.bulkAction(selectedIds, bulkAction, bulkValue);
      setSelectedIds([]);
      setBulkAction("");
      setBulkValue("");
      loadData();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Bulk action failed");
    }
  };

  const formatDate = (d: string | null) =>
    d ? new Date(d).toLocaleDateString("en-US", { month: "2-digit", day: "2-digit", year: "numeric" }) : "";

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner" role="status" aria-label="Loading tasks" />
      </div>
    );
  }

  return (
    <div role="main" aria-label="Tasks page">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Tasks</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage and organize your tasks efficiently</p>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors"
          onClick={() => setShowNewModal(true)}
          aria-label="Create new task"
        >
          <Plus size={16} /> New Task
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5" role="region" aria-label="Task statistics">
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-4 text-center shadow-sm">
          <div className="text-xs text-gray-500 dark:text-gray-400">Total Tasks</div>
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-1" aria-label={`${stats.total} total tasks`}>{stats.total}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-4 text-center shadow-sm">
          <div className="text-xs text-gray-500 dark:text-gray-400">In Progress</div>
          <div className="text-2xl font-bold text-amber-500 mt-1" aria-label={`${stats.inProgress} in progress`}>{stats.inProgress}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-4 text-center shadow-sm">
          <div className="text-xs text-gray-500 dark:text-gray-400">Completed</div>
          <div className="text-2xl font-bold text-emerald-500 mt-1" aria-label={`${stats.completed} completed`}>{stats.completed}</div>
        </div>
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-4 text-center shadow-sm">
          <div className="text-xs text-gray-500 dark:text-gray-400">Overdue</div>
          <div className="text-2xl font-bold text-red-500 mt-1" aria-label={`${stats.overdue} overdue`}>{stats.overdue}</div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-4 mb-4 shadow-sm" role="search" aria-label="Task filters">
        <div className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Category</label>
            <select
              className="w-full min-w-[140px] px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={filters.category}
              onChange={e => setFilters({ ...filters, category: e.target.value })}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {cats.map(c => <option key={c.id} value={c.id}>{c.path}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Status</label>
            <select
              className="w-full min-w-[130px] px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={filters.status}
              onChange={e => setFilters({ ...filters, status: e.target.value })}
              aria-label="Filter by status"
            >
              <option value="">All Status</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Priority</label>
            <select
              className="w-full min-w-[120px] px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={filters.priority}
              onChange={e => setFilters({ ...filters, priority: e.target.value })}
              aria-label="Filter by priority"
            >
              <option value="">All Priorities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Due From</label>
            <input
              type="date"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={filters.due_from}
              onChange={e => setFilters({ ...filters, due_from: e.target.value })}
              aria-label="Filter from date"
            />
          </div>
          <div>
            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1">Due To</label>
            <input
              type="date"
              className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={filters.due_to}
              onChange={e => setFilters({ ...filters, due_to: e.target.value })}
              aria-label="Filter to date"
            />
          </div>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800 p-3 mb-4 flex flex-wrap items-center gap-3" role="toolbar" aria-label="Bulk actions">
          <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">{selectedIds.length} task{selectedIds.length > 1 ? "s" : ""} selected</span>
          <select
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
            value={bulkAction}
            onChange={e => { setBulkAction(e.target.value); setBulkValue(""); }}
            aria-label="Choose bulk action"
          >
            <option value="">Choose action...</option>
            <option value="change_status">Change Status</option>
            <option value="change_priority">Change Priority</option>
            <option value="archive">Archive</option>
            <option value="delete">Delete</option>
          </select>
          {bulkAction === "change_status" && (
            <select
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={bulkValue}
              onChange={e => setBulkValue(e.target.value)}
              aria-label="Select new status"
            >
              <option value="">Select status...</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Done">Done</option>
            </select>
          )}
          {bulkAction === "change_priority" && (
            <select
              className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
              value={bulkValue}
              onChange={e => setBulkValue(e.target.value)}
              aria-label="Select new priority"
            >
              <option value="">Select priority...</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          )}
          <button
            className="px-3 py-1.5 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors disabled:opacity-50"
            onClick={handleBulkAction}
            disabled={!bulkAction || ((bulkAction === "change_status" || bulkAction === "change_priority") && !bulkValue)}
            aria-label="Apply bulk action"
          >
            Apply
          </button>
          <button
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            onClick={() => setSelectedIds([])}
            aria-label="Clear selection"
          >
            <X size={14} /> Clear
          </button>
        </div>
      )}

      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-3">
          <button
            className="flex items-center gap-1 px-3 py-1.5 text-sm rounded-lg text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
            onClick={clearFilters}
            aria-label="Clear all filters"
          >
            <X size={14} /> Clear Filters
          </button>
          <span className="text-sm text-gray-500 dark:text-gray-400" aria-live="polite">Showing {taskList.length} tasks</span>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-sm text-gray-500 dark:text-gray-400">Sort by:</label>
          <select
            id="sort-select"
            className="px-3 py-1.5 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
            value={sort}
            onChange={e => setSort(e.target.value)}
          >
            <option value="priority_desc">Priority (High to Low)</option>
            <option value="priority_asc">Priority (Low to High)</option>
            <option value="due_date_asc">Due Date (Earliest)</option>
            <option value="due_date_desc">Due Date (Latest)</option>
            <option value="status">Status</option>
            <option value="created_desc">Recently Created</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm" role="grid" aria-label="Task list">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                <th className="w-10 px-3 py-3">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 dark:border-slate-600"
                    checked={taskList.length > 0 && selectedIds.length === taskList.length}
                    onChange={toggleSelectAll}
                    aria-label="Select all tasks"
                  />
                </th>
                <th scope="col" className="px-3 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Task</th>
                <th scope="col" className="px-3 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Category</th>
                <th scope="col" className="px-3 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Priority</th>
                <th scope="col" className="px-3 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Status</th>
                <th scope="col" className="px-3 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Due Date</th>
                <th scope="col" className="px-3 py-3 text-left font-semibold text-gray-700 dark:text-gray-300">Actions</th>
              </tr>
            </thead>
            <tbody>
              {taskList.length > 0 ? taskList.map(t => {
                const isOverdue = t.due_date && t.status !== "Done" && new Date(t.due_date) < new Date(new Date().toDateString());
                return (
                  <tr
                    key={t.id}
                    className={`border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors ${selectedIds.includes(t.id) ? "bg-indigo-50/50 dark:bg-indigo-900/10" : ""}`}
                  >
                    <td className="px-3 py-3">
                      <input
                        type="checkbox"
                        className="rounded border-gray-300 dark:border-slate-600"
                        checked={selectedIds.includes(t.id)}
                        onChange={() => toggleSelect(t.id)}
                        aria-label={`Select task: ${t.title}`}
                      />
                    </td>
                    <td className="px-3 py-3">
                      <div className={`font-medium text-gray-800 dark:text-white ${t.status === "Done" ? "line-through opacity-60" : ""}`}>{t.title}</div>
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">ID: {t.display_id}</div>
                    </td>
                    <td className="px-3 py-3 text-gray-600 dark:text-gray-400 text-xs">
                      {t.category_path ? t.category_path.split("/").join(" / ") : "-"}
                    </td>
                    <td className="px-3 py-3">
                      <select
                        className={`px-2 py-1 text-xs font-medium rounded-full border-0 cursor-pointer ${PRIORITY_STYLES[t.priority] || ""}`}
                        value={t.priority}
                        onChange={async (e) => { await tasks.update(t.id, { ...t, priority: e.target.value }); loadData(); }}
                        aria-label={`Priority for ${t.title}`}
                      >
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                      </select>
                    </td>
                    <td className="px-3 py-3">
                      <select
                        className={`px-2 py-1 text-xs font-medium rounded-full border-0 cursor-pointer ${STATUS_STYLES[t.status] || ""}`}
                        value={t.status}
                        onChange={async (e) => { await tasks.update(t.id, { ...t, status: e.target.value }); loadData(); }}
                        aria-label={`Status for ${t.title}`}
                      >
                        <option value="Todo">Todo</option>
                        <option value="In Progress">In Progress</option>
                        <option value="On Hold">On Hold</option>
                        <option value="Done">Done</option>
                      </select>
                    </td>
                    <td className={`px-3 py-3 text-sm ${isOverdue ? "text-red-500 font-medium" : "text-gray-600 dark:text-gray-400"}`}>
                      {isOverdue && <span className="sr-only">Overdue: </span>}
                      {formatDate(t.due_date)}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        <button
                          className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                          title="Duplicate"
                          onClick={async () => { await tasks.duplicate(t.id); loadData(); }}
                          aria-label={`Duplicate ${t.title}`}
                        >
                          <Copy size={14} />
                        </button>
                        <button
                          className="p-1.5 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700 transition-colors"
                          title="View"
                          onClick={() => router.push(`/tasks/${t.id}`)}
                          aria-label={`View ${t.title}`}
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-gray-400 dark:text-gray-500">
                    No tasks found. Create your first task!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showNewModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowNewModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-task-heading"
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex justify-between items-center mb-5">
              <h3 id="new-task-heading" className="text-lg font-bold text-gray-800 dark:text-white">Create New Task</h3>
              <button
                className="p-1 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700"
                onClick={() => { setShowNewModal(false); setFormErrors({}); }}
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>
            {formErrors.submit && <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm" role="alert">{formErrors.submit}</div>}
            <form onSubmit={handleCreateTask} noValidate>
              <div className="mb-4">
                <label htmlFor="task-title" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Task Title <span className="text-red-500">*</span>
                </label>
                <input
                  id="task-title"
                  className={`w-full px-3 py-2 text-sm rounded-lg border ${formErrors.title ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-slate-600"} bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300`}
                  value={newTask.title}
                  onChange={e => { setNewTask({ ...newTask, title: e.target.value }); if (formErrors.title) setFormErrors({ ...formErrors, title: "" }); }}
                  placeholder="Enter task title (min 3 characters)"
                  aria-describedby={formErrors.title ? "title-error" : undefined}
                  aria-invalid={!!formErrors.title}
                  maxLength={500}
                />
                {formErrors.title && <div id="title-error" className="text-red-500 text-xs mt-1" role="alert">{formErrors.title}</div>}
              </div>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label htmlFor="task-category" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category Path</label>
                  <select
                    id="task-category"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                    value={newTask.category_path}
                    onChange={e => setNewTask({ ...newTask, category_path: e.target.value })}
                  >
                    <option value="">Select category</option>
                    {cats.map(c => <option key={c.id} value={c.path}>{c.path}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="task-priority" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Priority <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="task-priority"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                    value={newTask.priority}
                    onChange={e => setNewTask({ ...newTask, priority: e.target.value })}
                  >
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="task-status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Status <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="task-status"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                    value={newTask.status}
                    onChange={e => setNewTask({ ...newTask, status: e.target.value })}
                  >
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="task-due-date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Due Date</label>
                  <input
                    type="date"
                    id="task-due-date"
                    className={`w-full px-3 py-2 text-sm rounded-lg border ${formErrors.due_date ? "border-red-400 dark:border-red-500" : "border-gray-200 dark:border-slate-600"} bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300`}
                    value={newTask.due_date}
                    onChange={e => { setNewTask({ ...newTask, due_date: e.target.value }); if (formErrors.due_date) setFormErrors({ ...formErrors, due_date: "" }); }}
                    aria-describedby={formErrors.due_date ? "due-date-error" : undefined}
                    aria-invalid={!!formErrors.due_date}
                  />
                  {formErrors.due_date && <div id="due-date-error" className="text-red-500 text-xs mt-1" role="alert">{formErrors.due_date}</div>}
                </div>
              </div>
              <div className="mb-4">
                <label htmlFor="task-recurring" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Recurring</label>
                <select
                  id="task-recurring"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                  value={newTask.recurring_rule}
                  onChange={e => setNewTask({ ...newTask, recurring_rule: e.target.value })}
                >
                  <option value="None">None</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
              <div className="mb-5">
                <label htmlFor="task-description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                <textarea
                  id="task-description"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 min-h-[80px] resize-y"
                  value={newTask.description}
                  onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Enter task description"
                />
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  onClick={() => { setShowNewModal(false); setFormErrors({}); }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
