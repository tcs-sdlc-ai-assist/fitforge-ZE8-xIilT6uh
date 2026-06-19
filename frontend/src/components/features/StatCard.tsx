import clsx from 'clsx';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
  trend?: { value: number; isPositive: boolean };
  loading?: boolean;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon,
  trend,
  loading = false,
}) => {
  if (loading) {
    return (
      <Card className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-24 animate-pulse rounded bg-neutral-200" />
          <div className="h-8 w-8 animate-pulse rounded-lg bg-neutral-200" />
        </div>
        <div className="h-8 w-20 animate-pulse rounded bg-neutral-200" />
        <div className="h-4 w-16 animate-pulse rounded bg-neutral-200" />
      </Card>
    );
  }

  return (
    <Card hoverable className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-neutral-500">{title}</p>
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-600">
          {icon}
        </div>
      </div>
      <p className="text-2xl font-bold text-neutral-900">{value}</p>
      {trend && (
        <div
          className={clsx(
            'inline-flex items-center gap-1 text-xs font-medium',
            trend.isPositive ? 'text-green-600' : 'text-red-600',
          )}
        >
          {trend.isPositive ? (
            <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <TrendingDown className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>
            {trend.isPositive ? '+' : ''}
            {trend.value}%
          </span>
        </div>
      )}
    </Card>
  );
};
