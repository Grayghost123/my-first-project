import React from 'react';
import { getCategoryLabel } from '../../api/caseCategories';
import { SERVER_BASE_URL } from '../../lib/constants';

const formatFileSize = (size = 0) => {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
};

const CaseDetails = ({ caseItem, onDeleteDocument }) => {
  if (!caseItem) return <div className="no-data">No case data available</div>;

  return (
    <div className="case-details">
      <div className="case-details-header">
        <div>
          <h2>{caseItem.title}</h2>
          <p className="case-subtitle">{caseItem.case_number}</p>
        </div>
        <span className={`status-badge status-${caseItem.status}`}>{caseItem.status}</span>
      </div>

      <div className="details-grid">
        <div className="detail-item">
          <span className="label">Type</span>
          <span className="value">{getCategoryLabel(caseItem.type)}</span>
        </div>
        <div className="detail-item">
          <span className="label">Hearing Date</span>
          <span className="value">{caseItem.hearing_date || 'Not set'}</span>
        </div>
        <div className="detail-item">
          <span className="label">Client ID</span>
          <span className="value">{caseItem.client_id || 'Not set'}</span>
        </div>
        <div className="detail-item">
          <span className="label">Advocate ID</span>
          <span className="value">{caseItem.advocate_id || 'Not set'}</span>
        </div>
      </div>

      <div className="case-section">
        <h3>Description</h3>
        <p>{caseItem.description || 'No description provided.'}</p>
      </div>

      <div className="case-section">
        <h3>Documents</h3>
        {caseItem.documents?.length ? (
          <div className="document-list">
            {caseItem.documents.map((document) => (
              <div key={document.id} className="document-item">
                <div>
                  <strong>{document.name}</strong>
                  <p>{formatFileSize(document.size)} • Uploaded by {document.uploaded_by}</p>
                </div>
                <div className="document-actions">
                  <a href={`${SERVER_BASE_URL}${document.url}`} target="_blank" rel="noreferrer" className="btn-small btn-secondary-action">
                    Open
                  </a>
                  <button type="button" className="btn-small btn-danger" onClick={() => onDeleteDocument?.(document)}>
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p>No documents uploaded yet.</p>
        )}
      </div>

      <div className="case-section">
        <h3>Update History</h3>
        {caseItem.updates?.length ? (
          <div className="updates-list">
            {[...caseItem.updates].reverse().map((update) => (
              <div key={update.id} className="update-item">
                <div className="update-header">
                  <strong>{update.created_by}</strong>
                  <span>{new Date(update.created_at).toLocaleString()}</span>
                </div>
                <p>{update.message}</p>
                <small>Status: {update.status}</small>
              </div>
            ))}
          </div>
        ) : (
          <p>No updates recorded yet.</p>
        )}
      </div>
    </div>
  );
};

export default CaseDetails;
