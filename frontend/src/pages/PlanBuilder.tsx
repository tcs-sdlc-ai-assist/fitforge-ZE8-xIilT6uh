import { useState, useCallback } from 'react';
import { ClipboardList, Plus, Save } from 'lucide-react';
import { usePlans, useCreatePlan, useUpdatePlan } from '@/hooks/usePlans';
import { useExercises } from '@/hooks/useExercises';
import type { PlanDay } from '@/types/api';
import { PlanDayEditor } from '@/components/features/PlanDayEditor';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';

export default function PlanBuilder() {
  const { data: existingPlans, isLoading: plansLoading, error: plansError } = usePlans();
  const { data: exercises, isLoading: exercisesLoading, error: exercisesError } = useExercises();
  const createPlan = useCreatePlan();
  const updatePlan = useUpdatePlan();
  const { addToast } = useToast();

  const [planName, setPlanName] = useState('');
  const [days, setDays] = useState<PlanDay[]>([]);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [nameError, setNameError] = useState('');

  const handleAddDay = useCallback(() => {
    setDays((prev) => [
      ...prev,
      { name: `Day ${prev.length + 1}`, exercises: [] },
    ]);
  }, []);

  const handleRemoveDay = useCallback((index: number) => {
    setDays((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleDayChange = useCallback((index: number, updated: PlanDay) => {
    setDays((prev) => prev.map((d, i) => (i === index ? updated : d)));
  }, []);

  const handleLoadPlan = useCallback(
    (planId: string) => {
      const plan = existingPlans?.find((p) => p.id === planId);
      if (!plan) return;
      setPlanName(plan.name);
      setDays(plan.days);
      setEditingPlanId(plan.id);
    },
    [existingPlans],
  );

  const handleSave = useCallback(() => {
    setNameError('');

    if (!planName.trim()) {
      setNameError('Plan name is required.');
      return;
    }

    const payload = {
      name: planName.trim(),
      days,
    };

    if (editingPlanId) {
      updatePlan.mutate(
        { id: editingPlanId, data: payload },
        {
          onSuccess: () => {
            addToast('Plan updated successfully', 'success');
          },
          onError: (err) => {
            addToast(err.message || 'Failed to update plan', 'error');
          },
        },
      );
    } else {
      createPlan.mutate(payload, {
        onSuccess: (newPlan) => {
          addToast('Plan created successfully', 'success');
          setEditingPlanId(newPlan.id);
        },
        onError: (err) => {
          addToast(err.message || 'Failed to create plan', 'error');
        },
      });
    }
  }, [planName, days, editingPlanId, createPlan, updatePlan, addToast]);

  const handleNewPlan = useCallback(() => {
    setPlanName('');
    setDays([]);
    setEditingPlanId(null);
    setNameError('');
  }, []);

  const isLoading = plansLoading || exercisesLoading;
  const isSaving = createPlan.isPending || updatePlan.isPending;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (plansError || exercisesError) {
    const errMsg =
      plansError instanceof Error
        ? plansError.message
        : exercisesError instanceof Error
          ? exercisesError.message
          : 'An unexpected error occurred.';

    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <Alert variant="error" title="Error loading data">
          {errMsg}
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ClipboardList className="h-7 w-7 text-primary-600" aria-hidden="true" />
          <h1 className="text-2xl font-bold text-neutral-900">Plan Builder</h1>
        </div>
        <Button variant="ghost" onClick={handleNewPlan}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Plan
        </Button>
      </div>

      {/* Existing plans selector */}
      {existingPlans && existingPlans.length > 0 && (
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-neutral-700">
            Load Existing Plan
          </h2>
          <div className="flex flex-wrap gap-2">
            {existingPlans.map((plan) => (
              <button
                key={plan.id}
                type="button"
                onClick={() => handleLoadPlan(plan.id)}
                className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                  editingPlanId === plan.id
                    ? 'border-primary-600 bg-primary-50 text-primary-700'
                    : 'border-neutral-300 text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                {plan.name}
              </button>
            ))}
          </div>
        </Card>
      )}

      {/* Plan name */}
      <Card>
        <FormField
          label="Plan Name"
          name="planName"
          placeholder="e.g. Push/Pull/Legs"
          value={planName}
          onChange={(e) => {
            setPlanName(e.target.value);
            setNameError('');
          }}
          error={nameError}
          required
        />
      </Card>

      {/* Days */}
      <div className="space-y-4">
        {days.length === 0 && (
          <Card>
            <div className="py-6 text-center">
              <p className="text-sm text-neutral-500">
                No days added yet. Click &quot;Add Day&quot; to start building your plan.
              </p>
            </div>
          </Card>
        )}

        {days.map((day, index) => (
          <PlanDayEditor
            key={index}
            day={day}
            exercises={exercises ?? []}
            onChange={(updated) => handleDayChange(index, updated)}
            onRemove={() => handleRemoveDay(index)}
          />
        ))}
      </div>

      {/* Action buttons */}
      <div className="flex items-center gap-3">
        <Button variant="secondary" onClick={handleAddDay}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Day
        </Button>
        <Button
          onClick={handleSave}
          loading={isSaving}
          disabled={isSaving}
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          {editingPlanId ? 'Update Plan' : 'Save Plan'}
        </Button>
      </div>
    </div>
  );
}
