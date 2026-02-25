"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-context";
import { useTheme } from "next-themes";
import { LogOut, Sun, Moon, LayoutDashboard, CheckSquare } from "lucide-react";

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [defaultView, setDefaultView] = useState("/dashboard");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("taskflow-default-view");
    if (saved) setDefaultView(saved);
  }, []);

  useEffect(() => {
    localStorage.setItem("taskflow-default-view", defaultView);
  }, [defaultView]);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const initials = user?.name
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase() || "U";

  return (
    <div role="main" aria-label="Settings page">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Settings</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Manage your account and preferences</p>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5 mb-4">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Profile Information</h3>
        <div className="flex items-center gap-4 py-2">
          <div
            className="w-16 h-16 rounded-full bg-indigo-600 text-white text-2xl font-bold flex items-center justify-center shrink-0"
            role="img"
            aria-label={`Avatar for ${user?.name}`}
          >
            {initials}
          </div>
          <div>
            <div className="text-lg font-semibold text-gray-800 dark:text-white">{user?.name}</div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5 mb-4">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Appearance</h3>
        <div className="pt-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Theme</label>
          <div className="flex gap-2">
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mounted && theme === "light"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600"
              }`}
              onClick={() => setTheme("light")}
              aria-pressed={mounted && theme === "light"}
              aria-label="Light theme"
            >
              <Sun size={16} /> Light
            </button>
            <button
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                mounted && theme === "dark"
                  ? "bg-indigo-600 text-white"
                  : "bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600"
              }`}
              onClick={() => setTheme("dark")}
              aria-pressed={mounted && theme === "dark"}
              aria-label="Dark theme"
            >
              <Moon size={16} /> Dark
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5 mb-4">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Preferences</h3>
        <div className="pt-1">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 block">Default View</label>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Choose which page to show when you first log in</p>
          <select
            className="max-w-xs w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-800 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={defaultView}
            onChange={(e) => setDefaultView(e.target.value)}
            aria-label="Default landing page"
          >
            <option value="/dashboard">Dashboard</option>
            <option value="/tasks">Tasks</option>
            <option value="/categories">Categories</option>
            <option value="/search">Search</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 p-5 mb-4">
        <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Account Actions</h3>
        <div className="pt-1">
          <button
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-medium transition-colors"
            onClick={handleLogout}
            aria-label="Sign out of your account"
          >
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
