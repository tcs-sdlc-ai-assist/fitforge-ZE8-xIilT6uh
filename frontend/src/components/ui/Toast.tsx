import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import clsx from 'clsx';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

type ToastVariant = 'success' | 'error' | 'warning' | 'info';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  duration: number;
}

interface ToastContextValue {
  addToast: (message: string, variant: ToastVariant, duration?: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export const useToast = (): ToastContextValue => {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
};

let toastCounter = 0;

const variantMap: Record<ToastVariant, { container: string; icon: React.ReactNode }> = {
  success: {
    container: 'bg-success-50 border-success-500 text-green-800',
    icon: <CheckCircle className="h-5 w-5 text-success-600" aria-hidden="true" />,
  },
  error: {
    container: 'bg-error-50 border-error-500 text-red-800',
    icon: <AlertCircle className="h-5 w-5 text-error-600" aria-hidden="true" />,
  },
  warning: {
    container: 'bg-warning-50 border-warning-500 text-yellow-800',
    icon: <AlertTriangle className="h-5 w-5 text-warning-600" aria-hidden="true" />,
  },
  info: {
    container: 'bg-info-50 border-info-500 text-blue-800',
    icon: <Info className="h-5 w-5 text-info-600" aria-hidden="true" />,
  },
};

interface ToastItemComponentProps {
  toast: ToastItem;
  onRemove: (id: string) => void;
}

const ToastItemComponent: React.FC<ToastItemComponentProps> = ({ toast, onRemove }) => {
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    timerRef.current = setTimeout(() => {
      onRemove(toast.id);
    }, toast.duration);

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [toast.id, toast.duration, onRemove]);

  const { container, icon } = variantMap[toast.variant];

  return (
    <div
      className={clsx(
        'flex items-center gap-3 rounded-lg border-l-4 p-4 shadow-card transition-all duration-300',
        container,
      )}
    >
      <div className="flex-shrink-0">{icon}</div>
      <p className="flex-1 text-sm font-medium">{toast.message}</p>
      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        className="flex-shrink-0 rounded-lg p-1 transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-current"
        aria-label="Dismiss notification"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
};

interface ToastProviderProps {
  children: React.ReactNode;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (message: string, variant: ToastVariant, duration = 5000) => {
      toastCounter += 1;
      const id = `toast-${toastCounter}-${Date.now()}`;
      setToasts((prev) => [...prev, { id, message, variant, duration }]);
    },
    [],
  );

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2"
      >
        {toasts.map((toast) => (
          <div key={toast.id} className="pointer-events-auto">
            <ToastItemComponent toast={toast} onRemove={removeToast} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};
