import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';

const SignupPage = () => {
  const { signup, isAuthenticated } = useAuth();
  const notifications = useNotifications();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'lawyer'
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const validateForm = () => {
    const nextErrors = [];
    if (!formData.name.trim()) nextErrors.push('Full name is required.');
    if (!/\S+@\S+\.\S+/.test(formData.email)) nextErrors.push('Enter a valid email address.');
    if (formData.password.length < 8) nextErrors.push('Password must be at least 8 characters long.');
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (nextErrors.length) return;

    setLoading(true);
    try {
      await signup(formData);
      notifications.success('Account created successfully.');
      navigate('/', { replace: true });
    } catch (submitError) {
      const message = submitError.message || 'Unable to create account.';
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
          <h1>Create account</h1>
          <p>Public signups create a lawyer account. Admin accounts can be created by an existing admin.</p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          {errors.length ? (
            <div className="form-error">
              {errors.map((error) => <div key={error}>{error}</div>)}
            </div>
          ) : null}

          <label>
            <span>Full name</span>
            <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Jane Doe" required />
          </label>

          <label>
            <span>Email</span>
            <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="jane@example.com" required />
          </label>

          <label>
            <span>Password</span>
            <input type="password" name="password" value={formData.password} onChange={handleChange} placeholder="Create a password" required />
          </label>

          <label>
            <span>Role</span>
            <select name="role" value={formData.role} onChange={handleChange}>
              <option value="lawyer">Lawyer</option>
              <option value="admin">Admin</option>
            </select>
          </label>

          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </div>
  );
};

export default SignupPage;
