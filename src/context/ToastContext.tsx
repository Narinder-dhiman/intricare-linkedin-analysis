import { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import { MdCheckCircle, MdError, MdInfo, MdWarning, MdClose } from 'react-icons/md';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    // Auto remove after 3 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className="toast-container">
        {toasts.map((toast) => {
          let Icon = MdCheckCircle;
          let iconColor = '#10B981'; // success green
          if (toast.type === 'error') {
            Icon = MdError;
            iconColor = '#EF4444';
          } else if (toast.type === 'warning') {
            Icon = MdWarning;
            iconColor = '#F59E0B';
          } else if (toast.type === 'info') {
            Icon = MdInfo;
            iconColor = '#3B82F6';
          }

          return (
            <div key={toast.id} className={`toast-item toast-item--${toast.type}`}>
              <div className="toast-content">
                <Icon size={20} style={{ color: iconColor, flexShrink: 0 }} />
                <span className="toast-message">{toast.message}</span>
              </div>
              <button className="toast-close-btn" onClick={() => removeToast(toast.id)}>
                <MdClose size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
}
