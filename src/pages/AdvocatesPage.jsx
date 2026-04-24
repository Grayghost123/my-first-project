import React, { useState, useRef } from 'react';
import AdvocateForm from '../components/advocates/AdvocateForm';
import AdvocateList from '../components/advocates/AdvocateList';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';

const AdvocatesPage = () => {
  const [showForm, setShowForm] = useState(false);
  const [editingAdvocate, setEditingAdvocate] = useState(null);
  const listRef = useRef(null);
  const { user } = useAuth();
  const notifications = useNotifications();

  const handleFormSubmit = () => {
    setShowForm(false);
    setEditingAdvocate(null);
    notifications.success(`Advocate ${editingAdvocate ? 'updated' : 'created'} successfully.`);
    if (listRef.current && listRef.current.refresh) {
      listRef.current.refresh();
    }
  };

  return (
    <div className="advocates-page">
      <div className="page-header">
        <h1>Advocates Management</h1>
        <Button onClick={() => { setEditingAdvocate(null); setShowForm(true); }}>
          Add New Advocate
        </Button>
      </div>

      <Card title="All Advocates">
        <AdvocateList
          ref={listRef}
          canDelete={user?.role === 'admin'}
          onEdit={(advocate) => {
            setEditingAdvocate(advocate);
            setShowForm(true);
          }}
        />
      </Card>

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingAdvocate(null);
        }}
        title={editingAdvocate ? 'Edit Advocate' : 'Add New Advocate'}
      >
        <AdvocateForm
          initialData={editingAdvocate}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingAdvocate(null);
          }}
        />
      </Modal>
    </div>
  );
};

export default AdvocatesPage;
