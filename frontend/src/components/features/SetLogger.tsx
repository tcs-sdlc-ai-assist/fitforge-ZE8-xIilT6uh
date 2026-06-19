import { useCallback } from 'react';
import clsx from 'clsx';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import type { SetLog } from '@/types/api';

interface SetLogEntry {
  weight: number;
  reps: number;
  rpe?: number;
}

interface SetLoggerProps {
  exerciseName: string;
  sets: SetLogEntry[];
  onChange: (sets: SetLogEntry[]) => void;
}

export const SetLogger: React.FC<SetLoggerProps> = ({
  exerciseName,
  sets,
  onChange,
}) => {
  const handleAddSet = useCallback(() => {
    const lastSet = sets[sets.length - 1];
    const newSet: SetLogEntry = lastSet
      ? { weight: lastSet.weight, reps: lastSet.reps, rpe: lastSet.rpe }
      : { weight: 0, reps: 0 };
    onChange([...sets, newSet]);
  }, [sets, onChange]);

  const handleRemoveSet = useCallback(
    (index: number) => {
      onChange(sets.filter((_, i) => i !== index));
    },
    [sets, onChange],
  );

  const handleChange = useCallback(
    (index: number, field: keyof SetLogEntry, value: string) => {
      const parsed = value === '' ? 0 : Number(value);
      if (Number.isNaN(parsed)) return;

      const updated = sets.map((set, i) => {
        if (i !== index) return set;
        if (field === 'rpe') {
          const clamped = Math.min(10, Math.max(0, parsed));
          return { ...set, rpe: parsed === 0 && value === '' ? undefined : clamped };
        }
        return { ...set, [field]: Math.max(0, parsed) };
      });
      onChange(updated);
    },
    [sets, onChange],
  );

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-neutral-800">{exerciseName}</h4>

      <div className="overflow-x-auto rounded-card border border-neutral-200">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              <th
                scope="col"
                className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
              >
                Set
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
              >
                Weight
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
              >
                Reps
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
              >
                RPE
              </th>
              <th scope="col" className="px-3 py-2">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 bg-white">
            {sets.map((set, index) => (
              <tr key={index} className="transition-colors hover:bg-neutral-50">
                <td className="whitespace-nowrap px-3 py-2 text-sm font-medium text-neutral-700">
                  {index + 1}
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    value={set.weight || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleChange(index, 'weight', e.target.value)
                    }
                    aria-label={`Set ${index + 1} weight for ${exerciseName}`}
                    className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={set.reps || ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleChange(index, 'reps', e.target.value)
                    }
                    aria-label={`Set ${index + 1} reps for ${exerciseName}`}
                    className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </td>
                <td className="px-3 py-2">
                  <input
                    type="number"
                    min="1"
                    max="10"
                    step="1"
                    value={set.rpe ?? ''}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                      handleChange(index, 'rpe', e.target.value)
                    }
                    placeholder="1-10"
                    aria-label={`Set ${index + 1} RPE for ${exerciseName}`}
                    className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </td>
                <td className="px-3 py-2 text-right">
                  <button
                    type="button"
                    onClick={() => handleRemoveSet(index)}
                    disabled={sets.length <= 1}
                    aria-label={`Remove set ${index + 1}`}
                    className={clsx(
                      'rounded-lg p-1 text-neutral-400 transition-colors hover:bg-error-50 hover:text-error-600 focus:outline-none focus:ring-2 focus:ring-error-500',
                      sets.length <= 1 && 'cursor-not-allowed opacity-40',
                    )}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button variant="ghost" size="sm" onClick={handleAddSet}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add Set
      </Button>
    </div>
  );
};
