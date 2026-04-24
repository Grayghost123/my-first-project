import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react';
import { advocatesAPI } from '../../api/advocatesAPI';
import AdvocateDetails from './AdvocateDetails';
import { useNotifications } from '../../contexts/NotificationContext';

const AdvocateList = forwardRef(({ canDelete = false, onEdit }, ref) => {
  const [advocates, setAdvocates] = useState([]);
  const [selectedAdvocate, setSelectedAdvocate] = useState(null);
  const [loading, setLoading] = useState(true);
  const notifications = useNotifications();

  useEffect(() => {
    loadAdvocates();
  }, []);

  const loadAdvocates = async () => {
    setLoading(true);
    const data = await advocatesAPI.getAll();
    if (data) setAdvocates(data);
    setLoading(false);
  };

  useImperativeHandle(ref, () => ({
    refresh: loadAdvocates
  }));

  const handleDelete = async (advocate) => {
    const confirmed = window.confirm(`Delete advocate "${advocate.full_name}"?`);
    if (!confirmed) return;

    try {
      await advocatesAPI.delete(advocate.id);
      notifications.success('Advocate deleted.');
      await loadAdvocates();
      if (selectedAdvocate?.id === advocate.id) {
        setSelectedAdvocate(null);
      }
    } catch (error) {
      notifications.error(error.message || 'Unable to delete advocate.');
    }
  };

  if (loading) return <div>Loading advocates...</div>;

  return (
    <div className="advocate-list-container">
      <div className="advocates-grid">
        {advocates.length === 0 ? (
          <p>No advocates found</p>
        ) : (
          advocates.map((advocate) => (
            <div key={advocate.id} className="advocate-card" onClick={() => setSelectedAdvocate(advocate)}>
              <h3>{advocate.full_name}</h3>
              <p>{advocate.specialization}</p>
              <span className={`status status-${advocate.status}`}>{advocate.status}</span>
              {canDelete ? (
                <div className="table-actions" onClick={(event) => event.stopPropagation()}>
                  <button type="button" className="btn-small btn-danger" onClick={() => handleDelete(advocate)}>
                    Delete
                  </button>
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      {selectedAdvocate ? (
        <div className="details-panel">
          <AdvocateDetails advocate={selectedAdvocate} canDelete={canDelete} onDelete={handleDelete} onEdit={onEdit} />
          <button type="button" className="btn btn-secondary" onClick={() => setSelectedAdvocate(null)}>
            Close
          </button>
        </div>
      ) : null}
    </div>
  );
});

AdvocateList.displayName = 'AdvocateList';
export default AdvocateList;
