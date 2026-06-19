import { useState, useMemo, useCallback } from 'react';
import clsx from 'clsx';
import { CalendarDays, Save, Dumbbell, AlertCircle } from 'lucide-react';
import { usePlans } from '@/hooks/usePlans';
import { useExercises } from '@/hooks/useExercises';
import { useCreateSession } from '@/hooks/useSessions';
import type { SetLog, PlanDay, PlanExercise, Exercise } from '@/types/api';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { SetLogger } from '@/components/features/SetLogger';
import { RestTimer } from '@/components/features/RestTimer';

interface SetLogEntry {
  weight: number;
  reps: number;
  rpe?: number;
}

interface ExerciseSetsMap {
  [exerciseId: string]: SetLogEntry[];
}

function getTodayISO(): string {
  const d = new Date();
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const WorkoutLogger: React.FC = () => {
  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [sessionDate, setSessionDate] = useState(getTodayISO());
  const [exerciseSets, setExerciseSets] = useState<ExerciseSetsMap>({});
  const [saveError, setSaveError] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  const { data: plans, isLoading: plansLoading, isError: plansError } = usePlans();
  const { data: exercises, isLoading: exercisesLoading } = useExercises();
  const createSession = useCreateSession();

  const selectedPlan = useMemo(
    () => plans?.find((p) => p.id === selectedPlanId) ?? null,
    [plans, selectedPlanId],
  );

  const selectedDay: PlanDay | null = useMemo(
    () => selectedPlan?.days[selectedDayIndex] ?? null,
    [selectedPlan, selectedDayIndex],
  );

  const exerciseMap = useMemo(() => {
    const map = new Map<string, Exercise>();
    if (exercises) {
      for (const ex of exercises) {
        map.set(ex.id, ex);
      }
    }
    return map;
  }, [exercises]);

  const dayExercises: PlanExercise[] = selectedDay?.exercises ?? [];

  const initializeSetsForDay = useCallback(
    (day: PlanDay | null) => {
      if (!day) {
        setExerciseSets({});
        return;
      }
      const newMap: ExerciseSetsMap = {};
      for (const pe of day.exercises) {
        const sets: SetLogEntry[] = [];
        for (let i = 0; i < pe.sets; i++) {
          sets.push({
            weight: pe.targetWeight ?? 0,
            reps: pe.reps,
          });
        }
        newMap[pe.exerciseId] = sets;
      }
      setExerciseSets(newMap);
    },
    [],
  );

  const handlePlanChange = (planId: string) => {
    setSelectedPlanId(planId);
    setSelectedDayIndex(0);
    setSaveSuccess(false);
    setSaveError('');
    const plan = plans?.find((p) => p.id === planId);
    initializeSetsForDay(plan?.days[0] ?? null);
  };

  const handleDayChange = (dayIdx: number) => {
    setSelectedDayIndex(dayIdx);
    setSaveSuccess(false);
    setSaveError('');
    initializeSetsForDay(selectedPlan?.days[dayIdx] ?? null);
  };

  const handleSetsChange = useCallback(
    (exerciseId: string, sets: SetLogEntry[]) => {
      setExerciseSets((prev) => ({ ...prev, [exerciseId]: sets }));
    },
    [],
  );

  const totalVolume = useMemo(() => {
    let volume = 0;
    for (const sets of Object.values(exerciseSets)) {
      for (const set of sets) {
        volume += set.weight * set.reps;
      }
    }
    return volume;
  }, [exerciseSets]);

  const handleSave = async () => {
    setSaveError('');
    setSaveSuccess(false);

    const setLogs: SetLog[] = [];
    for (const [exerciseId, sets] of Object.entries(exerciseSets)) {
      for (const set of sets) {
        if (set.weight > 0 || set.reps > 0) {
          setLogs.push({
            exerciseId,
            weight: set.weight,
            reps: set.reps,
            rpe: set.rpe,
          });
        }
      }
    }

    if (setLogs.length === 0) {
      setSaveError('Please log at least one set before saving.');
      return;
    }

    const planDayRef =
      selectedPlan && selectedDay
        ? `${selectedPlan.id}:${selectedDayIndex}`
        : undefined;

    try {
      await createSession.mutateAsync({
        planDayRef,
        date: sessionDate,
        setLogs,
      });
      setSaveSuccess(true);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to save session';
      setSaveError(message);
    }
  };

  if (plansLoading || exercisesLoading) {
    return (
      <div className="flex justify-center py-16">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (plansError) {
    return (
      <EmptyState
        icon={<AlertCircle className="h-10 w-10" aria-hidden="true" />}
        title="Failed to load plans"
        description="Could not fetch your workout plans. Please try again later."
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-neutral-900">Log Workout</h1>

      <Card>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="plan-select"
              className="text-sm font-medium text-neutral-700"
            >
              Workout Plan
            </label>
            <select
              id="plan-select"
              value={selectedPlanId}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                handlePlanChange(e.target.value)
              }
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Select a plan…</option>
              {plans?.map((plan) => (
                <option key={plan.id} value={plan.id}>
                  {plan.name}
                </option>
              ))}
            </select>
          </div>

          {selectedPlan && selectedPlan.days.length > 0 && (
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="day-select"
                className="text-sm font-medium text-neutral-700"
              >
                Day
              </label>
              <select
                id="day-select"
                value={selectedDayIndex}
                onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                  handleDayChange(Number(e.target.value))
                }
                className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                {selectedPlan.days.map((day, idx) => (
                  <option key={idx} value={idx}>
                    {day.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="session-date"
              className="text-sm font-medium text-neutral-700"
            >
              <CalendarDays
                className="mr-1 inline-block h-4 w-4 text-neutral-400"
                aria-hidden="true"
              />
              Date
            </label>
            <input
              id="session-date"
              type="date"
              value={sessionDate}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setSessionDate(e.target.value)
              }
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
          </div>
        </div>
      </Card>

      {selectedDay && dayExercises.length > 0 ? (
        <div className="space-y-6">
          {dayExercises.map((pe, idx) => {
            const exercise = exerciseMap.get(pe.exerciseId);
            const name = exercise?.name ?? `Exercise ${pe.exerciseId}`;
            const sets = exerciseSets[pe.exerciseId] ?? [];

            return (
              <div key={pe.exerciseId}>
                <Card>
                  <SetLogger
                    exerciseName={name}
                    sets={sets}
                    onChange={(updated) => handleSetsChange(pe.exerciseId, updated)}
                  />
                </Card>
                {idx < dayExercises.length - 1 && (
                  <div className="mt-4 flex justify-center">
                    <RestTimer defaultSeconds={90} />
                  </div>
                )}
              </div>
            );
          })}

          <Card>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Dumbbell className="h-5 w-5 text-primary-600" aria-hidden="true" />
                <div>
                  <p className="text-sm font-medium text-neutral-500">Total Volume</p>
                  <p className="text-xl font-bold text-neutral-900">
                    {totalVolume.toLocaleString()} <span className="text-sm font-normal text-neutral-500">lbs</span>
                  </p>
                </div>
              </div>

              <Button
                variant="primary"
                size="lg"
                onClick={handleSave}
                loading={createSession.isPending}
                disabled={createSession.isPending}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Session
              </Button>
            </div>

            {saveError && (
              <p role="alert" className="mt-3 text-sm text-error-600">
                {saveError}
              </p>
            )}

            {saveSuccess && (
              <p role="status" className="mt-3 text-sm text-success-600">
                Workout session saved successfully!
              </p>
            )}
          </Card>
        </div>
      ) : selectedPlanId && selectedDay && dayExercises.length === 0 ? (
        <EmptyState
          icon={<Dumbbell className="h-10 w-10" aria-hidden="true" />}
          title="No exercises for this day"
          description="This plan day has no exercises configured. Edit your plan to add exercises."
        />
      ) : !selectedPlanId ? (
        <Card>
          <EmptyState
            icon={<Dumbbell className="h-10 w-10" aria-hidden="true" />}
            title="Select a plan to start"
            description="Choose a workout plan and day above to begin logging your session."
          />
        </Card>
      ) : null}
    </div>
  );
};

export default WorkoutLogger;
