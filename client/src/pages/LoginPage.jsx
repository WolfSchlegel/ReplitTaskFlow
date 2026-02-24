import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Eye, EyeOff, ListTodo, Shield, RefreshCw, Smartphone } from 'lucide-react';

export default function LoginPage() {
  const [tab, setTab] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (tab === 'login') {
        const user = await login(email, password);
        navigate(user.onboarding_completed ? '/dashboard' : '/onboarding');
      } else {
        const user = await register(name, email, password);
        navigate('/onboarding');
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const handleGuest = async () => {
    setLoading(true);
    try {
      await loginAsGuest();
      navigate('/onboarding');
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <div className="login-page">
      <div className="login-topbar">
        <div className="topbar-logo">
          <ListTodo size={24} color="#6366f1" />
          TaskFlow
        </div>
        <div className="login-topbar-links">
          <a href="#">Features</a>
          <a href="#">Pricing</a>
          <a href="#">About</a>
          <a href="#">Contact</a>
        </div>
      </div>

      <div className="login-container">
        <div className="login-card">
          <div className="login-header">
            <div className="login-avatar"><User size={24} /></div>
            <h2>Welcome Back</h2>
            <p>Sign in to your account to continue</p>
          </div>

          <div className="login-tabs">
            <button className={`login-tab ${tab === 'login' ? 'active' : ''}`} onClick={() => setTab('login')}>Sign In</button>
            <button className={`login-tab ${tab === 'register' ? 'active' : ''}`} onClick={() => setTab('register')}>Create Account</button>
          </div>

          {error && <div className="error-message">{error}</div>}

          <form onSubmit={handleSubmit}>
            {tab === 'register' && (
              <div className="form-group">
                <label>Full Name</label>
                <input type="text" className="form-input" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} required />
              </div>
            )}
            <div className="form-group">
              <label>Email Address</label>
              <div style={{ position: 'relative' }}>
                <input type="email" className="form-input" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} required style={{ paddingRight: '36px' }} />
                <Mail size={16} style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
              </div>
            </div>
            <div className="form-group">
              <label>Password</label>
              <div className="password-input">
                <input type={showPassword ? 'text' : 'password'} className="form-input" placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} required style={{ paddingRight: '36px' }} />
                <button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {tab === 'login' && (
              <div className="remember-row">
                <label><input type="checkbox" /> Remember me</label>
                <a href="#">Forgot password?</a>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
              {loading ? 'Please wait...' : (tab === 'login' ? 'Sign In' : 'Create Account')}
            </button>
          </form>

          <div className="login-divider">or</div>

          <button className="btn btn-secondary btn-lg" style={{ width: '100%' }} onClick={handleGuest} disabled={loading}>
            <User size={18} /> Continue as Guest
          </button>

          <div className="login-footer">
            <p>Trusted by 10,000+ teams worldwide</p>
            <div className="trust-badges">
              <span><Shield size={12} /> Secure & Private</span>
              <span><RefreshCw size={12} /> Real-time Sync</span>
              <span><Smartphone size={12} /> Mobile Ready</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
