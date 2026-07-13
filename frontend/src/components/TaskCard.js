import React from 'react';

const TaskCard = ({ task, currentUser, onEdit, onDelete }) => {
  const isCreator = task.createdBy?._id === currentUser?.id || task.createdBy === currentUser?.id;
  const isAssignee = task.assignedTo?._id === currentUser?.id || task.assignedTo === currentUser?.id;
  
  // RBAC checks
  const canUpdate = currentUser?.role === 'admin' || currentUser?.role === 'manager' || isCreator || isAssignee;
  const canDelete = currentUser?.role === 'admin' || currentUser?.role === 'manager' || isCreator;

  const formatDate = (dateString) => {
    if (!dateString) return 'No due date';
    const date = new Date(dateString);
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className={`task-card priority-${task.priority}`}>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
          <span className={`badge badge-${task.status}`}>{task.status.replace('-', ' ')}</span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Priority: <strong style={{ color: `var(--text-primary)` }}>{task.priority}</strong>
          </span>
        </div>

        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem', fontWeight: 600 }}>{task.title}</h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginBottom: '1.25rem', minHeight: '40px' }}>
          {task.description || 'No description provided.'}
        </p>
      </div>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '0.75rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          <span>Assigned to:</span>
          <strong>{task.assignedTo?.username || 'Unassigned'}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          <span>Due:</span>
          <strong>{formatDate(task.dueDate)}</strong>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '0.5rem' }}>
          {canUpdate && (
            <button 
              onClick={() => onEdit(task)} 
              className="btn btn-secondary" 
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}>
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
              </svg>
              Edit
            </button>
          )}
          {canDelete && (
            <button 
              onClick={() => onDelete(task._id)} 
              className="btn btn-danger" 
              style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '2px' }}>
                <polyline points="3 6 5 6 21 6"/>
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
              </svg>
              Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
