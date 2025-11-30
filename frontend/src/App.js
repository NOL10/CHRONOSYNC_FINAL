import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, Navigate } from 'react-router-dom';
import './App.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

// Background image URL from user's uploaded asset
const LANDING_BG_IMAGE = 'https://customer-assets.emergentagent.com/job_a826cb50-a7a9-4f00-9985-6868cd75986c/artifacts/ul48ghko_chronosynclanding_page.webp';

// Auth Context
const AuthContext = React.createContext(null);

const useAuth = () => {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verifyToken = async () => {
      if (token) {
        try {
          const response = await fetch(`${BACKEND_URL}/auth/users/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
          } else {
            localStorage.removeItem('token');
            setToken(null);
          }
        } catch (error) {
          console.error('Token verification failed:', error);
        }
      }
      setLoading(false);
    };
    verifyToken();
  }, [token]);

  const login = async (username, password) => {
    const formData = new URLSearchParams();
    formData.append('username', username);
    formData.append('password', password);

    const response = await fetch(`${BACKEND_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formData
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Login failed');
    }

    const data = await response.json();
    localStorage.setItem('token', data.access_token);
    setToken(data.access_token);
    
    // Fetch user data
    const userResponse = await fetch(`${BACKEND_URL}/auth/users/me`, {
      headers: { 'Authorization': `Bearer ${data.access_token}` }
    });
    if (userResponse.ok) {
      const userData = await userResponse.json();
      setUser(userData);
    }
    
    return data;
  };

  const register = async (username, email, password) => {
    const response = await fetch(`${BACKEND_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password })
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Registration failed');
    }

    return await response.json();
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

// Landing Page Component
const LandingPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div 
      data-testid="landing-page"
      className="landing-page"
      style={{ backgroundImage: `url(${LANDING_BG_IMAGE})` }}
    >
      {/* Overlay for better text readability */}
      <div className="landing-overlay"></div>
      
      {/* Top Navigation */}
      <nav className="landing-nav" data-testid="landing-nav">
        <div className="nav-logo">
          <span className="logo-text">ChronoSync</span>
        </div>
        <div className="nav-actions">
          {user ? (
            <button 
              data-testid="dashboard-btn"
              className="nav-login-btn"
              onClick={() => navigate('/dashboard')}
            >
              Dashboard
            </button>
          ) : (
            <button 
              data-testid="login-btn"
              className="nav-login-btn"
              onClick={() => navigate('/login')}
            >
              Login
            </button>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <div className="landing-content">
        <h1 className="landing-title" data-testid="landing-title">
          ChronoSync
        </h1>
        <p className="landing-subtitle" data-testid="landing-subtitle">
          Unlock the secrets of your biological rhythm
        </p>
        <p className="landing-description">
          Advanced AI-powered analysis of sleep patterns, emotional states, and circadian rhythms.
          Discover insights that transform your understanding of health and wellness.
        </p>
      </div>

      {/* Bottom Get Started Button */}
      <div className="landing-cta">
        <button 
          data-testid="get-started-btn"
          className="get-started-btn"
          onClick={() => navigate(user ? '/dashboard' : '/register')}
        >
          {user ? 'Go to Dashboard' : 'Get Started'}
        </button>
      </div>
    </div>
  );
};

// Login Page Component
const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" data-testid="login-page">
      <div className="auth-container">
        <button 
          className="back-btn" 
          onClick={() => navigate('/')}
          data-testid="back-to-home-btn"
        >
          ← Back
        </button>
        
        <div className="auth-card">
          <h2 className="auth-title" data-testid="login-title">Welcome Back</h2>
          <p className="auth-subtitle">Sign in to continue your journey</p>
          
          {error && (
            <div className="auth-error" data-testid="login-error">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="auth-form" data-testid="login-form">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                data-testid="login-username-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                data-testid="login-password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="auth-submit-btn"
              data-testid="login-submit-btn"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          
          <p className="auth-switch">
            Don't have an account?{' '}
            <button 
              onClick={() => navigate('/register')}
              data-testid="switch-to-register-btn"
            >
              Register here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Register Page Component
const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, login } = useAuth();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await register(username, email, password);
      // Auto login after registration
      await login(username, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page" data-testid="register-page">
      <div className="auth-container">
        <button 
          className="back-btn" 
          onClick={() => navigate('/')}
          data-testid="back-to-home-btn"
        >
          ← Back
        </button>
        
        <div className="auth-card">
          <h2 className="auth-title" data-testid="register-title">Join ChronoSync</h2>
          <p className="auth-subtitle">Begin your journey to better health insights</p>
          
          {error && (
            <div className="auth-error" data-testid="register-error">
              {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="auth-form" data-testid="register-form">
            <div className="form-group">
              <label htmlFor="username">Username</label>
              <input
                type="text"
                id="username"
                data-testid="register-username-input"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                data-testid="register-email-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                data-testid="register-password-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                required
              />
            </div>
            
            <div className="form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <input
                type="password"
                id="confirmPassword"
                data-testid="register-confirm-password-input"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm your password"
                required
              />
            </div>
            
            <button 
              type="submit" 
              className="auth-submit-btn"
              data-testid="register-submit-btn"
              disabled={loading}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>
          
          <p className="auth-switch">
            Already have an account?{' '}
            <button 
              onClick={() => navigate('/login')}
              data-testid="switch-to-login-btn"
            >
              Sign in here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
};

// Dashboard Placeholder (will be expanded later)
const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="dashboard-page" data-testid="dashboard-page">
      <nav className="dashboard-nav">
        <div className="nav-logo">
          <span className="logo-text" onClick={() => navigate('/')}>ChronoSync</span>
        </div>
        <div className="nav-actions">
          <span className="user-greeting">Welcome, {user?.username}</span>
          <button 
            className="logout-btn" 
            onClick={handleLogout}
            data-testid="logout-btn"
          >
            Logout
          </button>
        </div>
      </nav>
      
      <div className="dashboard-content">
        <h1 data-testid="dashboard-title">Dashboard</h1>
        <p className="dashboard-subtitle">Your health analytics at a glance</p>
        
        <div className="dashboard-cards">
          <div className="dashboard-card" data-testid="sleep-analysis-card">
            <div className="card-icon">😴</div>
            <h3>Sleep Analysis</h3>
            <p>Upload EDF files for advanced sleep stage classification</p>
            <button className="card-btn">Analyze Sleep</button>
          </div>
          
          <div className="dashboard-card" data-testid="emotion-analysis-card">
            <div className="card-icon">🧠</div>
            <h3>Emotion Analysis</h3>
            <p>Detect stress and emotional patterns from biometric data</p>
            <button className="card-btn">Analyze Emotions</button>
          </div>
          
          <div className="dashboard-card" data-testid="circadian-analysis-card">
            <div className="card-icon">⏰</div>
            <h3>Circadian Rhythm</h3>
            <p>Understand your body's natural sleep-wake cycle</p>
            <button className="card-btn">Analyze Rhythm</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

// Main App Component
function App() {
  return (
    <Router>
      <AuthProvider>
        <div className="app" data-testid="app-root">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </div>
      </AuthProvider>
    </Router>
  );
}

export default App;
