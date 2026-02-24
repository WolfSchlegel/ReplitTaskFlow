import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { tasks } from '../api';
import { ArrowLeft, Save, Copy, Archive, Trash2 } from 'lucide-react';

export default function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    tasks.get(id).then(t => { setTask(t); setLoading(false); }).catch(() => { setLoading(false); navigate('/tasks'); });
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      await tasks.update(id, task);
      const updated = await tasks.get(id);
      setTask(updated);
    } catch (err) {
      alert(err.message);
    }
    setSaving(false);
  };

  const handleDuplicate = async () => {
    const dup = await tasks.duplicate(id);
    navigate(`/tasks/${dup.id}`);
  };

  const handleArchive = async () => {
    await tasks.archive(id);
    navigate('/tasks');
  };

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this task?')) {
      await tasks.delete(id);
      navigate('/tasks');
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!task) return <div className="empty-state"><h3>Task not found</h3></div>;

  const isOverdue = task.due_date && task.status !== 'Done' && new Date(task.due_date) < new Date(new Date().toDateString());
  const overdueDays = isOverdue ? Math.ceil((new Date() - new Date(task.due_date)) / 86400000) : 0;

  return (
    <div>
      <div className="task-detail-breadcrumb">
        <a href="#" onClick={(e) => { e.preventDefault(); navigate('/tasks'); }}>Tasks</a> &gt; Task Details
      </div>

      <div className="task-detail-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <span style={{ color: 'var(--gray-400)', fontSize: '14px' }}>ID: {task.display_id}</span>
            <span className={`badge badge-${task.priority.toLowerCase()}`}>{task.priority} Priority</span>
            <span className={`badge badge-${task.status.toLowerCase().replace(' ', '')}`}>{task.status}</span>
          </div>
          <h1 className="task-detail-title">{task.title}</h1>
          <div className="task-detail-subtitle">{task.category_path ? task.category_path.split('/').join(' / ') : 'No category'}</div>
        </div>
        <button className="btn btn-ghost" onClick={() => navigate('/tasks')}>
          <ArrowLeft size={16} /> Back to Tasks
        </button>
      </div>

      <div className="card">
        <div className="task-form-grid">
          <div className="form-group">
            <label>Task Title <span className="required">*</span></label>
            <input className="form-input" value={task.title} onChange={e => setTask({ ...task, title: e.target.value })} />
            <div className="helper">Minimum 3 characters required</div>
          </div>
          <div className="form-group">
            <label>Category Path <span className="required">*</span></label>
            <input className="form-input" value={task.category_path || ''} onChange={e => setTask({ ...task, category_path: e.target.value })} />
            <div className="helper">Use "/" to separate nested categories</div>
          </div>
          <div className="form-group">
            <label>Priority <span className="required">*</span></label>
            <select className="form-select" value={task.priority} onChange={e => setTask({ ...task, priority: e.target.value })}>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </div>
          <div className="form-group">
            <label>Status <span className="required">*</span></label>
            <select className="form-select" value={task.status} onChange={e => setTask({ ...task, status: e.target.value })}>
              <option value="Todo">Todo</option>
              <option value="In Progress">In Progress</option>
              <option value="On Hold">On Hold</option>
              <option value="Done">Done</option>
            </select>
          </div>
          <div className="form-group">
            <label>Due Date <span className="required">*</span></label>
            <input type="date" className="form-input" value={task.due_date ? task.due_date.split('T')[0] : ''} onChange={e => setTask({ ...task, due_date: e.target.value })} />
            {isOverdue && <div className="overdue-text" style={{ marginTop: '4px' }}>⚠️ Overdue by {overdueDays} day{overdueDays > 1 ? 's' : ''}</div>}
          </div>
          <div className="form-group">
            <label>Recurring Rule</label>
            <select className="form-select" value={task.recurring_rule || 'None'} onChange={e => setTask({ ...task, recurring_rule: e.target.value })}>
              <option value="None">None</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Yearly">Yearly</option>
            </select>
            <div className="helper">Leave empty for one-time tasks</div>
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea className="form-textarea" value={task.description || ''} onChange={e => setTask({ ...task, description: e.target.value })} rows={5} />
        </div>

        <div className="audit-info">
          <h4>Audit Information</h4>
          <div className="audit-grid">
            <div>
              <label>Created At</label>
              <p>{new Date(task.created_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at {new Date(task.created_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
            </div>
            <div>
              <label>Created By</label>
              <p>{task.created_by_name}</p>
            </div>
            <div>
              <label>Last Updated</label>
              <p>{new Date(task.updated_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })} at {new Date(task.updated_at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</p>
            </div>
          </div>
        </div>

        <div className="task-detail-actions">
          <div className="task-detail-actions-left">
            <button className="btn btn-success" onClick={handleSave} disabled={saving}>
              <Save size={16} /> {saving ? 'Saving...' : 'Save Changes'}
            </button>
            <button className="btn btn-secondary" onClick={handleDuplicate}>
              <Copy size={16} /> Duplicate
            </button>
          </div>
          <div className="task-detail-actions-right">
            <button className="btn btn-secondary" onClick={handleArchive}>
              <Archive size={16} /> Archive
            </button>
            <button className="btn btn-danger" onClick={handleDelete}>
              <Trash2 size={16} /> Delete
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
