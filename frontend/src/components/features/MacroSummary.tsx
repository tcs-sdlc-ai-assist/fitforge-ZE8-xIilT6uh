import clsx from 'clsx';
import { Card } from '@/components/ui/Card';
import { Flame, Beef, Wheat, Droplets } from 'lucide-react';

interface MacroValues {
  protein: number;
  carbs: number;
  fat: number;
  kcal: number;
}

interface MacroSummaryProps {
  macros: MacroValues;
  targets?: MacroValues;
}

interface BarConfig {
  label: string;
  current: number;
  target: number;
  unit: string;
  icon: React.ReactNode;
}

const getBarColor = (pct: number): string => {
  if (pct > 100) return 'bg-error-500';
  if (pct >= 80) return 'bg-warning-500';
  return 'bg-success-500';
};

const getTextColor = (pct: number): string => {
  if (pct > 100) return 'text-error-600';
  if (pct >= 80) return 'text-warning-600';
  return 'text-success-600';
};

const defaultTargets: MacroValues = {
  kcal: 2000,
  protein: 150,
  carbs: 250,
  fat: 65,
};

export const MacroSummary: React.FC<MacroSummaryProps> = ({
  macros,
  targets,
}) => {
  const t = targets ?? defaultTargets;

  const bars: BarConfig[] = [
    {
      label: 'Calories',
      current: macros.kcal,
      target: t.kcal,
      unit: 'kcal',
      icon: <Flame className="h-5 w-5" aria-hidden="true" />,
    },
    {
      label: 'Protein',
      current: macros.protein,
      target: t.protein,
      unit: 'g',
      icon: <Beef className="h-5 w-5" aria-hidden="true" />,
    },
    {
      label: 'Carbs',
      current: macros.carbs,
      target: t.carbs,
      unit: 'g',
      icon: <Wheat className="h-5 w-5" aria-hidden="true" />,
    },
    {
      label: 'Fat',
      current: macros.fat,
      target: t.fat,
      unit: 'g',
      icon: <Droplets className="h-5 w-5" aria-hidden="true" />,
    },
  ];

  return (
    <Card>
      <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-neutral-500">
        Daily Macros
      </h3>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {bars.map((bar) => {
          const pct = bar.target > 0 ? Math.round((bar.current / bar.target) * 100) : 0;
          const clampedPct = Math.min(pct, 100);

          return (
            <div key={bar.label} className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className={clsx('shrink-0', getTextColor(pct))}>
                  {bar.icon}
                </span>
                <span className="text-sm font-medium text-neutral-700">
                  {bar.label}
                </span>
              </div>

              <div
                className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200"
                role="progressbar"
                aria-valuenow={bar.current}
                aria-valuemin={0}
                aria-valuemax={bar.target}
                aria-label={`${bar.label}: ${bar.current} of ${bar.target} ${bar.unit}`}
              >
                <div
                  className={clsx(
                    'h-full rounded-full transition-all duration-300',
                    getBarColor(pct),
                  )}
                  style={{ width: `${clampedPct}%` }}
                />
              </div>

              <div className="flex items-baseline justify-between">
                <span className="text-sm font-semibold text-neutral-900">
                  {bar.current}
                  <span className="ml-0.5 text-xs font-normal text-neutral-500">
                    / {bar.target} {bar.unit}
                  </span>
                </span>
                <span
                  className={clsx(
                    'text-xs font-semibold',
                    getTextColor(pct),
                  )}
                >
                  {pct}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
};
