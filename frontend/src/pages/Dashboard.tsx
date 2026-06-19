import { useState } from 'react';
import {
  Flame,
  Dumbbell,
  Scale,
  Utensils,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useStreak } from '@/hooks/useStreaks';
import {
  useStrengthTrend,
  useVolumeTrend,
  useWeightTrend,
  useMacroTrend,
} from '@/hooks/useProgress';
import { useExercises } from '@/hooks/useExercises';
import { Tabs } from '@/components/ui/Tabs';
import { StatCard } from '@/components/features/StatCard';
import { TrendChart } from '@/components/features/TrendChart';

type Range = 'week' | 'month' | 'year';

const rangeOptions: { value: Range; label: string }[] = [
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
  { value: 'year', label: 'Year' },
];

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [range, setRange] = useState<Range>('month');
  const [selectedExerciseId, setSelectedExerciseId] = useState('');

  const { data: streak, isLoading: streakLoading } = useStreak(user?.id ?? '');
  const { data: exercises, isLoading: exercisesLoading } = useExercises();
  const { data: strengthData, isLoading: strengthLoading } = useStrengthTrend(
    selectedExerciseId,
    range,
  );
  const { data: volumeData, isLoading: volumeLoading } = useVolumeTrend(range);
  const { data: weightData, isLoading: weightLoading } = useWeightTrend(range);
  const { data: macroData, isLoading: macroLoading } = useMacroTrend(range);

  const latestWeight =
    weightData?.points && weightData.points.length > 0
      ? `${weightData.points[weightData.points.length - 1].value} lbs`
      : '—';

  const weekVolume =
    volumeData?.points && volumeData.points.length > 0
      ? `${volumeData.points.reduce((sum, p) => sum + p.value, 0).toLocaleString()} lbs`
      : '—';

  const todayCalories =
    macroData?.kcal && macroData.kcal.length > 0
      ? `${macroData.kcal[macroData.kcal.length - 1].value} kcal`
      : '—';

  const handleExerciseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedExerciseId(e.target.value);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Welcome back, {user?.displayName ?? 'Athlete'}!
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Current Streak"
          value={streak?.currentStreak ?? 0}
          icon={<Flame className="h-5 w-5" aria-hidden="true" />}
          loading={streakLoading}
        />
        <StatCard
          title="This Week's Volume"
          value={weekVolume}
          icon={<Dumbbell className="h-5 w-5" aria-hidden="true" />}
          loading={volumeLoading}
        />
        <StatCard
          title="Latest Weight"
          value={latestWeight}
          icon={<Scale className="h-5 w-5" aria-hidden="true" />}
          loading={weightLoading}
        />
        <StatCard
          title="Today's Calories"
          value={todayCalories}
          icon={<Utensils className="h-5 w-5" aria-hidden="true" />}
          loading={macroLoading}
        />
      </div>

      <div className="flex items-center gap-2">
        {rangeOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() => setRange(opt.value)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 ${
              range === opt.value
                ? 'bg-primary-600 text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <Tabs
        defaultTab="strength"
        tabs={[
          {
            id: 'strength',
            label: 'Strength',
            content: (
              <div className="space-y-4">
                <div className="max-w-xs">
                  <label
                    htmlFor="exercise-select"
                    className="mb-1 block text-sm font-medium text-neutral-700"
                  >
                    Exercise
                  </label>
                  <select
                    id="exercise-select"
                    value={selectedExerciseId}
                    onChange={handleExerciseChange}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">
                      {exercisesLoading ? 'Loading…' : 'Select an exercise'}
                    </option>
                    {exercises?.map((ex) => (
                      <option key={ex.id} value={ex.id}>
                        {ex.name}
                      </option>
                    ))}
                  </select>
                </div>
                <TrendChart
                  data={strengthData?.points ?? []}
                  title="Strength Trend"
                  color="#7c3aed"
                  yAxisLabel="Weight (lbs)"
                  loading={strengthLoading}
                />
              </div>
            ),
          },
          {
            id: 'volume',
            label: 'Volume',
            content: (
              <TrendChart
                data={volumeData?.points ?? []}
                title="Volume Trend"
                color="#2563eb"
                yAxisLabel="Volume (lbs)"
                loading={volumeLoading}
              />
            ),
          },
          {
            id: 'weight',
            label: 'Weight',
            content: (
              <TrendChart
                data={weightData?.points ?? []}
                title="Weight Trend"
                color="#059669"
                yAxisLabel="Weight (lbs)"
                loading={weightLoading}
              />
            ),
          },
          {
            id: 'macros',
            label: 'Macros',
            content: (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <TrendChart
                  data={macroData?.kcal ?? []}
                  title="Calories"
                  color="#f59e0b"
                  yAxisLabel="kcal"
                  loading={macroLoading}
                />
                <TrendChart
                  data={macroData?.protein ?? []}
                  title="Protein"
                  color="#ef4444"
                  yAxisLabel="g"
                  loading={macroLoading}
                />
                <TrendChart
                  data={macroData?.carbs ?? []}
                  title="Carbs"
                  color="#3b82f6"
                  yAxisLabel="g"
                  loading={macroLoading}
                />
                <TrendChart
                  data={macroData?.fat ?? []}
                  title="Fat"
                  color="#8b5cf6"
                  yAxisLabel="g"
                  loading={macroLoading}
                />
              </div>
            ),
          },
        ]}
      />
    </div>
  );
};

export default Dashboard;
