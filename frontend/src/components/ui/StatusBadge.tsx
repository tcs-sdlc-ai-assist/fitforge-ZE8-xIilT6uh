import clsx from 'clsx';

interface StatusBadgeProps {
  status: string;
}

const variantMap: Record<string, string> = {
  success: 'bg-success-100 text-green-800',
  warning: 'bg-warning-100 text-yellow-800',
  error: 'bg-error-100 text-red-800',
  info: 'bg-info-100 text-blue-800',
  neutral: 'bg-neutral-100 text-neutral-700',
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const variant = variantMap[status] ?? variantMap.neutral;

  return (
    <span
      role="status"
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        variant,
      )}
    >
      {status}
    </span>
  );
};
