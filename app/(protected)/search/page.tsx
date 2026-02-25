"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { search, categories as catApi } from "@/lib/api";
import { Search as SearchIcon, Filter, Lightbulb, ArrowDown, Keyboard, Zap } from "lucide-react";

interface SearchResult {
  id: number;
  title: string;
  display_id: string;
  category_path: string;
  priority: string;
  status: string;
  due_date: string;
}

interface Category {
  id: number;
  path: string;
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ status: "", priority: "", category: "" });
  const [cats, setCats] = useState<Category[]>([]);
  const router = useRouter();
  useAuth();

  useEffect(() => {
    catApi.list().then(setCats).catch(() => {});
  }, []);

  useEffect(() => {
    if (query.length < 2) {
      setResults([]);
      setSearched(false);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const params: Record<string, string> = { q: query };
        if (filters.status) params.status = filters.status;
        if (filters.priority) params.priority = filters.priority;
        if (filters.category) params.category = filters.category;
        const data = await search.query(params);
        setResults(data);
        setSearched(true);
      } catch (err) {
        console.error(err);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, filters]);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Search</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
          Find tasks across all categories with instant results and smart filters
        </p>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="flex-1 relative">
          <SearchIcon
            size={20}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500"
          />
          <input
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-800 dark:text-white text-base focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Search tasks, categories, descriptions..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
          />
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100 dark:bg-slate-700 hover:bg-gray-200 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 text-sm font-medium transition-colors"
          onClick={() => setShowFilters(!showFilters)}
        >
          <Filter size={16} /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap items-center gap-3 mb-5 p-4 bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700">
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</div>
            <select
              className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Priority</div>
            <select
              className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="">All</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div>
            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Category</div>
            <select
              className="px-3 py-1.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={filters.category}
              onChange={(e) => setFilters({ ...filters, category: e.target.value })}
            >
              <option value="">All</option>
              {cats.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.path}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {searched && results.length > 0 ? (
        <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Task</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Priority</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 dark:text-gray-400">Due Date</th>
              </tr>
            </thead>
            <tbody>
              {results.map((t) => (
                <tr
                  key={t.id}
                  className="border-b border-gray-100 dark:border-slate-700/50 hover:bg-gray-50 dark:hover:bg-slate-700/30 cursor-pointer transition-colors"
                  onClick={() => router.push(`/tasks/${t.id}`)}
                >
                  <td className="px-4 py-3">
                    <div className="font-medium text-gray-800 dark:text-white">{t.title}</div>
                    <div className="text-xs text-gray-400 dark:text-gray-500">ID: {t.display_id}</div>
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                    {t.category_path ? t.category_path.split("/").join(" / ") : "-"}
                  </td>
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
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">
                    {t.due_date ? new Date(t.due_date).toLocaleDateString() : "-"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : searched ? (
        <div className="text-center py-16">
          <SearchIcon size={60} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300">No results found</h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Try different keywords or adjust your filters
          </p>
        </div>
      ) : (
        <div className="text-center py-16">
          <SearchIcon size={60} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
          <h3 className="text-lg font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Search across all your tasks
          </h3>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-6">
            Use the search bar above to find tasks by title, description, or category
          </p>
          <div className="max-w-md mx-auto text-left space-y-3">
            <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Search Tips:</h4>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Lightbulb size={14} className="text-amber-500 shrink-0" /> Use keywords from task titles or descriptions
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <ArrowDown size={14} className="text-indigo-500 shrink-0" /> Apply filters to narrow down results by status, priority, or category
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Keyboard size={14} className="text-gray-500 shrink-0" /> Use arrow keys to navigate through results
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Zap size={14} className="text-amber-500 shrink-0" /> Press Enter on a selected result to open the task
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
