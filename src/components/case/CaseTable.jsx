import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import { casesAPI } from '../../api/casesAPI';
import { getCategoryColor, getCategoryLabel } from '../../api/caseCategories';

const CaseTable = forwardRef(({ searchTerm = '', onView, onEdit, onDelete, canDelete = false }, ref) => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCases = async () => {
    setLoading(true);
    const data = await casesAPI.getAll();
    setCases(data || []);
    setLoading(false);
  };

  useEffect(() => {
    loadCases();
  }, []);

  useImperativeHandle(ref, () => ({
    refresh: loadCases
  }));

  const filteredCases = cases.filter((caseItem) => {
    if (!searchTerm) return true;
    const searchLower = searchTerm.toLowerCase();
    return (
      caseItem.case_number?.toLowerCase().includes(searchLower) ||
      caseItem.title?.toLowerCase().includes(searchLower) ||
      caseItem.description?.toLowerCase().includes(searchLower) ||
      caseItem.hearing_date?.toLowerCase().includes(searchLower) ||
      caseItem.type?.toLowerCase().includes(searchLower) ||
      caseItem.status?.toLowerCase().includes(searchLower)
    );
  });

  if (loading) return <div>Loading cases...</div>;

  return (
    <div className="case-table-container">
      <table className="case-table">
        <thead>
          <tr>
            <th>Case Number</th>
            <th>Title</th>
            <th>Description</th>
            <th>Hearing Date</th>
            <th>Type</th>
            <th>Status</th>
            <th>Documents</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredCases.length === 0 ? (
            <tr>
              <td colSpan="8">{searchTerm ? `No cases found matching "${searchTerm}"` : 'No cases found'}</td>
            </tr>
          ) : (
            filteredCases.map((caseItem) => (
              <tr key={caseItem.id}>
                <td>{caseItem.case_number}</td>
                <td>{caseItem.title}</td>
                <td className="description-cell">
                  {caseItem.description
                    ? `${caseItem.description.substring(0, 70)}${caseItem.description.length > 70 ? '...' : ''}`
                    : 'No description'}
                </td>
                <td>{caseItem.hearing_date || 'Not set'}</td>
                <td>
                  <span className="category-badge" style={{ backgroundColor: getCategoryColor(caseItem.type) }}>
                    {getCategoryLabel(caseItem.type)}
                  </span>
                </td>
                <td>
                  <span className={`status-badge status-${caseItem.status}`}>{caseItem.status}</span>
                </td>
                <td>{caseItem.documents?.length || 0}</td>
                <td className="table-actions">
                  <button type="button" className="btn-small btn-secondary-action" onClick={() => onView?.(caseItem)}>
                    View
                  </button>
                  <button type="button" className="btn-small" onClick={() => onEdit?.(caseItem)}>
                    Edit
                  </button>
                  {canDelete ? (
                    <button type="button" className="btn-small btn-danger" onClick={() => onDelete?.(caseItem)}>
                      Delete
                    </button>
                  ) : null}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
});

CaseTable.displayName = 'CaseTable';

export default CaseTable;
