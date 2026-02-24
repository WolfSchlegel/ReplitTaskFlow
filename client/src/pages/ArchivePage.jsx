import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { tasks } from '../api';
import { ArchiveRestore, Trash2, Archive } from 'lucide-react';

export default function ArchivePage() {
  const [archived, setArchived] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const loadArchived = async () => {
    try {
      const data = await tasks.list({ archived: 'true' });
      setArchived(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { loadArchived(); }, []);

  const handleUnarchive = async (id) => {
    await tasks.unarchive(id);
    loadArchived();
  };

  const handleDelete = async (id) => {
    if (confirm('Permanently delete this task?')) {
      await tasks.delete(id);
      loadArchived();
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;

  return (
    <div>
      <div className="page-header">
        <h1>Archive</h1>
        <p>View and manage your archived tasks</p>
      </div>

      {archived.length > 0 ? (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="task-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {archived.map(t => (
                <tr key={t.id}>
                  <td>
                    <div className="task-title">{t.title}</div>
                    <div className="task-id">ID: {t.display_id}</div>
                  </td>
                  <td className="task-category">{t.category_path || '-'}</td>
                  <td><span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                  <td><span className={`badge badge-${t.status.toLowerCase().replace(' ', '')}`}>{t.status}</span></td>
                  <td className="task-actions">
                    <button className="btn btn-ghost btn-sm" title="Restore" onClick={() => handleUnarchive(t.id)}>
                      <ArchiveRestore size={14} />
                    </button>
                    <button className="btn btn-ghost btn-sm" title="Delete" onClick={() => handleDelete(t.id)} style={{ color: 'var(--danger)' }}>
                      <Trash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="card">
          <div className="empty-state">
            <Archive size={48} style={{ opacity: 0.3, marginBottom: '12px' }} />
            <h3>No archived tasks</h3>
            <p>Tasks you archive will appear here. You can restore them anytime.</p>
          </div>
        </div>
      )}
    </div>
  );
}
