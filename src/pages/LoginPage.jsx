import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';

const LoginPage = () => {
  const { login, isAuthenticated } = useAuth();
  const notifications = useNotifications();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const validateForm = () => {
    const nextErrors = [];
    if (!formData.email.trim()) nextErrors.push('Email is required.');
    if (!formData.password.trim()) nextErrors.push('Password is required.');
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (nextErrors.length) return;

    setLoading(true);
    try {
      await login(formData);
      notifications.success('Signed in successfully.');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (submitError) {
      const message = submitError.message || 'Unable to log in.';
      setErrors([message]);
      notifications.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <p className="auth-eyebrow">Case management workspace</p>
          <h1>Sign in</h1>
          <p>Use your account to manage cases, updates, and uploaded documents.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {errors.length ? (
            <div className="form-error">
              {errors.map((error) => <div key={error}>{error}</div>)}
            </div>
          ) : null}

          <label>
            <span>Email</span>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="admin@cms.local" required />
          </label>

          <label>
            <span>Password</span>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Enter your password" required />
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="auth-switch">Need an account? <Link to="/signup">Create one</Link></p>
        <p className="auth-helper">Default admin: admin@cms.local / admin123</p>
      </div>
    </div>
  );
};

export default LoginPage;
