"use client";

import { useState, useEffect } from "react";
import { categories as catApi } from "@/lib/api";
import { useAuth } from "@/components/auth-context";
import { Plus, ChevronRight, ChevronDown, Folder, FolderOpen, CheckCircle, RefreshCw, Archive, Trash2, Edit2 } from "lucide-react";

interface Category {
  id: number;
  name: string;
  path: string;
  parent_id: number | null;
  task_count?: number;
  color?: string;
  children?: CategoryNode[];
}

interface CategoryNode extends Category {
  children: CategoryNode[];
}

function buildTree(cats: Category[]): CategoryNode[] {
  const map: Record<number, CategoryNode> = {};
  const roots: CategoryNode[] = [];
  cats.forEach(c => { map[c.id] = { ...c, children: [] }; });
  cats.forEach(c => {
    if (c.parent_id && map[c.parent_id]) {
      map[c.parent_id].children.push(map[c.id]);
    } else {
      roots.push(map[c.id]);
    }
  });
  return roots;
}

function TreeNode({
  node,
  selected,
  onSelect,
  expanded,
  toggleExpand,
}: {
  node: CategoryNode;
  selected: CategoryNode | null;
  onSelect: (node: CategoryNode) => void;
  expanded: Record<number, boolean>;
  toggleExpand: (id: number) => void;
}) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expanded[node.id];
  const isSelected = selected?.id === node.id;

  return (
    <div className="select-none">
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-pointer transition-colors ${
          isSelected
            ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400"
            : "hover:bg-gray-50 dark:hover:bg-slate-700/50 text-gray-700 dark:text-gray-300"
        }`}
        onClick={() => onSelect(node)}
      >
        {hasChildren ? (
          <button
            className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-slate-600 transition-colors"
            onClick={(e) => { e.stopPropagation(); toggleExpand(node.id); }}
            aria-label={isExpanded ? "Collapse" : "Expand"}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : <span className="w-5" />}
        <span className="text-base">{isExpanded ? "📂" : "📁"}</span>
        <span className="text-sm font-medium truncate">{node.name}</span>
        <span className="text-xs text-gray-400 dark:text-gray-500 ml-auto truncate">/{node.path}</span>
      </div>
      {hasChildren && isExpanded && (
        <div className="ml-5 border-l border-gray-200 dark:border-slate-700 pl-1">
          {node.children.map(child => (
            <TreeNode key={child.id} node={child} selected={selected} onSelect={onSelect} expanded={expanded} toggleExpand={toggleExpand} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  const [cats, setCats] = useState<Category[]>([]);
  const [selected, setSelected] = useState<CategoryNode | null>(null);
  const [expanded, setExpanded] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newCat, setNewCat] = useState({ name: "", parentPath: "" });
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState("Todo");
  useAuth();

  const loadCats = async () => {
    try {
      const data = await catApi.list();
      setCats(data);
      const exp: Record<number, boolean> = {};
      data.forEach((c: Category) => {
        if (data.some((d: Category) => d.parent_id === c.id)) exp[c.id] = true;
      });
      setExpanded(prev => ({ ...prev, ...exp }));
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { loadCats(); }, []);

  const tree = buildTree(cats);
  const toggleExpand = (id: number) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const path = newCat.parentPath ? `${newCat.parentPath}/${newCat.name}` : newCat.name;
    const parent = newCat.parentPath ? cats.find(c => c.path === newCat.parentPath) : null;
    try {
      await catApi.create({ name: newCat.name, path, parent_id: parent?.id || null });
      setShowCreate(false);
      setNewCat({ name: "", parentPath: "" });
      loadCats();
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to create category");
    }
  };

  const handleMarkAllDone = async () => {
    if (!selected) return;
    await catApi.markAllDone(selected.id);
    loadCats();
  };

  const handleChangeStatus = async () => {
    if (!selected) return;
    await catApi.changeStatus(selected.id, newStatus);
    setStatusModal(false);
    loadCats();
  };

  const handleArchive = async () => {
    if (!selected) return;
    await catApi.archive(selected.id);
    setSelected(null);
    loadCats();
  };

  const handleDelete = async () => {
    if (!selected) return;
    if (confirm("Delete this category and all subcategories?")) {
      await catApi.delete(selected.id);
      setSelected(null);
      loadCats();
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
        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Categories</h1>
        <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">Organize and manage your task categories with nested hierarchies</p>
      </div>

      <div className="mb-5">
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition-colors"
          onClick={() => setShowCreate(true)}
        >
          <Plus size={16} /> Create Category
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-5">
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-5 shadow-sm">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white">Category Tree</h3>
            <span className="text-xs text-gray-400 dark:text-gray-500">Total: {cats.length} categories</span>
          </div>
          {tree.length > 0 ? (
            <div className="space-y-0.5">
              {tree.map(node => (
                <TreeNode key={node.id} node={node} selected={selected} onSelect={setSelected} expanded={expanded} toggleExpand={toggleExpand} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-400 dark:text-gray-500">
              <p>No categories yet. Create your first category!</p>
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-5 shadow-sm">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Category Details</h3>
            {selected ? (
              <div className="space-y-3">
                <div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">Name</div>
                  <div className="text-base font-semibold text-gray-800 dark:text-white mt-0.5">{selected.name}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">Path</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">/{selected.path}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 dark:text-gray-500">Tasks</div>
                  <div className="text-sm text-gray-700 dark:text-gray-300 mt-0.5">{selected.task_count || 0} tasks</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400 dark:text-gray-500">
                <Folder size={40} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Select a category to view details</p>
              </div>
            )}
          </div>

          <div className="bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-700 p-5 shadow-sm">
            <h3 className="text-base font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleMarkAllDone}
                disabled={!selected}
              >
                <CheckCircle size={16} /> Mark All Done
              </button>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={() => selected && setStatusModal(true)}
                disabled={!selected}
              >
                <RefreshCw size={16} /> Change Status
              </button>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleArchive}
                disabled={!selected}
              >
                <Archive size={16} /> Archive Category
              </button>
              <button
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                onClick={handleDelete}
                disabled={!selected}
              >
                <Trash2 size={16} /> Delete Category
              </button>
            </div>
          </div>
        </div>
      </div>

      {showCreate && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowCreate(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-cat-heading"
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={e => e.stopPropagation()}
          >
            <h3 id="create-cat-heading" className="text-lg font-bold text-gray-800 dark:text-white mb-5">Create Category</h3>
            <form onSubmit={handleCreate}>
              <div className="mb-4">
                <label htmlFor="cat-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Category Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="cat-name"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                  value={newCat.name}
                  onChange={e => setNewCat({ ...newCat, name: e.target.value })}
                  required
                  aria-label="Category name"
                />
              </div>
              <div className="mb-5">
                <label htmlFor="cat-parent" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Parent Category (optional)</label>
                <select
                  id="cat-parent"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                  value={newCat.parentPath}
                  onChange={e => setNewCat({ ...newCat, parentPath: e.target.value })}
                >
                  <option value="">None (root level)</option>
                  {cats.map(c => <option key={c.id} value={c.path}>{c.path}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                  onClick={() => setShowCreate(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {statusModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setStatusModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="status-modal-heading"
        >
          <div
            className="bg-white dark:bg-slate-800 rounded-xl shadow-xl w-full max-w-md p-6"
            onClick={e => e.stopPropagation()}
          >
            <h3 id="status-modal-heading" className="text-lg font-bold text-gray-800 dark:text-white mb-5">
              Change Status for All Tasks in &quot;{selected?.name}&quot;
            </h3>
            <div className="mb-5">
              <label htmlFor="new-status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Status</label>
              <select
                id="new-status"
                className="w-full px-3 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300"
                value={newStatus}
                onChange={e => setNewStatus(e.target.value)}
              >
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div className="flex justify-end gap-3">
              <button
                className="px-4 py-2 text-sm rounded-lg border border-gray-200 dark:border-slate-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors"
                onClick={() => setStatusModal(false)}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 text-sm rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium transition-colors"
                onClick={handleChangeStatus}
              >
                Apply
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
