// Dashboard.jsx - Main dashboard component
import React from 'react';
import { Link } from 'react-router-dom';
import CategoryLabels from './CategoryLabels';
import RecentCases from './RecentCases';
import Stats from './Stats';

const Dashboard = () => {
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <h1>Dashboard</h1>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-section stats-section">
          <Stats />
        </div>

        <div className="dashboard-section categories-section">
          <h2>Case Categories</h2>
          <CategoryLabels />
        </div>

        <div className="dashboard-section calendar-section">
          <h2>📅 Calendar</h2>
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '16px',
            textAlign: 'center'
          }}>
            <p style={{ margin: '0 0 12px 0', color: '#64748b' }}>
              View all hearings, tasks, and billing dates
            </p>
            <Link
              to="/calendar"
              style={{
                background: '#3b82f6',
                color: 'white',
                padding: '8px 16px',
                borderRadius: '6px',
                textDecoration: 'none',
                fontSize: '14px',
                fontWeight: '500',
                display: 'inline-block'
              }}
            >
              Open Calendar
            </Link>
          </div>
        </div>
      </div>

      <div className="dashboard-section recent-section">
        <RecentCases />
      </div>
    </div>
  );
};

export default Dashboard;
