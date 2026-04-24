// Stats.jsx - Display dashboard statistics
import React, { useState, useEffect } from 'react';
import { apiClient } from '../../utils/apiClient';

const Stats = () => {
  const [stats, setStats] = useState({
    totalCases: 0,
    activeCases: 0,
    totalAdvocates: 0,
    activeAdvocates: 0
  });

  useEffect(() => {
    loadStats();
    // Refresh stats every 5 seconds
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    try {
      const data = await apiClient.get('/stats');
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  return (
    <div className="stats-container">
      <div className="stat-card">
        <h3>Total Cases</h3>
        <p className="stat-value">{stats.totalCases}</p>
      </div>
      <div className="stat-card">
        <h3>Active Cases</h3>
        <p className="stat-value">{stats.activeCases}</p>
      </div>
      <div className="stat-card">
        <h3>Total Advocates</h3>
        <p className="stat-value">{stats.totalAdvocates}</p>
      </div>
      <div className="stat-card">
        <h3>Active Advocates</h3>
        <p className="stat-value">{stats.activeAdvocates}</p>
      </div>
    </div>
  );
};

export default Stats;
