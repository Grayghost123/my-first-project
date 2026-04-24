import React from 'react';

const AdvocateDetails = ({ advocate, canDelete = false, onDelete, onEdit }) => {
  if (!advocate) return <div className="no-data">No advocate data available</div>;

  return (
    <div className="advocate-details">
      {advocate.avatar_url ? <img src={advocate.avatar_url} alt={advocate.full_name} className="avatar" /> : null}
      <div className="details-content">
        <h2>{advocate.full_name}</h2>
        <div className="detail-item"><span className="label">Email:</span><span className="value">{advocate.email || 'Not set'}</span></div>
        <div className="detail-item"><span className="label">Phone:</span><span className="value">{advocate.phone || 'Not set'}</span></div>
        <div className="detail-item"><span className="label">Specialization:</span><span className="value">{advocate.specialization}</span></div>
        <div className="detail-item"><span className="label">Bar Number:</span><span className="value">{advocate.bar_number || 'Not set'}</span></div>
        <div className="detail-item"><span className="label">Status:</span><span className={`status status-${advocate.status}`}>{advocate.status}</span></div>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => onEdit?.(advocate)}>
            Edit Advocate
          </button>
          {canDelete ? (
            <button type="button" className="btn btn-danger" onClick={() => onDelete?.(advocate)}>
              Delete Advocate
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default AdvocateDetails;
