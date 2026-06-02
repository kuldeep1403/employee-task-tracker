import React from 'react';

const config = {
  pending: { label: 'Pending', className: 'badge-pending' },
  in_progress: { label: 'In Progress', className: 'badge-progress' },
  completed: { label: 'Completed', className: 'badge-complete' },
};

const StatusBadge = ({ status }) => {
  const { label, className } = config[status] || { label: status, className: '' };
  return <span className={`badge ${className}`}>{label}</span>;
};

export default StatusBadge;
