import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { tasks, categories as catApi } from '../api';
import { Plus, Eye, Copy, X, Archive, Trash2 } from 'lucide-react';

export default function TasksPage() {
  const [taskList, setTaskList] = useState([]);
  const [stats, setStats] = useState({ total: 0, inProgress: 0, completed: 0, overdue: 0 });
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ category: '', status: '', priority: '', due_from: '', due_to: '' });
  const [sort, setSort] = useState('priority_desc');
  const [showNewModal, setShowNewModal] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', priority: 'Medium', status: 'Todo', due_date: '', category_path: '', recurring_rule: 'None' });
  const [formErrors, setFormErrors] = useState({});
  const [selectedIds, setSelectedIds] = useState([]);
  const [bulkAction, setBulkAction] = useState('');
  const [bulkValue, setBulkValue] = useState('');
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const loadData = async () => {
    try {
      const params = { sort };
      if (filters.category) params.category = filters.category;
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.due_from) params.due_from = filters.due_from;
      if (filters.due_to) params.due_to = filters.due_to;
      const [taskData, statsData, catData] = await Promise.all([
        tasks.list(params), tasks.stats(), catApi.list()
      ]);
      setTaskList(taskData);
      setStats(statsData);
      setCats(catData);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [filters, sort]);
  useEffect(() => {
    if (searchParams.get('new') === '1') setShowNewModal(true);
  }, [searchParams]);

  const validateForm = () => {
    const errors = {};
    if (!newTask.title || newTask.title.trim().length < 3) errors.title = 'Title must be at least 3 characters';
    if (newTask.title && newTask.title.length > 500) errors.title = 'Title must not exceed 500 characters';
    if (newTask.due_date) {
      const d = new Date(newTask.due_date);
      if (isNaN(d.getTime())) errors.due_date = 'Please enter a valid date';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    try {
      await tasks.create(newTask);
      setShowNewModal(false);
      setNewTask({ title: '', description: '', priority: 'Medium', status: 'Todo', due_date: '', category_path: '', recurring_rule: 'None' });
      setFormErrors({});
      loadData();
    } catch (err) {
      setFormErrors({ submit: err.message });
    }
  };

  const clearFilters = () => setFilters({ category: '', status: '', priority: '', due_from: '', due_to: '' });

  const handleStatusChange = async (taskId, newStatus) => {
    const task = taskList.find(t => t.id === taskId);
    if (!task) return;
    try {
      await tasks.update(taskId, { ...task, status: newStatus });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleSelect = (id) => {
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
      setBulkAction('');
      setBulkValue('');
      loadData();
    } catch (err) {
      alert(err.message);
    }
  };

  const formatDate = (d) => d ? new Date(d).toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : '';

  if (loading) return <div className="loading-screen"><div className="spinner" role="status" aria-label="Loading tasks"></div></div>;

  return (
    <div role="main" aria-label="Tasks page">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Tasks</h1>
          <p>Manage and organize your tasks efficiently</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowNewModal(true)} aria-label="Create new task">
          <Plus size={16} /> New Task
        </button>
      </div>

      <div className="stat-cards" style={{ marginBottom: '20px' }} role="region" aria-label="Task statistics">
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>Total Tasks</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--primary)' }} aria-label={`${stats.total} total tasks`}>{stats.total}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>In Progress</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--warning)' }} aria-label={`${stats.inProgress} in progress`}>{stats.inProgress}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>Completed</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--success)' }} aria-label={`${stats.completed} completed`}>{stats.completed}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '12px', color: 'var(--gray-500)' }}>Overdue</div>
          <div style={{ fontSize: '24px', fontWeight: 700, color: 'var(--danger)' }} aria-label={`${stats.overdue} overdue`}>{stats.overdue}</div>
        </div>
      </div>

      <div className="filters-bar" role="search" aria-label="Task filters">
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', fontSize: '13px', color: 'var(--gray-500)' }}>Category</div>
        <select className="form-select" value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })} aria-label="Filter by category">
          <option value="">All Categories</option>
          {cats.map(c => <option key={c.id} value={c.id}>{c.path}</option>)}
        </select>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Status</div>
        <select className="form-select" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })} aria-label="Filter by status">
          <option value="">All Status</option>
          <option value="Todo">Todo</option>
          <option value="In Progress">In Progress</option>
          <option value="On Hold">On Hold</option>
          <option value="Done">Done</option>
        </select>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Priority</div>
        <select className="form-select" value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })} aria-label="Filter by priority">
          <option value="">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Due From</div>
        <input type="date" className="form-input" value={filters.due_from} onChange={e => setFilters({ ...filters, due_from: e.target.value })} aria-label="Filter from date" />
        <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Due To</div>
        <input type="date" className="form-input" value={filters.due_to} onChange={e => setFilters({ ...filters, due_to: e.target.value })} aria-label="Filter to date" />
      </div>

      {selectedIds.length > 0 && (
        <div className="bulk-actions-bar" role="toolbar" aria-label="Bulk actions">
          <span style={{ fontWeight: 500, fontSize: '14px' }}>{selectedIds.length} task{selectedIds.length > 1 ? 's' : ''} selected</span>
          <select className="form-select" style={{ width: 'auto', minWidth: '160px' }} value={bulkAction} onChange={e => { setBulkAction(e.target.value); setBulkValue(''); }} aria-label="Choose bulk action">
            <option value="">Choose action...</option>
            <option value="change_status">Change Status</option>
            <option value="change_priority">Change Priority</option>
            <option value="archive">Archive</option>
            <option value="delete">Delete</option>
          </select>
          {bulkAction === 'change_status' && (
            <select className="form-select" style={{ width: 'auto' }} value={bulkValue} onChange={e => setBulkValue(e.target.value)} aria-label="Select new status">
              <option value="">Select status...</option>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Done">Done</option>
            </select>
          )}
          {bulkAction === 'change_priority' && (
            <select className="form-select" style={{ width: 'auto' }} value={bulkValue} onChange={e => setBulkValue(e.target.value)} aria-label="Select new priority">
              <option value="">Select priority...</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          )}
          <button
            className="btn btn-primary btn-sm"
            onClick={handleBulkAction}
            disabled={!bulkAction || ((bulkAction === 'change_status' || bulkAction === 'change_priority') && !bulkValue)}
            aria-label="Apply bulk action"
          >
            Apply
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedIds([])} aria-label="Clear selection">
            <X size={14} /> Clear
          </button>
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button className="btn btn-ghost btn-sm" onClick={clearFilters} aria-label="Clear all filters"><X size={14} /> Clear Filters</button>
          <span style={{ fontSize: '13px', color: 'var(--gray-500)' }} aria-live="polite">Showing {taskList.length} tasks</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <label htmlFor="sort-select" style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Sort by:</label>
          <select id="sort-select" className="form-select" style={{ width: 'auto' }} value={sort} onChange={e => setSort(e.target.value)}>
            <option value="priority_desc">Priority (High to Low)</option>
            <option value="priority_asc">Priority (Low to High)</option>
            <option value="due_date_asc">Due Date (Earliest)</option>
            <option value="due_date_desc">Due Date (Latest)</option>
            <option value="status">Status</option>
            <option value="created_desc">Recently Created</option>
          </select>
        </div>
      </div>

      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="task-table" role="grid" aria-label="Task list">
          <thead>
            <tr>
              <th style={{ width: '30px' }}>
                <input
                  type="checkbox"
                  className="task-checkbox"
                  checked={taskList.length > 0 && selectedIds.length === taskList.length}
                  onChange={toggleSelectAll}
                  aria-label="Select all tasks"
                />
              </th>
              <th scope="col">Task</th>
              <th scope="col">Category</th>
              <th scope="col">Priority</th>
              <th scope="col">Status</th>
              <th scope="col">Due Date</th>
              <th scope="col">Actions</th>
            </tr>
          </thead>
          <tbody>
            {taskList.length > 0 ? taskList.map(t => {
              const isOverdue = t.due_date && t.status !== 'Done' && new Date(t.due_date) < new Date(new Date().toDateString());
              return (
                <tr key={t.id} className={selectedIds.includes(t.id) ? 'row-selected' : ''}>
                  <td>
                    <input
                      type="checkbox"
                      className="task-checkbox"
                      checked={selectedIds.includes(t.id)}
                      onChange={() => toggleSelect(t.id)}
                      aria-label={`Select task: ${t.title}`}
                    />
                  </td>
                  <td>
                    <div className="task-title" style={{ textDecoration: t.status === 'Done' ? 'line-through' : 'none' }}>{t.title}</div>
                    <div className="task-id">ID: {t.display_id}</div>
                  </td>
                  <td className="task-category">{t.category_path ? t.category_path.split('/').join(' / ') : '-'}</td>
                  <td><select className="form-select" style={{ width: 'auto', padding: '2px 6px', fontSize: '12px', border: 'none', background: t.priority === 'High' ? '#fee2e2' : t.priority === 'Medium' ? '#fef3c7' : '#dbeafe', color: t.priority === 'High' ? '#dc2626' : t.priority === 'Medium' ? '#d97706' : '#2563eb', borderRadius: '12px', fontWeight: 500 }} value={t.priority} onChange={async (e) => { await tasks.update(t.id, { ...t, priority: e.target.value }); loadData(); }} aria-label={`Priority for ${t.title}`}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select></td>
                  <td><select className="form-select" style={{ width: 'auto', padding: '2px 6px', fontSize: '12px', border: 'none', background: t.status === 'Done' ? '#d1fae5' : t.status === 'In Progress' ? '#fef3c7' : t.status === 'On Hold' ? '#fce7f3' : '#dbeafe', color: t.status === 'Done' ? '#059669' : t.status === 'In Progress' ? '#d97706' : t.status === 'On Hold' ? '#db2777' : '#2563eb', borderRadius: '12px', fontWeight: 500 }} value={t.status} onChange={async (e) => { await tasks.update(t.id, { ...t, status: e.target.value }); loadData(); }} aria-label={`Status for ${t.title}`}>
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Done">Done</option>
                  </select></td>
                  <td style={{ color: isOverdue ? '#ef4444' : 'inherit' }}>
                    {isOverdue && <span className="sr-only">Overdue: </span>}
                    {formatDate(t.due_date)}
                  </td>
                  <td className="task-actions">
                    <button className="btn btn-ghost btn-sm" title="Duplicate" onClick={async () => { await tasks.duplicate(t.id); loadData(); }} aria-label={`Duplicate ${t.title}`}><Copy size={14} /></button>
                    <button className="btn btn-ghost btn-sm" title="View" onClick={() => navigate(`/tasks/${t.id}`)} aria-label={`View ${t.title}`}><Eye size={14} /></button>
                  </td>
                </tr>
              );
            }) : (
              <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--gray-400)' }}>No tasks found. Create your first task!</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {showNewModal && (
        <div className="modal-overlay" onClick={() => setShowNewModal(false)} role="dialog" aria-modal="true" aria-labelledby="new-task-heading">
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '560px' }}>
            <h3 id="new-task-heading">Create New Task</h3>
            {formErrors.submit && <div className="error-message" role="alert">{formErrors.submit}</div>}
            <form onSubmit={handleCreateTask} noValidate>
              <div className="form-group">
                <label htmlFor="task-title">Task Title <span className="required">*</span></label>
                <input
                  id="task-title"
                  className={`form-input ${formErrors.title ? 'form-input-error' : ''}`}
                  value={newTask.title}
                  onChange={e => { setNewTask({ ...newTask, title: e.target.value }); if (formErrors.title) setFormErrors({ ...formErrors, title: '' }); }}
                  placeholder="Enter task title (min 3 characters)"
                  aria-describedby={formErrors.title ? 'title-error' : undefined}
                  aria-invalid={!!formErrors.title}
                  maxLength={500}
                />
                {formErrors.title && <div id="title-error" className="form-error" role="alert">{formErrors.title}</div>}
              </div>
              <div className="task-form-grid">
                <div className="form-group">
                  <label htmlFor="task-category">Category Path</label>
                  <select id="task-category" className="form-select" value={newTask.category_path} onChange={e => setNewTask({ ...newTask, category_path: e.target.value })}>
                    <option value="">Select category</option>
                    {cats.map(c => <option key={c.id} value={c.path}>{c.path}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-priority">Priority <span className="required">*</span></label>
                  <select id="task-priority" className="form-select" value={newTask.priority} onChange={e => setNewTask({ ...newTask, priority: e.target.value })}>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-status">Status <span className="required">*</span></label>
                  <select id="task-status" className="form-select" value={newTask.status} onChange={e => setNewTask({ ...newTask, status: e.target.value })}>
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="On Hold">On Hold</option>
                    <option value="Done">Done</option>
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-due-date">Due Date</label>
                  <input
                    type="date"
                    id="task-due-date"
                    className={`form-input ${formErrors.due_date ? 'form-input-error' : ''}`}
                    value={newTask.due_date}
                    onChange={e => { setNewTask({ ...newTask, due_date: e.target.value }); if (formErrors.due_date) setFormErrors({ ...formErrors, due_date: '' }); }}
                    aria-describedby={formErrors.due_date ? 'due-date-error' : undefined}
                    aria-invalid={!!formErrors.due_date}
                  />
                  {formErrors.due_date && <div id="due-date-error" className="form-error" role="alert">{formErrors.due_date}</div>}
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="task-recurring">Recurring</label>
                <select id="task-recurring" className="form-select" value={newTask.recurring_rule} onChange={e => setNewTask({ ...newTask, recurring_rule: e.target.value })}>
                  <option value="None">None</option>
                  <option value="Daily">Daily</option>
                  <option value="Weekly">Weekly</option>
                  <option value="Monthly">Monthly</option>
                  <option value="Yearly">Yearly</option>
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="task-description">Description</label>
                <textarea id="task-description" className="form-textarea" value={newTask.description} onChange={e => setNewTask({ ...newTask, description: e.target.value })} placeholder="Enter task description" />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => { setShowNewModal(false); setFormErrors({}); }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Create Task</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
