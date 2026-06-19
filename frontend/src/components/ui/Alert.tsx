import clsx from 'clsx';
import { X, CheckCircle, AlertTriangle, AlertCircle, Info } from 'lucide-react';

type AlertVariant = 'success' | 'warning' | 'error' | 'info';

interface AlertProps {
  variant: AlertVariant;
  title?: string;
  children: React.ReactNode;
  dismissible?: boolean;
  onDismiss?: () => void;
}

const variantMap: Record<AlertVariant, { container: string; icon: React.ReactNode }> = {
  success: {
    container: 'bg-success-50 text-green-800 border-success-500/20',
    icon: <CheckCircle className="h-5 w-5 text-success-600" aria-hidden="true" />,
  },
  warning: {
    container: 'bg-warning-50 text-yellow-800 border-warning-500/20',
    icon: <AlertTriangle className="h-5 w-5 text-warning-600" aria-hidden="true" />,
  },
  error: {
    container: 'bg-error-50 text-red-800 border-error-500/20',
    icon: <AlertCircle className="h-5 w-5 text-error-600" aria-hidden="true" />,
  },
  info: {
    container: 'bg-info-50 text-blue-800 border-info-500/20',
    icon: <Info className="h-5 w-5 text-info-600" aria-hidden="true" />,
  },
};

export const Alert: React.FC<AlertProps> = ({
  variant,
  title,
  children,
  dismissible = false,
  onDismiss,
}) => {
  const { container, icon } = variantMap[variant];

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={clsx('flex gap-3 rounded-lg border p-4', container)}
    >
      <div className="flex-shrink-0 pt-0.5">{icon}</div>
      <div className="flex-1">
        {title && <p className="font-medium">{title}</p>}
        <div className={clsx(title && 'mt-1', 'text-sm')}>{children}</div>
      </div>
      {dismissible && onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="flex-shrink-0 rounded-lg p-1 transition-colors hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-current"
          aria-label="Dismiss alert"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};
