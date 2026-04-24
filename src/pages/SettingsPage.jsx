import React, { useEffect, useMemo, useState } from 'react';
import Card from '../ui/Card';
import { useTheme } from '../hooks/useTheme';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';
import { authAPI } from '../api/authAPI';
import { adminAPI } from '../api/adminAPI';

const emptyPasswordForm = {
  currentPassword: '',
  newPassword: ''
};

const emptyUserForm = {
  name: '',
  email: '',
  password: '',
  role: 'lawyer'
};

const downloadJson = (fileName, payload) => {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

const SettingsPage = () => {
  const { theme, setTheme, accent, setAccent, themes, accents, currentTheme, currentAccent } = useTheme();
  const { user, refreshUser } = useAuth();
  const notifications = useNotifications();
  const [passwordForm, setPasswordForm] = useState(emptyPasswordForm);
  const [passwordErrors, setPasswordErrors] = useState([]);
  const [userForm, setUserForm] = useState(emptyUserForm);
  const [userFormErrors, setUserFormErrors] = useState([]);
  const [users, setUsers] = useState([]);
  const [report, setReport] = useState(null);
  const [saving, setSaving] = useState(false);
  const isAdmin = user?.role === 'admin';

  const loadAdminData = async () => {
    if (!isAdmin) return;

    try {
      const [usersResult, reportResult] = await Promise.all([
        adminAPI.getUsers(),
        adminAPI.getSummaryReport()
      ]);
      setUsers(usersResult || []);
      setReport(reportResult);
    } catch (error) {
      notifications.error(error.message || 'Unable to load admin data.');
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [isAdmin]);

  const validatePasswordForm = () => {
    const nextErrors = [];
    if (!passwordForm.currentPassword) nextErrors.push('Current password is required.');
    if (passwordForm.newPassword.length < 8) nextErrors.push('New password must be at least 8 characters long.');
    return nextErrors;
  };

  const validateUserForm = () => {
    const nextErrors = [];
    if (!userForm.name.trim()) nextErrors.push('Name is required.');
    if (!/\S+@\S+\.\S+/.test(userForm.email)) nextErrors.push('Enter a valid email address.');
    if (userForm.password.length < 8) nextErrors.push('Password must be at least 8 characters long.');
    return nextErrors;
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    const nextErrors = validatePasswordForm();
    setPasswordErrors(nextErrors);
    if (nextErrors.length) return;

    setSaving(true);
    try {
      await authAPI.changePassword(passwordForm);
      await refreshUser();
      setPasswordForm(emptyPasswordForm);
      notifications.success('Password updated successfully.');
    } catch (error) {
      setPasswordErrors([error.message || 'Unable to change password.']);
      notifications.error(error.message || 'Unable to change password.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateUser = async (event) => {
    event.preventDefault();
    const nextErrors = validateUserForm();
    setUserFormErrors(nextErrors);
    if (nextErrors.length) return;

    setSaving(true);
    try {
      await adminAPI.createUser(userForm);
      setUserForm(emptyUserForm);
      notifications.success('User created successfully.');
      await loadAdminData();
    } catch (error) {
      setUserFormErrors([error.message || 'Unable to create user.']);
      notifications.error(error.message || 'Unable to create user.');
    } finally {
      setSaving(false);
    }
  };

  const handleUserRoleChange = async (targetUser, role) => {
    try {
      await adminAPI.updateUser(targetUser.id, {
        name: targetUser.name,
        email: targetUser.email,
        role
      });
      notifications.success(`Updated role for ${targetUser.name}.`);
      await loadAdminData();
    } catch (error) {
      notifications.error(error.message || 'Unable to update user.');
    }
  };

  const handleResetPassword = async (targetUser) => {
    const newPassword = window.prompt(`Enter a new password for ${targetUser.name}:`);
    if (!newPassword) return;

    try {
      await adminAPI.resetUserPassword(targetUser.id, { newPassword });
      notifications.success(`Password reset for ${targetUser.name}.`);
    } catch (error) {
      notifications.error(error.message || 'Unable to reset password.');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    const confirmed = window.confirm(`Delete user "${targetUser.name}"?`);
    if (!confirmed) return;

    try {
      await adminAPI.deleteUser(targetUser.id);
      notifications.success('User deleted.');
      await loadAdminData();
    } catch (error) {
      notifications.error(error.message || 'Unable to delete user.');
    }
  };

  const accountSummary = useMemo(() => ({
    name: user?.name || 'Unknown',
    email: user?.email || 'Unknown',
    role: user?.role || 'Unknown'
  }), [user]);

  return (
    <div className="settings-page">
      <div className="page-header">
        <h1>Settings</h1>
      </div>

      <div className="settings-grid">
        <Card title="Theme Selection" className="settings-card">
          <div className="settings-section">
            <p className="section-description">Choose your preferred color theme:</p>
            <div className="theme-options">
              {themes.map((t) => (
                <button key={t.id} className={`theme-option ${theme === t.id ? 'active' : ''}`} onClick={() => setTheme(t.id)} title={t.name}>
                  <div className="theme-preview" style={{ backgroundColor: t.bg }}><div className="preview-inner"></div></div>
                  <span>{t.name}</span>
                </button>
              ))}
            </div>
            <div className="current-selection">Currently selected: <strong>{currentTheme?.name}</strong></div>
          </div>
        </Card>

        <Card title="Accent Color" className="settings-card">
          <div className="settings-section">
            <p className="section-description">Choose your accent color:</p>
            <div className="accent-options">
              {accents.map((a) => (
                <button key={a.id} className={`accent-option ${accent === a.id ? 'active' : ''}`} onClick={() => setAccent(a.id)} title={a.name}>
                  <div className="accent-circle" style={{ backgroundColor: a.color }}></div>
                  <span>{a.name}</span>
                </button>
              ))}
            </div>
            <div className="current-selection">Currently selected: <strong>{currentAccent?.name}</strong></div>
          </div>
        </Card>

        <Card title="My Account" className="settings-card">
          <div className="settings-section">
            <div className="info-item"><label>Name:</label><span>{accountSummary.name}</span></div>
            <div className="info-item"><label>Email:</label><span>{accountSummary.email}</span></div>
            <div className="info-item"><label>Role:</label><span>{accountSummary.role}</span></div>
            <form className="case-form" onSubmit={handleChangePassword}>
              {passwordErrors.length ? <div className="form-error">{passwordErrors.map((error) => <div key={error}>{error}</div>)}</div> : null}
              <label className="form-group">
                <span>Current Password</span>
                <input type="password" value={passwordForm.currentPassword} onChange={(e) => setPasswordForm((prev) => ({ ...prev, currentPassword: e.target.value }))} />
              </label>
              <label className="form-group">
                <span>New Password</span>
                <input type="password" value={passwordForm.newPassword} onChange={(e) => setPasswordForm((prev) => ({ ...prev, newPassword: e.target.value }))} />
              </label>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={saving}>Change Password</button>
              </div>
            </form>
          </div>
        </Card>

        <Card title="System Reports" className="settings-card">
          <div className="settings-section">
            <p className="section-description">Generate exports, backups, and operational summaries.</p>
            {report ? (
              <div className="report-grid">
                <div className="detail-item"><span className="label">Users</span><span className="value">{report.users}</span></div>
                <div className="detail-item"><span className="label">Advocates</span><span className="value">{report.advocates}</span></div>
                <div className="detail-item"><span className="label">Total Cases</span><span className="value">{report.cases.total}</span></div>
                <div className="detail-item"><span className="label">Completed Tasks</span><span className="value">{report.tasks.completed}</span></div>
                <div className="detail-item"><span className="label">Total Revenue</span><span className="value">KSh {Number(report.billing.total_revenue || 0).toLocaleString('en-KE')}</span></div>
                <div className="detail-item"><span className="label">Paid Revenue</span><span className="value">KSh {Number(report.billing.paid_revenue || 0).toLocaleString('en-KE')}</span></div>
              </div>
            ) : (
              <p className="empty-state">Report data will appear here.</p>
            )}
            <div className="form-actions">
              <button type="button" className="btn btn-secondary" onClick={loadAdminData}>Refresh Report</button>
              {isAdmin ? (
                <>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={async () => {
                      const payload = await adminAPI.exportSystem();
                      downloadJson(`system-export-${Date.now()}.json`, payload);
                      notifications.success('System export downloaded.');
                    }}
                  >
                    Download Export
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={async () => {
                      const backup = await adminAPI.createBackup();
                      window.open(backup.url, '_blank');
                      notifications.success('Backup created successfully.');
                    }}
                  >
                    Create Backup
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </Card>

        {isAdmin ? (
          <Card title="User Management" className="settings-card settings-card-wide">
            <div className="settings-section">
              <form className="case-form" onSubmit={handleCreateUser}>
                {userFormErrors.length ? <div className="form-error">{userFormErrors.map((error) => <div key={error}>{error}</div>)}</div> : null}
                <div className="form-grid">
                  <label className="form-group"><span>Name</span><input type="text" value={userForm.name} onChange={(e) => setUserForm((prev) => ({ ...prev, name: e.target.value }))} /></label>
                  <label className="form-group"><span>Email</span><input type="email" value={userForm.email} onChange={(e) => setUserForm((prev) => ({ ...prev, email: e.target.value }))} /></label>
                  <label className="form-group"><span>Password</span><input type="password" value={userForm.password} onChange={(e) => setUserForm((prev) => ({ ...prev, password: e.target.value }))} /></label>
                  <label className="form-group">
                    <span>Role</span>
                    <select value={userForm.role} onChange={(e) => setUserForm((prev) => ({ ...prev, role: e.target.value }))}>
                      <option value="lawyer">Lawyer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </label>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn-primary" disabled={saving}>Create User</button>
                </div>
              </form>

              <div className="admin-users-table">
                <table className="invoices-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Last Login</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((managedUser) => (
                      <tr key={managedUser.id}>
                        <td>{managedUser.name}</td>
                        <td>{managedUser.email}</td>
                        <td>
                          <select
                            value={managedUser.role}
                            onChange={(e) => handleUserRoleChange(managedUser, e.target.value)}
                          >
                            <option value="lawyer">Lawyer</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td>{managedUser.last_login_at ? new Date(managedUser.last_login_at).toLocaleString() : 'Never'}</td>
                        <td className="table-actions">
                          <button type="button" className="btn-small" onClick={() => handleResetPassword(managedUser)}>Reset Password</button>
                          <button type="button" className="btn-small btn-danger" onClick={() => handleDeleteUser(managedUser)}>Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        ) : null}

        <Card title="Application Information" className="settings-card">
          <div className="settings-section">
            <div className="info-item"><label>Application Name:</label><span>Case Management System</span></div>
            <div className="info-item"><label>Version:</label><span>1.1.0</span></div>
            <div className="info-item"><label>Built with:</label><span>React 18, Vite 5, React Router 7</span></div>
            <div className="info-item"><label>Backend:</label><span>Node.js/Express API</span></div>
            <div className="info-item"><label>Data Storage:</label><span>JSON file storage with backup/export support</span></div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default SettingsPage;
