import { useState, useMemo } from 'react';
import clsx from 'clsx';
import { Dumbbell, Plus, Filter } from 'lucide-react';
import { useExercises, useCreateExercise } from '@/hooks/useExercises';
import { MuscleGroup } from '@/types/enums';
import type { Exercise } from '@/types/api';
import type { Column } from '@/components/ui/DataTable';
import { DataTable } from '@/components/ui/DataTable';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { FormField } from '@/components/ui/FormField';
import { SearchBar } from '@/components/ui/SearchBar';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';

const muscleGroupOptions = Object.values(MuscleGroup);

function formatMuscleGroup(value: string): string {
  return value
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

const columns: Column<Exercise & Record<string, unknown>>[] = [
  {
    key: 'name',
    header: 'Name',
    sortable: true,
  },
  {
    key: 'muscleGroup',
    header: 'Muscle Group',
    sortable: true,
    render: (row) => (
      <span className="inline-flex items-center rounded-full bg-secondary-100 px-2.5 py-0.5 text-xs font-medium text-secondary-800">
        {formatMuscleGroup(String(row.muscleGroup))}
      </span>
    ),
  },
  {
    key: 'equipment',
    header: 'Equipment',
    sortable: true,
    render: (row) => (
      <span className="text-sm text-neutral-600">
        {row.equipment ? String(row.equipment) : '—'}
      </span>
    ),
  },
  {
    key: 'isCustom',
    header: 'Custom',
    render: (row) =>
      row.isCustom ? (
        <span className="inline-flex items-center rounded-full bg-primary-100 px-2.5 py-0.5 text-xs font-medium text-primary-700">
          Custom
        </span>
      ) : null,
  },
];

const ExerciseLibrary: React.FC = () => {
  const [search, setSearch] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [formName, setFormName] = useState('');
  const [formMuscleGroup, setFormMuscleGroup] = useState<string>(MuscleGroup.CHEST);
  const [formEquipment, setFormEquipment] = useState('');
  const [formError, setFormError] = useState('');

  const { data: exercises, isLoading, isError, refetch } = useExercises(
    muscleFilter || undefined,
  );
  const createExercise = useCreateExercise();

  const filteredExercises = useMemo(() => {
    if (!exercises) return [];
    if (!search.trim()) return exercises;
    const lower = search.toLowerCase();
    return exercises.filter((ex) => ex.name.toLowerCase().includes(lower));
  }, [exercises, search]);

  const tableData = filteredExercises as (Exercise & Record<string, unknown>)[];

  const handleOpenModal = () => {
    setFormName('');
    setFormMuscleGroup(MuscleGroup.CHEST);
    setFormEquipment('');
    setFormError('');
    setModalOpen(true);
  };

  const handleCreate = async () => {
    const trimmedName = formName.trim();
    if (!trimmedName) {
      setFormError('Exercise name is required');
      return;
    }
    setFormError('');
    try {
      await createExercise.mutateAsync({
        name: trimmedName,
        muscleGroup: formMuscleGroup,
        equipment: formEquipment.trim() || undefined,
      });
      setModalOpen(false);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to create exercise';
      setFormError(message);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">Exercise Library</h1>
        <Button variant="primary" onClick={handleOpenModal}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add Exercise
        </Button>
      </div>

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search exercises…"
            className="flex-1"
          />
          <div className="relative flex items-center gap-2">
            <Filter className="h-4 w-4 text-neutral-400" aria-hidden="true" />
            <select
              value={muscleFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setMuscleFilter(e.target.value)
              }
              aria-label="Filter by muscle group"
              className="rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">All Muscle Groups</option>
              {muscleGroupOptions.map((mg) => (
                <option key={mg} value={mg}>
                  {formatMuscleGroup(mg)}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <LoadingSpinner size="lg" />
          </div>
        ) : isError ? (
          <EmptyState
            icon={<Dumbbell className="h-10 w-10" aria-hidden="true" />}
            title="Failed to load exercises"
            description="Something went wrong while fetching exercises."
            action={
              <Button variant="primary" onClick={() => refetch()}>
                Retry
              </Button>
            }
          />
        ) : tableData.length === 0 && !search ? (
          <EmptyState
            icon={<Dumbbell className="h-10 w-10" aria-hidden="true" />}
            title="No exercises yet"
            description="Add your first exercise to get started."
            action={
              <Button variant="primary" onClick={handleOpenModal}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Exercise
              </Button>
            }
          />
        ) : (
          <DataTable<Exercise & Record<string, unknown>>
            data={tableData}
            columns={columns}
            emptyMessage="No exercises found"
          />
        )}
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Exercise">
        <div className="space-y-4">
          <FormField
            label="Exercise Name"
            name="exerciseName"
            required
            placeholder="e.g. Bench Press"
            value={formName}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormName(e.target.value)
            }
            error={formError && !formName.trim() ? formError : undefined}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="exercise-muscle-group"
              className="text-sm font-medium text-neutral-700"
            >
              Muscle Group
              <span className="ml-0.5 text-error-500">*</span>
            </label>
            <select
              id="exercise-muscle-group"
              value={formMuscleGroup}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
                setFormMuscleGroup(e.target.value)
              }
              aria-required="true"
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {muscleGroupOptions.map((mg) => (
                <option key={mg} value={mg}>
                  {formatMuscleGroup(mg)}
                </option>
              ))}
            </select>
          </div>

          <FormField
            label="Equipment"
            name="equipment"
            placeholder="e.g. Barbell, Dumbbell"
            value={formEquipment}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFormEquipment(e.target.value)
            }
          />

          {formError && formName.trim() && (
            <p role="alert" className="text-sm text-error-600">
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleCreate}
              loading={createExercise.isPending}
              disabled={createExercise.isPending}
            >
              Create Exercise
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default ExerciseLibrary;
