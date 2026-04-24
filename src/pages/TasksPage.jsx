import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { tasksAPI } from '../api/tasksAPI';

const emptyTaskForm = {
  title: '',
  description: '',
  assigned_to: '',
  due_date: '',
  status: 'pending',
  priority: 'medium',
  case_id: ''
};

const TasksPage = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const [selectedTask, setSelectedTask] = useState(null);

  const loadTasks = async () => {
    try {
      const result = await tasksAPI.getAll();
      setTasks(result || []);
    } catch (error) {
      console.error('Unable to load tasks:', error);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter = filter === 'all' || task.status === filter;
    const matchesSearch = !searchTerm ||
      task.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.assigned_to?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      task.status?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status) => {
    const colors = {
      pending: '#ef4444',
      in_progress: '#f59e0b',
      completed: '#10b981'
    };
    return colors[status] || '#6b7280';
  };

  const getPriorityBadge = (priority) => {
    const badges = {
      high: 'H',
      medium: 'M',
      low: 'L'
    };
    return badges[priority] || '-';
  };

  const resetCreateForm = () => {
    setTaskForm(emptyTaskForm);
    setShowCreateModal(false);
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedTask(null);
    setTaskForm(emptyTaskForm);
  };

  const handleDelete = async (task) => {
    const confirmed = window.confirm(`Delete task "${task.title}"?`);
    if (!confirmed) return;

    try {
      await tasksAPI.delete(task.id);
      setErrorMessage('');
      await loadTasks();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to delete task.');
    }
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setIsSaving(true);

    try {
      await tasksAPI.create(taskForm);
      setErrorMessage('');
      resetCreateForm();
      await loadTasks();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to create task.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdateTask = async (event) => {
    event.preventDefault();
    if (!selectedTask?.id) return;
    setIsSaving(true);

    try {
      await tasksAPI.update(selectedTask.id, taskForm);
      setErrorMessage('');
      closeEditModal();
      await loadTasks();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to update task.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCompleteTask = async (task) => {
    try {
      await tasksAPI.update(task.id, { ...task, status: 'completed' });
      setErrorMessage('');
      await loadTasks();
    } catch (error) {
      setErrorMessage(error.message || 'Unable to complete task.');
    }
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setTaskForm({
      title: task.title || '',
      description: task.description || '',
      assigned_to: task.assigned_to || '',
      due_date: task.due_date || '',
      status: task.status || 'pending',
      priority: task.priority || 'medium',
      case_id: task.case_id || ''
    });
    setShowEditModal(true);
  };

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>Tasks Management</h1>
        <div className="header-actions" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <input
            type="text"
            placeholder="Search tasks..."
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
          <Button onClick={() => setShowCreateModal(true)}>Add New Task</Button>
        </div>
      </div>

      {errorMessage ? <p className="form-error">{errorMessage}</p> : null}

      <div className="tasks-filters">
        <button className={`filter-btn ${filter === 'all' ? 'active' : ''}`} onClick={() => setFilter('all')}>
          All Tasks ({tasks.length})
        </button>
        <button className={`filter-btn ${filter === 'pending' ? 'active' : ''}`} onClick={() => setFilter('pending')}>
          Pending
        </button>
        <button className={`filter-btn ${filter === 'in_progress' ? 'active' : ''}`} onClick={() => setFilter('in_progress')}>
          In Progress
        </button>
        <button className={`filter-btn ${filter === 'completed' ? 'active' : ''}`} onClick={() => setFilter('completed')}>
          Completed
        </button>
      </div>

      <div className="tasks-container">
        {filteredTasks.length === 0 ? (
          <Card>
            <p className="empty-state">
              {searchTerm ? `No tasks found matching "${searchTerm}"` : 'No tasks found'}
            </p>
          </Card>
        ) : (
          filteredTasks.map((task) => (
            <Card key={task.id} className="task-card">
              <div className="task-header">
                <div className="task-title-section">
                  <h3>{task.title}</h3>
                  <p className="task-description">{task.description}</p>
                </div>
                <div className="task-badges">
                  <span className="priority-badge" title={task.priority}>
                    {getPriorityBadge(task.priority)}
                  </span>
                </div>
              </div>
              <div className="task-footer">
                <div className="task-info">
                  <span className="due-date">Due {task.due_date || 'Not set'}</span>
                  <span className="task-status" style={{ borderColor: getStatusColor(task.status) }}>
                    {(task.status || 'pending').replace('_', ' ')}
                  </span>
                </div>
                <div className="task-actions">
                  <button type="button" className="btn-small" onClick={() => openEditModal(task)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn-small"
                    onClick={() => handleCompleteTask(task)}
                    disabled={task.status === 'completed'}
                  >
                    {task.status === 'completed' ? 'Completed' : 'Complete'}
                  </button>
                  <button type="button" className="btn-small btn-danger" onClick={() => handleDelete(task)}>
                    Delete
                  </button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={showCreateModal} onClose={resetCreateForm} title="Add New Task">
        <form className="case-form" onSubmit={handleCreateTask}>
          <div className="form-grid">
            <label className="form-group">
              <span>Title</span>
              <input type="text" value={taskForm.title} onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))} required />
            </label>

            <label className="form-group">
              <span>Assigned To</span>
              <input type="text" value={taskForm.assigned_to} onChange={(e) => setTaskForm((prev) => ({ ...prev, assigned_to: e.target.value }))} />
            </label>

            <label className="form-group form-group-full">
              <span>Description</span>
              <textarea rows="4" value={taskForm.description} onChange={(e) => setTaskForm((prev) => ({ ...prev, description: e.target.value }))} />
            </label>

            <label className="form-group">
              <span>Due Date</span>
              <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm((prev) => ({ ...prev, due_date: e.target.value }))} required />
            </label>

            <label className="form-group">
              <span>Status</span>
              <select value={taskForm.status} onChange={(e) => setTaskForm((prev) => ({ ...prev, status: e.target.value }))}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>

            <label className="form-group">
              <span>Priority</span>
              <select value={taskForm.priority} onChange={(e) => setTaskForm((prev) => ({ ...prev, priority: e.target.value }))}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>

            <label className="form-group">
              <span>Case ID</span>
              <input type="text" value={taskForm.case_id} onChange={(e) => setTaskForm((prev) => ({ ...prev, case_id: e.target.value }))} />
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={resetCreateForm}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Create Task'}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={showEditModal} onClose={closeEditModal} title="Edit Task">
        <form className="case-form" onSubmit={handleUpdateTask}>
          <div className="form-grid">
            <label className="form-group">
              <span>Title</span>
              <input type="text" value={taskForm.title} onChange={(e) => setTaskForm((prev) => ({ ...prev, title: e.target.value }))} required />
            </label>

            <label className="form-group">
              <span>Assigned To</span>
              <input type="text" value={taskForm.assigned_to} onChange={(e) => setTaskForm((prev) => ({ ...prev, assigned_to: e.target.value }))} />
            </label>

            <label className="form-group form-group-full">
              <span>Description</span>
              <textarea rows="4" value={taskForm.description} onChange={(e) => setTaskForm((prev) => ({ ...prev, description: e.target.value }))} />
            </label>

            <label className="form-group">
              <span>Due Date</span>
              <input type="date" value={taskForm.due_date} onChange={(e) => setTaskForm((prev) => ({ ...prev, due_date: e.target.value }))} required />
            </label>

            <label className="form-group">
              <span>Status</span>
              <select value={taskForm.status} onChange={(e) => setTaskForm((prev) => ({ ...prev, status: e.target.value }))}>
                <option value="pending">Pending</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </label>

            <label className="form-group">
              <span>Priority</span>
              <select value={taskForm.priority} onChange={(e) => setTaskForm((prev) => ({ ...prev, priority: e.target.value }))}>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </label>

            <label className="form-group">
              <span>Case ID</span>
              <input type="text" value={taskForm.case_id} onChange={(e) => setTaskForm((prev) => ({ ...prev, case_id: e.target.value }))} />
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="btn btn-secondary" onClick={closeEditModal}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default TasksPage;
