import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboard } from '../api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Plus, CheckCircle, AlertTriangle, Pause, Search, Clock } from 'lucide-react';

const STATUS_COLORS = { Todo: '#3b82f6', 'In Progress': '#f59e0b', Completed: '#10b981', Done: '#10b981', 'On Hold': '#ef4444' };

function formatRelativeTime(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime();
  const hours = Math.floor(diff / 3600000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours} hours ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

function formatDueDate(dateStr) {
  if (!dateStr) return '';
  const due = new Date(dateStr);
  const today = new Date();
  today.setHours(0,0,0,0);
  const diff = Math.ceil((due - today) / 86400000);
  if (diff < 0) return 'Overdue';
  if (diff === 0) return 'Due Today';
  if (diff === 1) return 'Due Tomorrow';
  return `Due ${due.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
}

const activityIcons = {
  Created: { icon: <Plus size={14} />, bg: '#dbeafe', color: '#3b82f6' },
  Completed: { icon: <CheckCircle size={14} />, bg: '#d1fae5', color: '#10b981' },
  Updated: { icon: <Clock size={14} />, bg: '#fef3c7', color: '#d97706' },
  'Put on hold': { icon: <Pause size={14} />, bg: '#fce7f3', color: '#db2777' },
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    dashboard.get().then(d => { setData(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>;
  if (!data) return <div className="empty-state"><h3>Unable to load dashboard</h3></div>;

  const today = new Date();
  const pieData = data.statusBreakdown.map(s => ({
    name: s.status, value: parseInt(s.count)
  }));
  const totalTasks = pieData.reduce((a, b) => a + b.value, 0);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
        <div className="page-header" style={{ marginBottom: 0 }}>
          <h1>Dashboard</h1>
          <p>7-day productivity overview</p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '20px', fontWeight: 700, color: 'var(--gray-800)' }}>
            {today.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>
            {today.toLocaleDateString('en-US', { weekday: 'long' })}
          </div>
        </div>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: '#dbeafe' }}><Plus size={22} color="#3b82f6" /></div>
          <div>
            <div className="stat-card-value">{data.stats.created}</div>
            <div className="stat-card-label">Created</div>
            <div className={`stat-card-change ${data.stats.createdChange >= 0 ? 'positive' : 'negative'}`}>
              {data.stats.createdChange >= 0 ? '↑' : '↓'} {Math.abs(data.stats.createdChange)}% vs last week
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: '#d1fae5' }}><CheckCircle size={22} color="#10b981" /></div>
          <div>
            <div className="stat-card-value">{data.stats.completed}</div>
            <div className="stat-card-label">Completed</div>
            <div className={`stat-card-change ${data.stats.completedChange >= 0 ? 'positive' : 'negative'}`}>
              {data.stats.completedChange >= 0 ? '↑' : '↓'} {Math.abs(data.stats.completedChange)}% vs last week
            </div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: '#fef2f2' }}><AlertTriangle size={22} color="#ef4444" /></div>
          <div>
            <div className="stat-card-value">{data.stats.overdue}</div>
            <div className="stat-card-label">Overdue</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-card-icon" style={{ background: '#fef3c7' }}><Pause size={22} color="#f59e0b" /></div>
          <div>
            <div className="stat-card-value">{data.stats.onHold}</div>
            <div className="stat-card-label">On Hold</div>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div>
          <div className="card dashboard-section">
            <h3>Status Breakdown</h3>
            {totalTasks > 0 ? (
              <>
                <div className="pie-chart-container">
                  <ResponsiveContainer width={300} height={250}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {pieData.map((entry, index) => (
                          <Cell key={index} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="chart-legend">
                  {pieData.map(s => (
                    <div key={s.name} className="legend-item">
                      <div className="legend-dot" style={{ background: STATUS_COLORS[s.name] || '#6b7280' }}></div>
                      {s.name}
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="empty-state"><p>No tasks yet. Create your first task to see the breakdown.</p></div>
            )}
          </div>

          <div className="card dashboard-section">
            <h3>Recent Activity</h3>
            {data.recentActivity.length > 0 ? data.recentActivity.map(a => {
              const style = activityIcons[a.action] || activityIcons.Updated;
              return (
                <div key={a.id} className="activity-item">
                  <div className="activity-icon" style={{ background: style.bg, color: style.color }}>
                    {style.icon}
                  </div>
                  <div className="activity-content">
                    <div><strong>{a.action}</strong> {a.task_title}</div>
                    <div className="activity-time">{formatRelativeTime(a.created_at)} • {a.category_path}</div>
                  </div>
                </div>
              );
            }) : <div className="empty-state"><p>No activity yet</p></div>}
          </div>
        </div>

        <div>
          <div className="card dashboard-section">
            <h3>Quick Actions</h3>
            <div className="quick-actions">
              <button className="btn btn-warning btn-lg" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/tasks?new=1')}>
                <Plus size={18} /> New Task
              </button>
              <button className="btn btn-secondary" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/search')}>
                <Search size={18} /> Jump to Search
              </button>
              <button className="btn btn-danger" style={{ width: '100%', justifyContent: 'center', background: 'white' }} onClick={() => navigate('/tasks?filter=overdue')}>
                <AlertTriangle size={18} /> Review Overdue
              </button>
            </div>
          </div>

          <div className="card dashboard-section">
            <h3>Upcoming Due Tasks</h3>
            {data.upcomingTasks.length > 0 ? data.upcomingTasks.map(t => {
              const dueLabel = formatDueDate(t.due_date);
              const isOverdue = dueLabel === 'Overdue';
              const isDueToday = dueLabel === 'Due Today';
              return (
                <div key={t.id} className="upcoming-task" style={{
                  borderLeft: `3px solid ${isOverdue || isDueToday ? '#ef4444' : t.priority === 'High' ? '#ef4444' : t.priority === 'Medium' ? '#f59e0b' : '#6b7280'}`,
                  cursor: 'pointer'
                }} onClick={() => navigate(`/tasks/${t.id}`)}>
                  <div className="upcoming-task-header">
                    <span className="upcoming-task-title">{t.title}</span>
                    <span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span>
                  </div>
                  <div className="upcoming-task-meta">{t.category_path}</div>
                  <div className="upcoming-task-footer">
                    <span className={`badge badge-${t.status.toLowerCase().replace(' ', '')}`}>{t.status}</span>
                    <span className={isOverdue || isDueToday ? 'overdue-text' : 'due-tomorrow'} style={{ fontSize: '12px' }}>{dueLabel}</span>
                  </div>
                </div>
              );
            }) : <div className="empty-state"><p>No upcoming tasks</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
