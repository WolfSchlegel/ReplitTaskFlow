"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-context";
import { tasks } from "@/lib/api";
import { ArchiveRestore, Trash2, Archive } from "lucide-react";

interface ArchivedTask {
  id: number;
  title: string;
  display_id: string;
  category_path: string;
  priority: string;
  status: string;
}

export default function ArchivePage() {
  const [archived, setArchived] = useState<ArchivedTask[]>([]);
  const [loading, setLoading] = useState(true);
  useAuth();

  const loadArchived = async () => {
    try {
      const data = await tasks.list({ archived: "true" });
      setArchived(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadArchived();
  }, []);

  const handleUnarchive = async (id: number) => {
    await tasks.unarchive(id);
    loadArchived();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Permanently delete this task?")) {
      await tasks.delete(id);
      loadArchived();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="spinner" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Archive</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">View and manage your archived tasks</p>
      </div>

      {archived.length > 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Task</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Priority</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Actions</th>
              </tr>
            </thead>
            <tbody>
              {archived.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800 dark:text-white">{t.title}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">ID: {t.display_id}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{t.category_path || "-"}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium badge-${t.priority.toLowerCase()}`}>
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium badge-${t.status.toLowerCase().replace(" ", "")}`}>
                      {t.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <button
                        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400 transition-colors"
                        title="Restore"
                        onClick={() => handleUnarchive(t.id)}
                      >
                        <ArchiveRestore size={14} />
                      </button>
                      <button
                        className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 transition-colors"
                        title="Delete"
                        onClick={() => handleDelete(t.id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-12">
          <div className="text-center">
            <Archive size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-3" />
            <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">No archived tasks</h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
              Tasks you archive will appear here. You can restore them anytime.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
