import { useState, useMemo } from 'react';
import { Target, Edit3 } from 'lucide-react';
import { useGoal, useCreateGoal, useUpdateGoal } from '@/hooks/useGoals';
import { useBodyMetrics } from '@/hooks/useBodyMetrics';
import type { CreateGoalData } from '@/api/goals';
import { GoalForm } from '@/components/features/GoalForm';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';

function ProgressBar({
  label,
  current,
  target,
  unit,
}: {
  label: string;
  current: number;
  target: number;
  unit: string;
}) {
  const pct = target > 0 ? Math.min((current / target) * 100, 100) : 0;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-neutral-700">{label}</span>
        <span className="text-neutral-500">
          {current} / {target} {unit}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className="h-full rounded-full bg-primary-600 transition-all duration-500"
          style={{ width: `${pct}%` }}
          role="progressbar"
          aria-valuenow={current}
          aria-valuemin={0}
          aria-valuemax={target}
          aria-label={`${label} progress`}
        />
      </div>
    </div>
  );
}

export default function Goals() {
  // Using a placeholder userId — in a real app this comes from auth context
  const userId = 'me';
  const { data: goal, isLoading, error } = useGoal(userId);
  const { data: metrics } = useBodyMetrics();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const { addToast } = useToast();

  const [showForm, setShowForm] = useState(false);

  const latestWeight = useMemo(() => {
    if (!metrics || metrics.length === 0) return null;
    const sorted = [...metrics].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime(),
    );
    return sorted[0].weight ?? null;
  }, [metrics]);

  const handleSubmit = (data: CreateGoalData) => {
    if (goal) {
      updateGoal.mutate(
        { id: goal.id, data },
        {
          onSuccess: () => {
            addToast('Goal updated successfully', 'success');
            setShowForm(false);
          },
          onError: (err) => {
            addToast(err.message || 'Failed to update goal', 'error');
          },
        },
      );
    } else {
      createGoal.mutate(data, {
        onSuccess: () => {
          addToast('Goal created successfully', 'success');
          setShowForm(false);
        },
        onError: (err) => {
          addToast(err.message || 'Failed to create goal', 'error');
        },
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error && !(error instanceof Error && error.message.includes('404'))) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Alert variant="error" title="Error loading goals">
          {error instanceof Error ? error.message : 'An unexpected error occurred.'}
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Target className="h-7 w-7 text-primary-600" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-neutral-900">Goals</h1>
        </div>
        <Button
          variant={goal ? 'secondary' : 'primary'}
          onClick={() => setShowForm(true)}
        >
          {goal ? (
            <>
              <Edit3 className="h-4 w-4" aria-hidden="true" />
              Edit Goal
            </>
          ) : (
            'Set Goal'
          )}
        </Button>
      </div>

      {!goal ? (
        <EmptyState
          icon={<Target className="h-10 w-10" aria-hidden="true" />}
          title="No goal set"
          description="Set your fitness goals to start tracking your progress."
          action={
            <Button onClick={() => setShowForm(true)}>Set Your Goal</Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {/* Current Goal Card */}
          <Card>
            <h2 className="mb-4 text-lg font-semibold text-neutral-900">
              Current Goal
            </h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg bg-neutral-50 p-4 text-center">
                <p className="text-sm font-medium text-neutral-500">
                  Target Weight
                </p>
                <p className="mt-1 text-2xl font-bold text-neutral-900">
                  {goal.targetWeight != null ? `${goal.targetWeight} lbs` : '—'}
                </p>
              </div>
              <div className="rounded-lg bg-neutral-50 p-4 text-center">
                <p className="text-sm font-medium text-neutral-500">
                  Calorie Target
                </p>
                <p className="mt-1 text-2xl font-bold text-neutral-900">
                  {goal.calorieTarget != null
                    ? `${goal.calorieTarget} kcal`
                    : '—'}
                </p>
              </div>
              <div className="rounded-lg bg-neutral-50 p-4 text-center">
                <p className="text-sm font-medium text-neutral-500">
                  Macro Targets
                </p>
                {goal.macroTargets ? (
                  <div className="mt-1 space-y-0.5 text-sm font-semibold text-neutral-900">
                    <p>P: {goal.macroTargets.protein}g</p>
                    <p>C: {goal.macroTargets.carbs}g</p>
                    <p>F: {goal.macroTargets.fat}g</p>
                  </div>
                ) : (
                  <p className="mt-1 text-2xl font-bold text-neutral-900">—</p>
                )}
              </div>
            </div>
          </Card>

          {/* Progress Indicators */}
          <Card>
            <h2 className="mb-4 text-lg font-semibold text-neutral-900">
              Progress
            </h2>
            <div className="space-y-4">
              {goal.targetWeight != null && (
                <ProgressBar
                  label="Weight"
                  current={latestWeight ?? 0}
                  target={goal.targetWeight}
                  unit="lbs"
                />
              )}
              {goal.macroTargets && (
                <>
                  <ProgressBar
                    label="Protein"
                    current={0}
                    target={goal.macroTargets.protein}
                    unit="g"
                  />
                  <ProgressBar
                    label="Carbs"
                    current={0}
                    target={goal.macroTargets.carbs}
                    unit="g"
                  />
                  <ProgressBar
                    label="Fat"
                    current={0}
                    target={goal.macroTargets.fat}
                    unit="g"
                  />
                </>
              )}
              {goal.targetWeight == null && !goal.macroTargets && (
                <p className="text-sm text-neutral-500">
                  Set specific targets to see your progress here.
                </p>
              )}
            </div>
          </Card>
        </div>
      )}

      {/* Goal Form Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title={goal ? 'Edit Goal' : 'Set Goal'}
        size="lg"
      >
        <GoalForm
          initialGoal={goal ?? undefined}
          onSubmit={handleSubmit}
        />
      </Modal>
    </div>
  );
}
