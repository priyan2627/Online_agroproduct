import React from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

export const NotificationToast = ({ toast, onClose }) => {
  if (!toast || !toast.message) return null;

  const getIcon = () => {
    switch (toast.type) {
      case 'error': return <AlertCircle size={20} color="#e53935" />;
      case 'info': return <Info size={20} color="#0284c7" />;
      case 'success':
      default: return <CheckCircle size={20} color="#2e7d32" />;
    }
  };

  return (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        background: 'white',
        borderRadius: '12px',
        padding: '0.85rem 1.2rem',
        boxShadow: '0 10px 30px rgba(0,0,0,0.15)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        zIndex: 3000,
        maxWidth: '400px',
        animation: 'toastIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
    >
      {getIcon()}
      <span style={{ fontSize: '0.9rem', fontWeight: 600, color: '#1e293b', flex: 1 }}>
        {toast.message}
      </span>
      <button
        type="button"
        onClick={onClose}
        style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer' }}
      >
        <X size={16} />
      </button>
    </div>
  );
};
