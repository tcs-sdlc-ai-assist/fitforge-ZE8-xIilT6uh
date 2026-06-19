import { useCallback } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { FormField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { PlanDay, PlanExercise, Exercise } from '@/types/api';

interface PlanDayEditorProps {
  day: PlanDay;
  exercises: Exercise[];
  onChange: (updated: PlanDay) => void;
  onRemove: () => void;
}

export const PlanDayEditor: React.FC<PlanDayEditorProps> = ({
  day,
  exercises,
  onChange,
  onRemove,
}) => {
  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange({ ...day, name: e.target.value });
    },
    [day, onChange],
  );

  const handleExerciseChange = useCallback(
    (index: number, field: keyof PlanExercise, value: string) => {
      const updated = [...day.exercises];
      const numVal = Number(value) || 0;

      if (field === 'exerciseId') {
        updated[index] = { ...updated[index], exerciseId: value };
      } else if (field === 'sets') {
        updated[index] = { ...updated[index], sets: numVal };
      } else if (field === 'reps') {
        updated[index] = { ...updated[index], reps: numVal };
      } else if (field === 'targetWeight') {
        updated[index] = { ...updated[index], targetWeight: numVal || undefined };
      }

      onChange({ ...day, exercises: updated });
    },
    [day, onChange],
  );

  const handleAddExercise = useCallback(() => {
    const firstExercise = exercises[0];
    const newExercise: PlanExercise = {
      exerciseId: firstExercise?.id ?? '',
      sets: 3,
      reps: 10,
    };
    onChange({ ...day, exercises: [...day.exercises, newExercise] });
  }, [day, exercises, onChange]);

  const handleRemoveExercise = useCallback(
    (index: number) => {
      const updated = day.exercises.filter((_, i) => i !== index);
      onChange({ ...day, exercises: updated });
    },
    [day, onChange],
  );

  return (
    <Card className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1">
          <FormField
            label="Day Name"
            name="dayName"
            placeholder="e.g. Push Day"
            value={day.name}
            onChange={handleNameChange}
            required
          />
        </div>
        <Button variant="danger" size="sm" onClick={onRemove}>
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Remove Day
        </Button>
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-neutral-700">Exercises</h4>

        {day.exercises.length === 0 && (
          <p className="text-sm text-neutral-500">
            No exercises added yet. Click &quot;Add Exercise&quot; to get started.
          </p>
        )}

        {day.exercises.map((exercise, index) => (
          <div
            key={index}
            className="flex flex-wrap items-end gap-3 rounded-lg border border-neutral-200 bg-neutral-50 p-3"
          >
            <div className="min-w-[180px] flex-1">
              <label
                htmlFor={`exercise-picker-${index}`}
                className="mb-1.5 block text-sm font-medium text-neutral-700"
              >
                Exercise
              </label>
              <select
                id={`exercise-picker-${index}`}
                value={exercise.exerciseId}
                onChange={(e) =>
                  handleExerciseChange(index, 'exerciseId', e.target.value)
                }
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-0"
              >
                <option value="">Select exercise</option>
                {exercises.map((ex) => (
                  <option key={ex.id} value={ex.id}>
                    {ex.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="w-20">
              <FormField
                label="Sets"
                name={`sets-${index}`}
                type="number"
                value={exercise.sets.toString()}
                onChange={(e) =>
                  handleExerciseChange(index, 'sets', e.target.value)
                }
              />
            </div>

            <div className="w-20">
              <FormField
                label="Reps"
                name={`reps-${index}`}
                type="number"
                value={exercise.reps.toString()}
                onChange={(e) =>
                  handleExerciseChange(index, 'reps', e.target.value)
                }
              />
            </div>

            <div className="w-28">
              <FormField
                label="Weight (lbs)"
                name={`weight-${index}`}
                type="number"
                placeholder="Optional"
                value={exercise.targetWeight?.toString() ?? ''}
                onChange={(e) =>
                  handleExerciseChange(index, 'targetWeight', e.target.value)
                }
              />
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleRemoveExercise(index)}
            >
              <Trash2 className="h-4 w-4 text-error-600" aria-hidden="true" />
            </Button>
          </div>
        ))}
      </div>

      <Button variant="secondary" size="sm" onClick={handleAddExercise}>
        <Plus className="h-4 w-4" aria-hidden="true" />
        Add Exercise
      </Button>
    </Card>
  );
};
