import React, { useMemo, useState } from 'react';
import { advocateSchema } from '../../appSchemas';
import { advocatesAPI } from '../../api/advocatesAPI';

const createInitialState = (initialData = null) => ({
  full_name: initialData?.full_name || '',
  email: initialData?.email || '',
  phone: initialData?.phone || '',
  specialization: initialData?.specialization || '',
  bar_number: initialData?.bar_number || '',
  status: initialData?.status || 'active',
  avatar_url: initialData?.avatar_url || ''
});

const AdvocateForm = ({ onSubmit, onCancel, initialData = null, isSubmitting = false }) => {
  const [formData, setFormData] = useState(() => createInitialState(initialData));
  const [errors, setErrors] = useState([]);
  const submitLabel = useMemo(() => (initialData ? 'Update Advocate' : 'Add Advocate'), [initialData]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const nextErrors = [];
    if (!formData.full_name.trim()) nextErrors.push('Full name is required.');
    if (!formData.specialization.trim()) nextErrors.push('Specialization is required.');
    if (formData.email && !/\S+@\S+\.\S+/.test(formData.email)) nextErrors.push('Enter a valid email address.');
    if (formData.avatar_url && !/^https?:\/\//i.test(formData.avatar_url)) nextErrors.push('Avatar URL must start with http:// or https://');
    return nextErrors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validateForm();
    setErrors(nextErrors);
    if (nextErrors.length) return;

    try {
      if (initialData?.id) {
        await advocatesAPI.update(initialData.id, formData);
      } else {
        await advocatesAPI.create(formData);
      }
      onSubmit?.(formData);
      if (!initialData) {
        setFormData(createInitialState());
      }
    } catch (error) {
      setErrors([error.message || 'Unable to save advocate.']);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="case-form">
      {errors.length ? (
        <div className="form-error">
          {errors.map((error) => (
            <div key={error}>{error}</div>
          ))}
        </div>
      ) : null}

      <div className="form-grid">
        <label className="form-group">
          <span>Full Name</span>
          <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required />
        </label>

        <label className="form-group">
          <span>Email</span>
          <input type="email" name="email" value={formData.email} onChange={handleChange} />
        </label>

        <label className="form-group">
          <span>Phone</span>
          <input type="tel" name="phone" value={formData.phone} onChange={handleChange} />
        </label>

        <label className="form-group">
          <span>Specialization</span>
          <select name="specialization" value={formData.specialization} onChange={handleChange} required>
            <option value="">Select specialization</option>
            {advocateSchema.properties.specialization.enum.map((spec) => (
              <option key={spec} value={spec}>{spec}</option>
            ))}
          </select>
        </label>

        <label className="form-group">
          <span>Bar Number</span>
          <input type="text" name="bar_number" value={formData.bar_number} onChange={handleChange} />
        </label>

        <label className="form-group">
          <span>Status</span>
          <select name="status" value={formData.status} onChange={handleChange}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on_leave">On Leave</option>
          </select>
        </label>

        <label className="form-group form-group-full">
          <span>Avatar URL</span>
          <input type="url" name="avatar_url" value={formData.avatar_url} onChange={handleChange} placeholder="https://example.com/profile.jpg" />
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

export default AdvocateForm;
