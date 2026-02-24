import { useState, useEffect } from 'react';
import { categories as catApi } from '../api';
import { Plus, ChevronRight, ChevronDown, Folder, FolderOpen, CheckCircle, RefreshCw, Archive, Trash2, Edit2 } from 'lucide-react';

function buildTree(cats) {
  const map = {};
  const roots = [];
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

function TreeNode({ node, selected, onSelect, expanded, toggleExpand }) {
  const hasChildren = node.children && node.children.length > 0;
  const isExpanded = expanded[node.id];
  const isSelected = selected?.id === node.id;

  return (
    <div className="tree-item">
      <div className={`tree-item-content ${isSelected ? 'selected' : ''}`} onClick={() => onSelect(node)}>
        {hasChildren ? (
          <button className="tree-toggle" onClick={(e) => { e.stopPropagation(); toggleExpand(node.id); }}>
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : <span style={{ width: '18px' }}></span>}
        <span className="tree-folder" style={{ color: node.color || '#6366f1' }}>
          {isExpanded ? '📂' : '📁'}
        </span>
        <span className="tree-name">{node.name}</span>
        <span className="tree-path">/{node.path}</span>
      </div>
      {hasChildren && isExpanded && (
        <div className="tree-children">
          {node.children.map(child => (
            <TreeNode key={child.id} node={child} selected={selected} onSelect={onSelect} expanded={expanded} toggleExpand={toggleExpand} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  const [cats, setCats] = useState([]);
  const [selected, setSelected] = useState(null);
  const [expanded, setExpanded] = useState({});
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [newCat, setNewCat] = useState({ name: '', parentPath: '' });
  const [statusModal, setStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('Todo');

  const loadCats = async () => {
    try {
      const data = await catApi.list();
      setCats(data);
      const exp = {};
      data.forEach(c => { if (c.children?.length > 0 || data.some(d => d.parent_id === c.id)) exp[c.id] = true; });
      setExpanded(prev => ({ ...prev, ...exp }));
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { loadCats(); }, []);

  const tree = buildTree(cats);
  const toggleExpand = (id) => setExpanded(prev => ({ ...prev, [id]: !prev[id] }));

  const handleCreate = async (e) => {
    e.preventDefault();
    const path = newCat.parentPath ? `${newCat.parentPath}/${newCat.name}` : newCat.name;
    const parent = newCat.parentPath ? cats.find(c => c.path === newCat.parentPath) : null;
    try {
      await catApi.create({ name: newCat.name, path, parent_id: parent?.id || null });
      setShowCreate(false);
      setNewCat({ name: '', parentPath: '' });
      loadCats();
    } catch (err) { alert(err.message); }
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
    if (confirm('Delete this category and all subcategories?')) {
      await catApi.delete(selected.id);
      setSelected(null);
      loadCats();
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Categories</h1>
        <p>Organize and manage your task categories with nested hierarchies</p>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px' }}>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> Create Category
        </button>
      </div>

      <div className="category-page">
        <div className="card category-tree">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Category Tree</h3>
            <span style={{ fontSize: '13px', color: 'var(--gray-400)' }}>Total: {cats.length} categories</span>
          </div>
          {tree.length > 0 ? tree.map(node => (
            <TreeNode key={node.id} node={node} selected={selected} onSelect={setSelected} expanded={expanded} toggleExpand={toggleExpand} />
          )) : (
            <div className="empty-state">
              <p>No categories yet. Create your first category!</p>
            </div>
          )}
        </div>

        <div>
          <div className="card" style={{ marginBottom: '16px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Category Details</h3>
            {selected ? (
              <div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Name</div>
                  <div style={{ fontSize: '16px', fontWeight: 600 }}>{selected.name}</div>
                </div>
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Path</div>
                  <div style={{ fontSize: '14px', color: 'var(--gray-600)' }}>/{selected.path}</div>
                </div>
                <div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Tasks</div>
                  <div style={{ fontSize: '14px' }}>{selected.task_count || 0} tasks</div>
                </div>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--gray-400)', padding: '20px 0' }}>
                <Folder size={40} style={{ opacity: 0.3, marginBottom: '8px' }} />
                <p>Select a category to view details</p>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ fontSize: '16px', fontWeight: 600, marginBottom: '16px' }}>Quick Actions</h3>
            <div className="quick-actions">
              <button className="btn btn-success" style={{ width: '100%', justifyContent: 'center' }} onClick={handleMarkAllDone} disabled={!selected}>
                <CheckCircle size={16} /> Mark All Done
              </button>
              <button className="btn btn-warning" style={{ width: '100%', justifyContent: 'center' }} onClick={() => selected && setStatusModal(true)} disabled={!selected}>
                <RefreshCw size={16} /> Change Status
              </button>
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={handleArchive} disabled={!selected}>
                <Archive size={16} /> Archive Category
              </button>
              <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center' }} onClick={handleDelete} disabled={!selected}>
                <Trash2 size={16} /> Delete Category
              </button>
            </div>
          </div>
        </div>
      </div>

      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Create Category</h3>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label>Category Name <span className="required">*</span></label>
                <input className="form-input" value={newCat.name} onChange={e => setNewCat({ ...newCat, name: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Parent Category (optional)</label>
                <select className="form-select" value={newCat.parentPath} onChange={e => setNewCat({ ...newCat, parentPath: e.target.value })}>
                  <option value="">None (root level)</option>
                  {cats.map(c => <option key={c.id} value={c.path}>{c.path}</option>)}
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {statusModal && (
        <div className="modal-overlay" onClick={() => setStatusModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3>Change Status for All Tasks in "{selected?.name}"</h3>
            <div className="form-group">
              <label>New Status</label>
              <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="On Hold">On Hold</option>
                <option value="Done">Done</option>
              </select>
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setStatusModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleChangeStatus}>Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
