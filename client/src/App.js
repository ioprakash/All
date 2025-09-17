import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || '/api';

// Axios interceptor for token refresh
let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach(prom => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  
  failedQueue = [];
};

axios.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(token => {
          originalRequest.headers['Authorization'] = 'Bearer ' + token;
          return axios(originalRequest);
        }).catch(err => {
          return Promise.reject(err);
        });
      }
      
      originalRequest._retry = true;
      isRefreshing = true;
      
      const refreshToken = localStorage.getItem('refreshToken');
      
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_URL}/refresh`, { refreshToken });
          const { accessToken, refreshToken: newRefreshToken } = response.data;
          
          localStorage.setItem('token', accessToken);
          localStorage.setItem('refreshToken', newRefreshToken);
          axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
          
          processQueue(null, accessToken);
          
          return axios(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
          delete axios.defaults.headers.common['Authorization'];
          window.location.reload();
        }
      }
      
      isRefreshing = false;
    }
    
    return Promise.reject(error);
  }
);

function App() {
  const [user, setUser] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [registerForm, setRegisterForm] = useState({ 
    username: '', 
    email: '', 
    password: '', 
    confirmPassword: '' 
  });
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showRegister, setShowRegister] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchProfile();
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get(`${API_URL}/profile`);
      setUser(response.data.user);
      setPermissions(response.data.permissions);
    } catch (error) {
      console.error('Profile fetch failed:', error);
      logout();
    }
  };

  const login = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.post(`${API_URL}/login`, loginForm);
      const { accessToken, refreshToken, user, permissions } = response.data;
      
      localStorage.setItem('token', accessToken);
      localStorage.setItem('refreshToken', refreshToken);
      axios.defaults.headers.common['Authorization'] = `Bearer ${accessToken}`;
      
      setUser(user);
      setPermissions(permissions);
      setLoginForm({ username: '', password: '' });
    } catch (error) {
      setError(error.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const register = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    if (registerForm.password !== registerForm.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }
    
    try {
      await axios.post(`${API_URL}/register`, {
        username: registerForm.username,
        email: registerForm.email,
        password: registerForm.password
      });
      
      setShowRegister(false);
      setRegisterForm({ username: '', email: '', password: '', confirmPassword: '' });
      setError('Registration successful! Please login.');
    } catch (error) {
      setError(error.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const logout = useCallback(async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      await axios.post(`${API_URL}/logout`, { refreshToken });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      delete axios.defaults.headers.common['Authorization'];
      setUser(null);
      setPermissions([]);
      setData({});
    }
  }, []);

  const fetchData = async (endpoint) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_URL}/${endpoint}`);
      setData(prev => ({ ...prev, [endpoint]: response.data }));
    } catch (error) {
      setError(`Access denied: ${error.response?.data?.error || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="login-container">
        <div className="login-form">
          <h2>{showRegister ? 'Register' : 'Login'} Dashboard</h2>
          
          {error && <div className="error-message">{error}</div>}
          
          {!showRegister ? (
            <form onSubmit={login}>
              <input
                type="text"
                placeholder="Username"
                value={loginForm.username}
                onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                required
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                required
                disabled={loading}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Logging in...' : 'Login'}
              </button>
              <button 
                type="button" 
                onClick={() => setShowRegister(true)}
                className="link-button"
              >
                Need an account? Register
              </button>
            </form>
          ) : (
            <form onSubmit={register}>
              <input
                type="text"
                placeholder="Username"
                value={registerForm.username}
                onChange={(e) => setRegisterForm({...registerForm, username: e.target.value})}
                required
                disabled={loading}
              />
              <input
                type="email"
                placeholder="Email"
                value={registerForm.email}
                onChange={(e) => setRegisterForm({...registerForm, email: e.target.value})}
                required
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Password"
                value={registerForm.password}
                onChange={(e) => setRegisterForm({...registerForm, password: e.target.value})}
                required
                disabled={loading}
              />
              <input
                type="password"
                placeholder="Confirm Password"
                value={registerForm.confirmPassword}
                onChange={(e) => setRegisterForm({...registerForm, confirmPassword: e.target.value})}
                required
                disabled={loading}
              />
              <button type="submit" disabled={loading}>
                {loading ? 'Registering...' : 'Register'}
              </button>
              <button 
                type="button" 
                onClick={() => setShowRegister(false)}
                className="link-button"
              >
                Already have an account? Login
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Production Dashboard</h1>
        <div className="user-info">
          <span className={`role-badge ${user.role}`}>{user.role}</span>
          <span>{user.username}</span>
          <button onClick={logout} disabled={loading}>Logout</button>
        </div>
      </header>

      <div className="dashboard-content">
        {error && <div className="error-message">{error}</div>}
        
        <div className="permissions-panel">
          <h3>Your Permissions</h3>
          <div className="permissions">
            {permissions.map(perm => (
              <span key={perm} className="permission-badge">{perm}</span>
            ))}
          </div>
        </div>

        <div className="actions-panel">
          <h3>Actions</h3>
          <div className="action-buttons">
            <button 
              onClick={() => fetchData('profile')} 
              disabled={loading}
            >
              {loading ? 'Loading...' : 'View Profile'}
            </button>
            {permissions.includes('admin') && (
              <button 
                onClick={() => fetchData('admin')} 
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Admin Panel'}
              </button>
            )}
            {user.role === 'superuser' && (
              <button 
                onClick={() => fetchData('superuser')} 
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Superuser Panel'}
              </button>
            )}
          </div>
        </div>

        {Object.keys(data).length > 0 && (
          <div className="data-panel">
            <h3>Data</h3>
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
