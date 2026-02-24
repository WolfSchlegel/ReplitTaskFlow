import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { search, categories as catApi } from '../api';
import { Search as SearchIcon, Filter, Lightbulb, ArrowDown, Keyboard, Zap } from 'lucide-react';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searched, setSearched] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ status: '', priority: '', category: '' });
  const [cats, setCats] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { catApi.list().then(setCats).catch(() => {}); }, []);

  useEffect(() => {
    if (query.length < 2) { setResults([]); setSearched(false); return; }
    const timer = setTimeout(async () => {
      try {
        const params = { q: query };
        if (filters.status) params.status = filters.status;
        if (filters.priority) params.priority = filters.priority;
        if (filters.category) params.category = filters.category;
        const data = await search.query(params);
        setResults(data);
        setSearched(true);
      } catch (err) { console.error(err); }
    }, 300);
    return () => clearTimeout(timer);
  }, [query, filters]);

  return (
    <div>
      <div className="page-header">
        <h1>Search</h1>
        <p>Find tasks across all categories with instant results and smart filters</p>
      </div>

      <div className="search-page-input">
        <div style={{ flex: 1, position: 'relative' }}>
          <SearchIcon size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
          <input className="form-input" style={{ paddingLeft: '44px', fontSize: '16px', padding: '12px 16px 12px 44px' }} placeholder="Search tasks, categories, descriptions..." value={query} onChange={e => setQuery(e.target.value)} autoFocus />
        </div>
        <button className="btn btn-secondary" onClick={() => setShowFilters(!showFilters)}>
          <Filter size={16} /> Filters
        </button>
      </div>

      {showFilters && (
        <div className="filters-bar" style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Status</div>
          <select className="form-select" value={filters.status} onChange={e => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All</option>
            <option value="Todo">Todo</option>
            <option value="In Progress">In Progress</option>
            <option value="On Hold">On Hold</option>
            <option value="Done">Done</option>
          </select>
          <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Priority</div>
          <select className="form-select" value={filters.priority} onChange={e => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <div style={{ fontSize: '13px', color: 'var(--gray-500)' }}>Category</div>
          <select className="form-select" value={filters.category} onChange={e => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All</option>
            {cats.map(c => <option key={c.id} value={c.id}>{c.path}</option>)}
          </select>
        </div>
      )}

      {searched && results.length > 0 ? (
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <table className="task-table">
            <thead>
              <tr>
                <th>Task</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Due Date</th>
              </tr>
            </thead>
            <tbody>
              {results.map(t => (
                <tr key={t.id} onClick={() => navigate(`/tasks/${t.id}`)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div className="task-title">{t.title}</div>
                    <div className="task-id">ID: {t.display_id}</div>
                  </td>
                  <td className="task-category">{t.category_path ? t.category_path.split('/').join(' / ') : '-'}</td>
                  <td><span className={`badge badge-${t.priority.toLowerCase()}`}>{t.priority}</span></td>
                  <td><span className={`badge badge-${t.status.toLowerCase().replace(' ', '')}`}>{t.status}</span></td>
                  <td>{t.due_date ? new Date(t.due_date).toLocaleDateString() : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : searched ? (
        <div className="search-empty">
          <SearchIcon size={60} />
          <h3>No results found</h3>
          <p>Try different keywords or adjust your filters</p>
        </div>
      ) : (
        <div className="search-empty">
          <SearchIcon size={60} />
          <h3>Search across all your tasks</h3>
          <p>Use the search bar above to find tasks by title, description, or category</p>
          <div className="search-tips">
            <h4>Search Tips:</h4>
            <div className="search-tip"><Lightbulb size={14} color="#f59e0b" /> Use keywords from task titles or descriptions</div>
            <div className="search-tip"><ArrowDown size={14} color="#6366f1" /> Apply filters to narrow down results by status, priority, or category</div>
            <div className="search-tip"><Keyboard size={14} color="#6b7280" /> Use arrow keys to navigate through results</div>
            <div className="search-tip"><Zap size={14} color="#f59e0b" /> Press Enter on a selected result to open the task</div>
          </div>
        </div>
      )}
    </div>
  );
}
