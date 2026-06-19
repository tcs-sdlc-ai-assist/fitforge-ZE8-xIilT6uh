import type { AdherenceData } from '@/types/api';

interface AdherenceChartProps {
  adherenceData: AdherenceData;
  loading?: boolean;
}

function getColor(pct: number): string {
  if (pct >= 70) return '#16a34a';
  if (pct >= 50) return '#ca8a04';
  return '#dc2626';
}

function getLabel(pct: number): string {
  if (pct >= 70) return 'text-green-600';
  if (pct >= 50) return 'text-yellow-600';
  return 'text-red-600';
}

export const AdherenceChart: React.FC<AdherenceChartProps> = ({
  adherenceData,
  loading = false,
}) => {
  if (loading) {
    return (
      <div className="flex items-center gap-6 p-4">
        <div className="h-24 w-24 animate-pulse rounded-full bg-neutral-200" />
        <div className="flex flex-col gap-2">
          <div className="h-4 w-32 animate-pulse rounded bg-neutral-200" />
          <div className="h-4 w-24 animate-pulse rounded bg-neutral-200" />
        </div>
      </div>
    );
  }

  const { adherencePct, completedSessions, plannedSessions } = adherenceData;
  const pct = Math.min(Math.max(adherencePct, 0), 100);
  const color = getColor(pct);
  const labelClass = getLabel(pct);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (pct / 100) * circumference;

  return (
    <div className="flex items-center gap-6 p-4">
      <div className="relative flex-shrink-0">
        <svg
          width="96"
          height="96"
          viewBox="0 0 96 96"
          aria-hidden="true"
          className="rotate-[-90deg]"
        >
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="8"
          />
          <circle
            cx="48"
            cy="48"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="transition-all duration-500"
          />
        </svg>
        <span
          className={`absolute inset-0 flex items-center justify-center text-lg font-bold ${labelClass}`}
        >
          {Math.round(pct)}%
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-neutral-700">
          Adherence Rate
        </p>
        <p className="text-xs text-neutral-500">
          {completedSessions} of {plannedSessions} sessions completed
        </p>
      </div>
    </div>
  );
};
