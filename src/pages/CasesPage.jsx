import React, { useRef, useState } from 'react';
import CaseForm from '../components/case/CaseForm';
import CaseTable from '../components/case/CaseTable';
import CaseDetails from '../components/case/CaseDetails';
import Card from '../ui/Card';
import Modal from '../ui/Modal';
import { casesAPI } from '../api/casesAPI';
import { useAuth } from '../contexts/AuthContext';

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

const CasesPage = () => {
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editingCase, setEditingCase] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [updateForm, setUpdateForm] = useState({ status: 'open', message: '' });
  const tableRef = useRef(null);

  const refreshCases = async () => {
    if (tableRef.current?.refresh) {
      await tableRef.current.refresh();
    }
  };

  const syncSelectedCase = async (caseId) => {
    const freshCase = await casesAPI.getById(caseId);
    setSelectedCase(freshCase);
    setUpdateForm({
      status: freshCase?.status || 'open',
      message: ''
    });
  };

  const uploadFiles = async (caseId, files) => {
    for (const file of files) {
      const content = await readFileAsDataUrl(file);
      await casesAPI.uploadDocument(caseId, {
        name: file.name,
        type: file.type,
        size: file.size,
        content
      });
    }
  };

  const handleFormSubmit = async (formData, files) => {
    setSaving(true);
    setActionError('');

    try {
      let savedCase;
      if (editingCase?.id) {
        savedCase = await casesAPI.update(editingCase.id, formData);
      } else {
        savedCase = await casesAPI.create(formData);
      }

      if (files?.length) {
        await uploadFiles(savedCase.id, files);
      }

      await refreshCases();
      await syncSelectedCase(savedCase.id);
      setShowForm(false);
      setEditingCase(null);
    } catch (error) {
      setActionError(error.message || 'Unable to save case.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (caseItem) => {
    const confirmed = window.confirm(`Delete case "${caseItem.title}"? This will also remove uploaded documents.`);
    if (!confirmed) return;

    try {
      await casesAPI.delete(caseItem.id);
      await refreshCases();
      if (selectedCase?.id === caseItem.id) {
        setSelectedCase(null);
      }
    } catch (error) {
      setActionError(error.message || 'Unable to delete case.');
    }
  };

  const handleAddUpdate = async (event) => {
    event.preventDefault();
    if (!selectedCase?.id) return;

    try {
      const updatedCase = await casesAPI.addUpdate(selectedCase.id, updateForm);
      setSelectedCase(updatedCase);
      setUpdateForm({
        status: updatedCase.status,
        message: ''
      });
      await refreshCases();
    } catch (error) {
      setActionError(error.message || 'Unable to add case update.');
    }
  };

  const handleDeleteDocument = async (document) => {
    if (!selectedCase?.id) return;

    try {
      const updatedCase = await casesAPI.deleteDocument(selectedCase.id, document.id);
      setSelectedCase(updatedCase);
      await refreshCases();
    } catch (error) {
      setActionError(error.message || 'Unable to remove document.');
    }
  };

  const canDeleteCases = user?.role === 'admin';

  return (
    <div className="cases-page">
      <div className="page-header">
        <div>
          <h1>Cases Management</h1>
          <p className="page-subtitle">Track case records, update progress, and keep supporting documents together.</p>
        </div>
        <div className="header-actions">
          <input
            type="text"
            placeholder="Search cases..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="search-input"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setEditingCase(null);
              setShowForm(true);
            }}
          >
            Add New Case
          </button>
        </div>
      </div>

      {actionError ? <p className="form-error">{actionError}</p> : null}

      <Card title="All Cases">
        <CaseTable
          ref={tableRef}
          searchTerm={searchTerm}
          onView={(caseItem) => syncSelectedCase(caseItem.id)}
          onEdit={(caseItem) => {
            setEditingCase(caseItem);
            setShowForm(true);
          }}
          onDelete={handleDelete}
          canDelete={canDeleteCases}
        />
      </Card>

      {selectedCase ? (
        <div className="case-details-layout">
          <Card title="Case Details">
            <CaseDetails caseItem={selectedCase} onDeleteDocument={handleDeleteDocument} />
            {canDeleteCases ? (
              <div className="form-actions" style={{ marginTop: '1rem' }}>
                <button type="button" className="btn btn-danger" onClick={() => handleDelete(selectedCase)}>
                  Delete Case
                </button>
              </div>
            ) : null}
          </Card>

          <Card title="Post Case Update">
            <form className="case-update-form" onSubmit={handleAddUpdate}>
              <label className="form-group">
                <span>Status</span>
                <select
                  value={updateForm.status}
                  onChange={(event) => setUpdateForm((previous) => ({ ...previous, status: event.target.value }))}
                >
                  <option value="open">Open</option>
                  <option value="closed">Closed</option>
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                </select>
              </label>

              <label className="form-group">
                <span>Update note</span>
                <textarea
                  value={updateForm.message}
                  onChange={(event) => setUpdateForm((previous) => ({ ...previous, message: event.target.value }))}
                  placeholder="Add a progress note, outcome, or next step"
                  rows="4"
                  required
                />
              </label>

              <button type="submit" className="btn btn-primary">
                Save Update
              </button>
            </form>
          </Card>
        </div>
      ) : null}

      <Modal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingCase(null);
        }}
        title={editingCase ? 'Edit Case' : 'Add New Case'}
      >
        <CaseForm
          initialData={editingCase}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingCase(null);
          }}
          isSubmitting={saving}
        />
      </Modal>
    </div>
  );
};

export default CasesPage;
