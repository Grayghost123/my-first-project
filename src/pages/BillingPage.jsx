import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { billingAPI } from '../api/billingAPI';

const emptyInvoiceForm = {
  case_id: '',
  description: '',
  amount: '',
  date: '',
  status: 'pending'
};

const BillingPage = () => {
  const [invoices, setInvoices] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [invoiceForm, setInvoiceForm] = useState(emptyInvoiceForm);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const loadInvoices = async () => {
    try {
      const result = await billingAPI.getAll();
      setInvoices(result || []);
    } catch (error) {
      console.error('Unable to load invoices:', error);
    }
  };

  useEffect(() => {
    loadInvoices();
  }, []);

  const filteredInvoices = invoices.filter((invoice) => {
    const matchesFilter = filter === 'all' || invoice.status === filter;
    const matchesSearch = !searchTerm ||
      invoice.id?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.case_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.amount?.toString().includes(searchTerm) ||
      invoice.date?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      invoice.status?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status) => {
    const colors = {
      paid: '#10b981',
      pending: '#f59e0b',
      overdue: '#ef4444'
    };
    return colors[status] || '#6b7280';
  };

  const formatKES = (value) => `KSh ${Number(value || 0).toLocaleString('en-KE')}`;

  const totalAmount = invoices.reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
  const totalPaid = invoices.filter((inv) => inv.status === 'paid').reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
  const totalPending = invoices.filter((inv) => inv.status === 'pending').reduce((sum, inv) => sum + Number(inv.amount || 0), 0);
  const totalOverdue = invoices.filter((inv) => inv.status === 'overdue').reduce((sum, inv) => sum + Number(inv.amount || 0), 0);

  const resetCreateModal = () => {
    setShowCreateModal(false);
    setInvoiceForm(emptyInvoiceForm);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedInvoice(null);
    setInvoiceForm(emptyInvoiceForm);
  };

  const handleDelete = async (invoice) => {
    const confirmed = window.confirm(`Delete invoice "${invoice.id}"?`);
    if (!confirmed) return;

    try {
      await billingAPI.delete(invoice.id);
      setErrorMessage('');
      await loadInvoices();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to delete invoice.');
    }
  };

  const handleCreateInvoice = async (event) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      await billingAPI.create({
        ...invoiceForm,
        amount: Number(invoiceForm.amount)
      });
      setErrorMessage('');
      resetCreateModal();
      await loadInvoices();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to create invoice.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateInvoice = async (event) => {
    event.preventDefault();
    if (!selectedInvoice?.id) return;
    setIsSaving(true);

    try {
      await billingAPI.update(selectedInvoice.id, {
        ...invoiceForm,
        amount: Number(invoiceForm.amount)
      });
      setErrorMessage('');
      closeEditModal();
      await loadInvoices();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to update invoice.');
    } finally {
      setIsSaving(false);
    }
  };

  const openEditModal = (invoice) => {
    setSelectedInvoice(invoice);
    setInvoiceForm({
      case_id: invoice.case_id || '',
      description: invoice.description || '',
      amount: invoice.amount ?? '',
      date: invoice.date || '',
      status: invoice.status || 'pending'
    });
    setShowEditModal(true);
  };

  const openViewModal = (invoice) => {
    setSelectedInvoice(invoice);
    setShowViewModal(true);
  };

  const handlePrintInvoice = (invoice) => {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      setErrorMessage('Unable to open print preview.');
      return;
    }

    printWindow.document.write(`
      <html>
        <head>
          <title>Invoice ${invoice.id}</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 32px; color: #111827; }
            h1 { margin-bottom: 8px; }
            .meta { margin-bottom: 24px; color: #4b5563; }
            .row { margin-bottom: 12px; }
            .label { font-weight: 700; display: inline-block; min-width: 120px; }
            .amount { font-size: 28px; font-weight: 700; margin: 24px 0; }
          </style>
        </head>
        <body>
          <h1>Invoice ${invoice.id}</h1>
          <div class="meta">Generated from Case Management System</div>
          <div class="row"><span class="label">Case ID:</span> ${invoice.case_id || 'N/A'}</div>
          <div class="row"><span class="label">Date:</span> ${invoice.date || 'N/A'}</div>
          <div class="row"><span class="label">Status:</span> ${invoice.status || 'pending'}</div>
          <div class="row"><span class="label">Description:</span> ${invoice.description || 'No description provided'}</div>
          <div class="amount">${formatKES(invoice.amount)}</div>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  };

  return (
    <div className="billing-page">
      <div className="page-header">
        <h1>Billing Management</h1>
        <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input
            type="text"
            placeholder="Search invoices..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
            style={{
              padding: '8px 12px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              fontSize: '14px',
              width: '250px',
              marginRight: '10px'
            }}
          />
          <Button onClick={() => setShowCreateModal(true)}>Create Invoice</Button>
        </div>
      </div>

      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <div className="billing-stats">
        <Card className="stat-card"><div className="stat-item"><h4>Total Amount</h4><p className="stat-value">{formatKES(totalAmount)}</p></div></Card>
        <Card className="stat-card"><div className="stat-item"><h4>Paid</h4><p className="stat-value" style={{ color: '#10b981' }}>{formatKES(totalPaid)}</p></div></Card>
        <Card className="stat-card"><div className="stat-item"><h4>Pending</h4><p className="stat-value" style={{ color: '#f59e0b' }}>{formatKES(totalPending)}</p></div></Card>
        <Card className="stat-card"><div className="stat-item"><h4>Overdue</h4><p className="stat-value" style={{ color: '#ef4444' }}>{formatKES(totalOverdue)}</p></div></Card>
      </div>

      <div className="billing-filters">
        <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>All Invoices ({invoices.length})</button>
        <button className={`filter-btn ${filter === 'paid' ? 'active' : ''}`} onClick={() => setFilter('paid')}>Paid</button>
        <button className={`filter-btn ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>Pending</button>
        <button className={`filter-btn ${filter === 'overdue' ? 'active' : ''}`} onClick={() => setFilter('overdue')}>Overdue</button>
      </div>

      <Card title="Invoice History">
        <table className="invoices-table">
          <thead>
            <tr>
              <th>Invoice ID</th>
              <th>Case ID</th>
              <th>Description</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.length === 0 ? (
              <tr><td colSpan="7" className="empty-state">{searchTerm ? `No invoices found matching "${searchTerm}"` : 'No invoices found'}</td></tr>
            ) : (
              filteredInvoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td><strong>{invoice.id}</strong></td>
                  <td>{invoice.case_id}</td>
                  <td>{invoice.description}</td>
                  <td>{formatKES(invoice.amount)}</td>
                  <td>{invoice.date}</td>
                  <td>
                    <span className="status-badge" style={{ color: getStatusColor(invoice.status), borderColor: getStatusColor(invoice.status) }}>
                      {invoice.status}
                    </span>
                  </td>
                  <td>
                    <button type="button" className="btn-small" onClick={() => openViewModal(invoice)}>View</button>
                    <button type="button" className="btn-small" onClick={() => openEditModal(invoice)}>Edit</button>
                    <button type="button" className="btn-small" onClick={() => handlePrintInvoice(invoice)}>Print</button>
                    <button type="button" className="btn-small btn-danger" onClick={() => handleDelete(invoice)}>Delete</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </Card>

      <Modal isOpen={showCreateModal} onClose={resetCreateModal} title="Create Invoice">
        <form className="case-form" onSubmit={handleCreateInvoice}>
          <div className="form-grid">
            <label className="form-group">
              <span>Case ID</span>
              <input type="text" value={invoiceForm.case_id} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, case_id: e.target.value }))} />
            </label>
            <label className="form-group">
              <span>Amount</span>
              <input type="number" min="0" step="0.01" value={invoiceForm.amount} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, amount: e.target.value }))} required />
            </label>
            <label className="form-group form-group-full">
              <span>Description</span>
              <textarea rows="4" value={invoiceForm.description} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, description: e.target.value }))} />
            </label>
            <label className="form-group">
              <span>Date</span>
              <input type="date" value={invoiceForm.date} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, date: e.target.value }))} required />
            </label>
            <label className="form-group">
              <span>Status</span>
              <select value={invoiceForm.status} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, status: e.target.value }))}>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={resetCreateModal}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Create Invoice'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showEditModal} onClose={closeEditModal} title="Edit Invoice">
        <form className="case-form" onSubmit={handleUpdateInvoice}>
          <div className="form-grid">
            <label className="form-group">
              <span>Case ID</span>
              <input type="text" value={invoiceForm.case_id} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, case_id: e.target.value }))} />
            </label>
            <label className="form-group">
              <span>Amount</span>
              <input type="number" min="0" step="0.01" value={invoiceForm.amount} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, amount: e.target.value }))} required />
            </label>
            <label className="form-group form-group-full">
              <span>Description</span>
              <textarea rows="4" value={invoiceForm.description} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, description: e.target.value }))} />
            </label>
            <label className="form-group">
              <span>Date</span>
              <input type="date" value={invoiceForm.date} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, date: e.target.value }))} required />
            </label>
            <label className="form-group">
              <span>Status</span>
              <select value={invoiceForm.status} onChange={(e) => setInvoiceForm((prev) => ({ ...prev, status: e.target.value }))}>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="overdue">Overdue</option>
              </select>
            </label>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={closeEditModal}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showViewModal} onClose={() => setShowViewModal(false)} title="Invoice Details">
        {selectedInvoice ? (
          <div className="case-details">
            <div className="details-grid">
              <div className="detail-item"><span className="label">Invoice ID</span><span className="value">{selectedInvoice.id}</span></div>
              <div className="detail-item"><span className="label">Case ID</span><span className="value">{selectedInvoice.case_id || 'N/A'}</span></div>
              <div className="detail-item"><span className="label">Date</span><span className="value">{selectedInvoice.date || 'N/A'}</span></div>
              <div className="detail-item"><span className="label">Status</span><span className="value">{selectedInvoice.status}</span></div>
              <div className="detail-item"><span className="label">Amount</span><span className="value">{formatKES(selectedInvoice.amount)}</span></div>
            </div>
            <div className="case-section">
              <h3>Description</h3>
              <p>{selectedInvoice.description || 'No description provided.'}</p>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
};

export default BillingPage;
