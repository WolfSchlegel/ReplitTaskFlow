import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { tasks } from '../api';
import { ListTodo, CheckSquare, FolderTree, ArrowUpDown, Zap, Download, Lightbulb, ArrowLeft, ArrowRight } from 'lucide-react';

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [importing, setImporting] = useState(false);
  const { completeOnboarding } = useAuth();
  const navigate = useNavigate();

  const handleSkip = async () => {
    await completeOnboarding();
    navigate('/dashboard');
  };

  const handleImportDemo = async () => {
    setImporting(true);
    try {
      await tasks.importDemo();
    } catch (err) {
      console.error('Import error:', err);
    }
    setImporting(false);
  };

  const handleFinish = async () => {
    await completeOnboarding();
    navigate('/dashboard');
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-topbar">
        <div className="topbar-logo">
          <ListTodo size={24} color="#6366f1" />
          TaskFlow
        </div>
        <button className="onboarding-skip" onClick={handleSkip}>Skip Tutorial</button>
      </div>

      <div className="onboarding-progress">
        <div className="progress-step">
          <span className={`progress-num ${step >= 1 ? 'active' : 'inactive'}`}>1</span>
          <span>Core Concepts</span>
        </div>
        <div className={`progress-line ${step >= 2 ? 'active' : 'inactive'}`}></div>
        <div className="progress-step">
          <span className={`progress-num ${step >= 2 ? 'active' : 'inactive'}`}>2</span>
          <span>Getting Started</span>
        </div>
      </div>

      <div className="onboarding-content">
        {step === 1 ? (
          <>
            <div className="onboarding-header">
              <div className="onboarding-icon"><Lightbulb size={28} /></div>
              <h2>Welcome to TaskFlow!</h2>
              <p>Let's explore the core concepts that make TaskFlow powerful</p>
            </div>

            <div className="feature-grid">
              <div className="feature-card">
                <div className="feature-card-header">
                  <div className="feature-card-icon" style={{ background: '#eef2ff' }}><CheckSquare size={20} color="#6366f1" /></div>
                  <h4>Tasks</h4>
                </div>
                <p>Create and manage your work items with detailed information including priority, status, and due dates.</p>
                <div className="feature-detail">🏷️ Priority levels: Low, Medium, High</div>
                <div className="feature-detail">🔵 Status tracking: Todo, In Progress, On Hold, Done</div>
                <div className="feature-detail">📅 Due dates and recurring tasks</div>
              </div>

              <div className="feature-card">
                <div className="feature-card-header">
                  <div className="feature-card-icon" style={{ background: '#fef3c7' }}><FolderTree size={20} color="#d97706" /></div>
                  <h4>Nested Categories</h4>
                </div>
                <p>Organize tasks using hierarchical categories with path-based structure for better organization.</p>
                <div className="feature-detail">🏗️ Hierarchical structure</div>
                <div style={{ background: '#f9fafb', padding: '8px 12px', borderRadius: '6px', fontSize: '12px', color: '#6b7280', marginTop: '8px', fontFamily: 'monospace' }}>
                  Work/Marketing/Social<br/>Personal/Health/Exercise<br/>Projects/Website/Frontend
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-card-header">
                  <div className="feature-card-icon" style={{ background: '#ecfdf5' }}><ArrowUpDown size={20} color="#10b981" /></div>
                  <h4>Priority & Status</h4>
                </div>
                <p>Smart sorting and filtering based on priority levels and task status for optimal productivity.</p>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '8px' }}>
                  <span className="badge badge-high">High Priority</span>
                  <span className="badge badge-medium">Medium Priority</span>
                  <span className="badge badge-low">Low Priority</span>
                </div>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '6px' }}>
                  <span className="badge badge-todo">Todo</span>
                  <span className="badge badge-inprogress">In Progress</span>
                  <span className="badge badge-onhold">On Hold</span>
                  <span className="badge badge-done">Done</span>
                </div>
              </div>

              <div className="feature-card">
                <div className="feature-card-header">
                  <div className="feature-card-icon" style={{ background: '#fef2f2' }}><Zap size={20} color="#ef4444" /></div>
                  <h4>Auto-save</h4>
                </div>
                <p>Never lose your work! All changes are automatically saved as you type, with real-time synchronization.</p>
                <div className="feature-detail">⚡ Instant save on every change</div>
                <div className="feature-detail">🔄 Real-time synchronization</div>
                <div className="feature-detail">🛡️ Secure cloud backup</div>
              </div>
            </div>

            <div className="demo-section">
              <div className="demo-header">
                <div>
                  <h3 style={{ fontSize: '16px', fontWeight: 600 }}>Try it out with sample data</h3>
                  <p style={{ fontSize: '13px', color: '#6b7280' }}>Import demo tasks to see how TaskFlow works in practice</p>
                </div>
                <button className="btn btn-danger" onClick={handleImportDemo} disabled={importing} style={{ background: '#ef4444', color: 'white' }}>
                  <Download size={16} /> {importing ? 'Importing...' : 'Import Demo Tasks'}
                </button>
              </div>
              <div className="demo-tasks">
                <div className="demo-task">
                  <div className="demo-task-title">Complete website redesign</div>
                  <div className="demo-task-meta">📁 Work/Projects/Website</div>
                  <div className="demo-task-footer">
                    <span className="badge badge-inprogress">In Progress</span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Due: Dec 15</span>
                  </div>
                </div>
                <div className="demo-task">
                  <div className="demo-task-title">Morning workout routine</div>
                  <div className="demo-task-meta">📁 Personal/Health/Exercise</div>
                  <div className="demo-task-footer">
                    <span className="badge badge-todo">Todo</span>
                    <span style={{ fontSize: '12px', color: '#6b7280' }}>Recurring: Daily</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="onboarding-header">
              <div className="onboarding-icon">🚀</div>
              <h2>Getting Started</h2>
              <p>Here are some quick tips to help you get the most out of TaskFlow</p>
            </div>

            <div className="feature-grid">
              <div className="feature-card">
                <h4>1. Create Your First Task</h4>
                <p>Click the "+ New Task" button on the Tasks page to create your first task. Add a title, set the priority and status, and assign it to a category.</p>
              </div>
              <div className="feature-card">
                <h4>2. Organize with Categories</h4>
                <p>Use nested categories like "Work/Projects/Client" to organize your tasks. Create categories from the Categories page.</p>
              </div>
              <div className="feature-card">
                <h4>3. Track Your Progress</h4>
                <p>Use the Dashboard to see your productivity overview, including task statistics, status breakdown, and upcoming due dates.</p>
              </div>
              <div className="feature-card">
                <h4>4. Search & Filter</h4>
                <p>Use the Search page to find tasks quickly. Filter by status, priority, or category to narrow down results.</p>
              </div>
            </div>
          </>
        )}

        <div className="onboarding-footer">
          <button className="btn btn-ghost" onClick={() => step > 1 ? setStep(step - 1) : null} disabled={step === 1}>
            <ArrowLeft size={16} /> Back
          </button>
          <span style={{ color: '#6b7280', fontSize: '14px' }}>Step {step} of 2</span>
          {step < 2 ? (
            <button className="btn btn-primary" onClick={() => setStep(2)}>
              Next: Getting Started <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn btn-primary" onClick={handleFinish}>
              Next: Getting Started <ArrowRight size={16} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
