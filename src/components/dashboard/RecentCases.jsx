// RecentCases.jsx - Display recent cases
import React, { useState, useEffect } from 'react';
import { casesAPI } from '../../api/casesAPI';
import { getCategoryLabel, getCategoryColor } from '../../api/caseCategories';

const RecentCases = () => {
  const [recentCases, setRecentCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRecentCases();
    // Refresh every 5 seconds
    const interval = setInterval(loadRecentCases, 5000);
    return () => clearInterval(interval);
  }, []);

  const loadRecentCases = async () => {
    setLoading(true);
    const data = await casesAPI.getRecentCases(5);
    if (data) setRecentCases(data);
    setLoading(false);
  };

  if (loading) return <div>Loading recent cases...</div>;

  return (
    <div className="recent-cases">
      <h2>Recent Cases</h2>
      <div className="cases-list">
        {recentCases.length === 0 ? (
          <p>No recent cases</p>
        ) : (
          recentCases.map(caseItem => (
            <div key={caseItem.id} className="case-item">
              <div className="case-header">
                <h3>{caseItem.title}</h3>
                <span className={`status status-${caseItem.status}`}>{caseItem.status}</span>
              </div>
              <div className="case-info">
                <span className="case-number">{caseItem.case_number}</span>
                <span
                  className="category"
                  style={{ backgroundColor: getCategoryColor(caseItem.type) }}
                >
                  {getCategoryLabel(caseItem.type)}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentCases;
