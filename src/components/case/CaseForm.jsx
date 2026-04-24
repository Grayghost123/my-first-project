import React, { useMemo, useState } from 'react';
import { caseCategories } from '../../api/caseCategories';

const createInitialState = (initialData = null) => ({
  case_number: initialData?.case_number || '',
  title: initialData?.title || '',
  description: initialData?.description || '',
  hearing_date: initialData?.hearing_date || '',
  type: initialData?.type || '',
  status: initialData?.status || 'open',
  client_id: initialData?.client_id || '',
  advocate_id: initialData?.advocate_id || '',
  update_note: ''
});

const CaseForm = ({ onSubmit, onCancel, initialData = null, isSubmitting = false }) => {
  const [formData, setFormData] = useState(() => createInitialState(initialData));
  const [files, setFiles] = useState([]);
  const [errors, setErrors] = useState([]);
  const submitLabel = useMemo(() => (initialData ? 'Update Case' : 'Add Case'), [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  };

  const validateForm = () => {
    const nextErrors = [];
    if (!formData.case_number.trim()) nextErrors.push('Case number is required.');
    if (!formData.title.trim()) nextErrors.push('Case title is required.');
    if (!formData.type.trim()) nextErrors.push('Case type is required.');
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (nextErrors.length) return;

    await onSubmit?.(formData, files);
    if (!initialData) {
      setFormData(createInitialState());
      setFiles([]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="case-form">
      {errors.length ? (
        <div className="form-error">
          {errors.map((error) => <div key={error}>{error}</div>)}
        </div>
      ) : null}

      <div className="form-grid">
        <label className="form-group">
          <span>Case Number</span>
          <input type="text" name="case_number" value={formData.case_number} onChange={handleChange} required />
        </label>

        <label className="form-group">
          <span>Case Title</span>
          <input type="text" name="title" value={formData.title} onChange={handleChange} required />
        </label>

        <label className="form-group form-group-full">
          <span>Description</span>
          <textarea name="description" value={formData.description} onChange={handleChange} rows="4" />
        </label>

        <label className="form-group">
          <span>Hearing Date</span>
          <input type="date" name="hearing_date" value={formData.hearing_date} onChange={handleChange} />
        </label>

        <label className="form-group">
          <span>Case Type</span>
          <select name="type" value={formData.type} onChange={handleChange} required>
            <option value="">Select case type</option>
            {caseCategories.map((category) => (
              <option key={category.id} value={category.id}>{category.label}</option>
            ))}
          </select>
        </label>

        <label className="form-group">
          <span>Status</span>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="pending">Pending</option>
            <option value="active">Active</option>
          </select>
        </label>

        <label className="form-group">
          <span>Client ID</span>
          <input type="text" name="client_id" value={formData.client_id} onChange={handleChange} />
        </label>

        <label className="form-group">
          <span>Advocate ID</span>
          <input type="text" name="advocate_id" value={formData.advocate_id} onChange={handleChange} />
        </label>

        <label className="form-group form-group-full">
          <span>Update Note</span>
          <textarea name="update_note" value={formData.update_note} onChange={handleChange} rows="3" placeholder="Optional note for the case update history" />
        </label>

        <label className="form-group form-group-full">
          <span>Documents</span>
          <input type="file" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} />
          <small>{files.length ? `${files.length} file(s) selected` : 'Choose files to upload with this case'}</small>
        </label>
      </div>

      <div className="form-actions">
        {onCancel ? <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button> : null}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default CaseForm;
