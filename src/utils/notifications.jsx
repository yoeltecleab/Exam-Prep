import { toast } from 'react-hot-toast';

/**
 * Beautiful toast notifications using react-hot-toast
 */

export const showSuccess = (message) => {
  toast.success(message, {
    duration: 3000,
    position: 'top-center',
    style: {
      background: '#10b981',
      color: '#fff',
      padding: '16px',
      borderRadius: '12px',
      fontWeight: '600',
    },
    icon: '✅',
  });
};

export const showError = (message) => {
  toast.error(message, {
    duration: 4000,
    position: 'top-center',
    style: {
      background: '#ef4444',
      color: '#fff',
      padding: '16px',
      borderRadius: '12px',
      fontWeight: '600',
    },
    icon: '❌',
  });
};

export const showInfo = (message) => {
  toast(message, {
    duration: 3000,
    position: 'top-center',
    style: {
      background: '#3b82f6',
      color: '#fff',
      padding: '16px',
      borderRadius: '12px',
      fontWeight: '600',
    },
    icon: 'ℹ️',
  });
};

export const showWarning = (message) => {
  toast(message, {
    duration: 3500,
    position: 'top-center',
    style: {
      background: '#f59e0b',
      color: '#fff',
      padding: '16px',
      borderRadius: '12px',
      fontWeight: '600',
    },
    icon: '⚠️',
  });
};

export const showConfirm = (message, onConfirm, onCancel) => {
  toast((t) => (
    <div style={{ minWidth: '300px' }}>
      <div style={{ marginBottom: '16px', fontSize: '15px', lineHeight: '1.5' }}>
        {message}
      </div>
      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
        <button
          onClick={() => {
            toast.dismiss(t.id);
            if (onCancel) onCancel();
          }}
          style={{
            padding: '8px 16px',
            background: '#e2e8f0',
            color: '#475569',
            fontWeight: '600',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.target.style.background = '#cbd5e1'}
          onMouseOut={(e) => e.target.style.background = '#e2e8f0'}
        >
          Cancel
        </button>
        <button
          onClick={() => {
            toast.dismiss(t.id);
            if (onConfirm) onConfirm();
          }}
          style={{
            padding: '8px 16px',
            background: '#ef4444',
            color: 'white',
            fontWeight: '600',
            borderRadius: '8px',
            border: 'none',
            cursor: 'pointer',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.target.style.background = '#dc2626'}
          onMouseOut={(e) => e.target.style.background = '#ef4444'}
        >
          Confirm
        </button>
      </div>
    </div>
  ), {
    duration: Infinity,
    position: 'top-center',
    style: {
      background: '#fff',
      color: '#1e293b',
      padding: '20px',
      borderRadius: '16px',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      maxWidth: '500px',
      fontWeight: '600',
    },
    icon: '⚠️',
  });
};

export const showPromise = (promise, messages) => {
  toast.promise(
    promise,
    {
      loading: messages.loading || 'Loading...',
      success: messages.success || 'Success!',
      error: messages.error || 'Error occurred',
    },
    {
      style: {
        borderRadius: '12px',
        padding: '16px',
        fontWeight: '600',
      },
    }
  );
};

