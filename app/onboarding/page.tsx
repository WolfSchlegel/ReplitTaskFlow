"use client";
import { useState } from "react";
import { useAuth } from "@/components/auth-context";
import { useRouter } from "next/navigation";
import { tasks } from "@/lib/api";
import { ListTodo, CheckSquare, FolderTree, ArrowUpDown, Zap, Download, Lightbulb, ArrowLeft, ArrowRight } from "lucide-react";

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [importing, setImporting] = useState(false);
  const { completeOnboarding } = useAuth();
  const router = useRouter();

  const handleSkip = async () => {
    await completeOnboarding();
    router.push("/dashboard");
  };

  const handleImportDemo = async () => {
    setImporting(true);
    try {
      await tasks.importDemo();
    } catch (err) {
      console.error("Import error:", err);
    }
    setImporting(false);
  };

  const handleFinish = async () => {
    await completeOnboarding();
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <header className="flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2 text-xl font-bold text-gray-800 dark:text-white">
          <ListTodo size={24} className="text-indigo-500" />
          TaskFlow
        </div>
        <button
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium"
          onClick={handleSkip}
        >
          Skip Tutorial
        </button>
      </header>

      <div className="flex items-center justify-center gap-4 py-6">
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 1 ? "bg-indigo-600 text-white" : "bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-gray-400"}`}>1</span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Core Concepts</span>
        </div>
        <div className={`w-16 h-0.5 ${step >= 2 ? "bg-indigo-600" : "bg-gray-200 dark:bg-slate-700"}`} />
        <div className="flex items-center gap-2">
          <span className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${step >= 2 ? "bg-indigo-600 text-white" : "bg-gray-200 dark:bg-slate-700 text-gray-500 dark:text-gray-400"}`}>2</span>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Getting Started</span>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 pb-8">
        {step === 1 ? (
          <>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mx-auto mb-4">
                <Lightbulb size={28} className="text-amber-500" />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Welcome to TaskFlow!</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Let&apos;s explore the core concepts that make TaskFlow powerful</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center">
                    <CheckSquare size={20} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Tasks</h4>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Create and manage your work items with detailed information including priority, status, and due dates.</p>
                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <div>🏷️ Priority levels: Low, Medium, High</div>
                  <div>🔵 Status tracking: Todo, In Progress, On Hold, Done</div>
                  <div>📅 Due dates and recurring tasks</div>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-900/30 flex items-center justify-center">
                    <FolderTree size={20} className="text-amber-600 dark:text-amber-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Nested Categories</h4>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Organize tasks using hierarchical categories with path-based structure for better organization.</p>
                <div className="text-xs text-gray-500 dark:text-gray-400 mb-2">🏗️ Hierarchical structure</div>
                <div className="bg-gray-50 dark:bg-slate-700 px-3 py-2 rounded-md text-xs text-gray-500 dark:text-gray-400 font-mono mt-2">
                  Work/Marketing/Social<br />Personal/Health/Exercise<br />Projects/Website/Frontend
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-900/30 flex items-center justify-center">
                    <ArrowUpDown size={20} className="text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Priority & Status</h4>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Smart sorting and filtering based on priority levels and task status for optimal productivity.</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  <span className="badge-high px-2 py-0.5 rounded text-xs font-medium">High Priority</span>
                  <span className="badge-medium px-2 py-0.5 rounded text-xs font-medium">Medium Priority</span>
                  <span className="badge-low px-2 py-0.5 rounded text-xs font-medium">Low Priority</span>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <span className="badge-todo px-2 py-0.5 rounded text-xs font-medium">Todo</span>
                  <span className="badge-inprogress px-2 py-0.5 rounded text-xs font-medium">In Progress</span>
                  <span className="badge-onhold px-2 py-0.5 rounded text-xs font-medium">On Hold</span>
                  <span className="badge-done px-2 py-0.5 rounded text-xs font-medium">Done</span>
                </div>
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-red-50 dark:bg-red-900/30 flex items-center justify-center">
                    <Zap size={20} className="text-red-500 dark:text-red-400" />
                  </div>
                  <h4 className="font-semibold text-gray-800 dark:text-white">Auto-save</h4>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">Never lose your work! All changes are automatically saved as you type, with real-time synchronization.</p>
                <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                  <div>⚡ Instant save on every change</div>
                  <div>🔄 Real-time synchronization</div>
                  <div>🛡️ Secure cloud backup</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700 mb-8">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h3 className="text-base font-semibold text-gray-800 dark:text-white">Try it out with sample data</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Import demo tasks to see how TaskFlow works in practice</p>
                </div>
                <button
                  className="flex items-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-50"
                  onClick={handleImportDemo}
                  disabled={importing}
                >
                  <Download size={16} /> {importing ? "Importing..." : "Import Demo Tasks"}
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-3">
                  <div className="text-sm font-medium text-gray-800 dark:text-white">Complete website redesign</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">📁 Work/Projects/Website</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="badge-inprogress px-2 py-0.5 rounded text-xs font-medium">In Progress</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Due: Dec 15</span>
                  </div>
                </div>
                <div className="bg-gray-50 dark:bg-slate-700 rounded-lg p-3">
                  <div className="text-sm font-medium text-gray-800 dark:text-white">Morning workout routine</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">📁 Personal/Health/Exercise</div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="badge-todo px-2 py-0.5 rounded text-xs font-medium">Todo</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">Recurring: Daily</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mx-auto mb-4 text-3xl">
                🚀
              </div>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Getting Started</h2>
              <p className="text-gray-500 dark:text-gray-400 mt-2">Here are some quick tips to help you get the most out of TaskFlow</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <h4 className="font-semibold text-gray-800 dark:text-white mb-2">1. Create Your First Task</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Click the &quot;+ New Task&quot; button on the Tasks page to create your first task. Add a title, set the priority and status, and assign it to a category.</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <h4 className="font-semibold text-gray-800 dark:text-white mb-2">2. Organize with Categories</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Use nested categories like &quot;Work/Projects/Client&quot; to organize your tasks. Create categories from the Categories page.</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <h4 className="font-semibold text-gray-800 dark:text-white mb-2">3. Track Your Progress</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Use the Dashboard to see your productivity overview, including task statistics, status breakdown, and upcoming due dates.</p>
              </div>
              <div className="bg-white dark:bg-slate-800 rounded-xl p-5 shadow-sm border border-gray-100 dark:border-slate-700">
                <h4 className="font-semibold text-gray-800 dark:text-white mb-2">4. Search & Filter</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Use the Search page to find tasks quickly. Filter by status, priority, or category to narrow down results.</p>
              </div>
            </div>
          </>
        )}

        <div className="flex items-center justify-between">
          <button
            className="flex items-center gap-2 px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={() => step > 1 && setStep(step - 1)}
            disabled={step === 1}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <span className="text-sm text-gray-500 dark:text-gray-400">Step {step} of 2</span>
          {step < 2 ? (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
              onClick={() => setStep(2)}
            >
              Next: Getting Started <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
              onClick={handleFinish}
            >
              Get Started <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
