import { useState, useMemo } from 'react';
import clsx from 'clsx';
import {
  CalendarDays,
  Plus,
  Trash2,
  Save,
  UtensilsCrossed,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Modal } from '@/components/ui/Modal';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { FoodSearch } from '@/components/features/FoodSearch';
import { MacroSummary } from '@/components/features/MacroSummary';
import { useMeals, useCreateMeal } from '@/hooks/useMeals';
import { useCreateCustomFood } from '@/hooks/useFoods';
import type { Food, MealItem, MealLog } from '@/types/api';

interface MealItemWithFood extends MealItem {
  food: Food;
}

const todayISO = (): string => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const emptyCustomFood = {
  name: '',
  kcal: '',
  protein: '',
  carbs: '',
  fat: '',
  serving: '',
};

export default function NutritionLogger() {
  const [selectedDate, setSelectedDate] = useState(todayISO);
  const [mealItems, setMealItems] = useState<MealItemWithFood[]>([]);
  const [customModalOpen, setCustomModalOpen] = useState(false);
  const [customFood, setCustomFood] = useState(emptyCustomFood);
  const [customErrors, setCustomErrors] = useState<Record<string, string>>({});

  const { data: meals, isLoading: mealsLoading, error: mealsError } = useMeals(selectedDate);
  const createMeal = useCreateMeal();
  const createCustomFood = useCreateCustomFood();

  const handleAddFood = (food: Food) => {
    setMealItems((prev) => {
      const existing = prev.find((item) => item.foodId === food.id);
      if (existing) {
        return prev.map((item) =>
          item.foodId === food.id ? { ...item, qty: item.qty + 1 } : item,
        );
      }
      return [...prev, { foodId: food.id, qty: 1, food }];
    });
  };

  const handleRemoveItem = (foodId: string) => {
    setMealItems((prev) => prev.filter((item) => item.foodId !== foodId));
  };

  const handleQtyChange = (foodId: string, qty: number) => {
    if (qty < 1) return;
    setMealItems((prev) =>
      prev.map((item) =>
        item.foodId === foodId ? { ...item, qty } : item,
      ),
    );
  };

  const currentMacros = useMemo(() => {
    const fromItems = mealItems.reduce(
      (acc, item) => ({
        kcal: acc.kcal + item.food.kcal * item.qty,
        protein: acc.protein + item.food.protein * item.qty,
        carbs: acc.carbs + item.food.carbs * item.qty,
        fat: acc.fat + item.food.fat * item.qty,
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    );

    const fromMeals = (meals ?? []).reduce(
      (acc, meal) => ({
        kcal: acc.kcal + (meal.macros?.kcal ?? 0),
        protein: acc.protein + (meal.macros?.protein ?? 0),
        carbs: acc.carbs + (meal.macros?.carbs ?? 0),
        fat: acc.fat + (meal.macros?.fat ?? 0),
      }),
      { kcal: 0, protein: 0, carbs: 0, fat: 0 },
    );

    return {
      kcal: Math.round(fromItems.kcal + fromMeals.kcal),
      protein: Math.round(fromItems.protein + fromMeals.protein),
      carbs: Math.round(fromItems.carbs + fromMeals.carbs),
      fat: Math.round(fromItems.fat + fromMeals.fat),
    };
  }, [mealItems, meals]);

  const handleSaveMeal = () => {
    if (mealItems.length === 0) return;

    const items: MealItem[] = mealItems.map(({ foodId, qty }) => ({
      foodId,
      qty,
    }));

    createMeal.mutate(
      { date: selectedDate, items },
      {
        onSuccess: () => {
          setMealItems([]);
        },
      },
    );
  };

  const validateCustomFood = (): boolean => {
    const errors: Record<string, string> = {};
    if (!customFood.name.trim()) errors.name = 'Name is required';
    if (!customFood.kcal || Number(customFood.kcal) < 0)
      errors.kcal = 'Valid calories required';
    if (!customFood.protein || Number(customFood.protein) < 0)
      errors.protein = 'Valid protein required';
    if (!customFood.carbs || Number(customFood.carbs) < 0)
      errors.carbs = 'Valid carbs required';
    if (!customFood.fat || Number(customFood.fat) < 0)
      errors.fat = 'Valid fat required';
    if (!customFood.serving.trim()) errors.serving = 'Serving is required';
    setCustomErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateCustomFood = () => {
    if (!validateCustomFood()) return;

    createCustomFood.mutate(
      {
        name: customFood.name.trim(),
        kcal: Number(customFood.kcal),
        protein: Number(customFood.protein),
        carbs: Number(customFood.carbs),
        fat: Number(customFood.fat),
        serving: customFood.serving.trim(),
      },
      {
        onSuccess: (food) => {
          handleAddFood(food);
          setCustomFood(emptyCustomFood);
          setCustomErrors({});
          setCustomModalOpen(false);
        },
      },
    );
  };

  const handleCustomFieldChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const { name, value } = e.target;
    setCustomFood((prev) => ({ ...prev, [name]: value }));
    if (customErrors[name]) {
      setCustomErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold text-neutral-900">
          Nutrition Logger
        </h1>
        <div className="flex items-center gap-2">
          <CalendarDays
            className="h-5 w-5 text-neutral-500"
            aria-hidden="true"
          />
          <input
            type="date"
            value={selectedDate}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setSelectedDate(e.target.value)
            }
            className="rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            aria-label="Select meal date"
          />
        </div>
      </div>

      <MacroSummary macros={currentMacros} />

      <Card>
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1">
            <h2 className="mb-2 text-lg font-semibold text-neutral-900">
              Add Foods
            </h2>
            <FoodSearch onSelect={handleAddFood} />
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setCustomModalOpen(true)}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Custom Food
          </Button>
        </div>

        {mealItems.length > 0 && (
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-neutral-600">
              Meal Items
            </h3>
            <ul className="divide-y divide-neutral-100">
              {mealItems.map((item) => (
                <li
                  key={item.foodId}
                  className="flex items-center gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {item.food.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {item.food.kcal * item.qty} kcal &middot;{' '}
                      {item.food.protein * item.qty}g P &middot;{' '}
                      {item.food.carbs * item.qty}g C &middot;{' '}
                      {item.food.fat * item.qty}g F
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="sr-only" htmlFor={`qty-${item.foodId}`}>
                      Quantity for {item.food.name}
                    </label>
                    <input
                      id={`qty-${item.foodId}`}
                      type="number"
                      min={1}
                      value={item.qty}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        handleQtyChange(item.foodId, parseInt(e.target.value, 10) || 1)
                      }
                      className="w-16 rounded-lg border border-neutral-300 px-2 py-1 text-center text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item.foodId)}
                      className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-error-50 hover:text-error-600 focus:outline-none focus:ring-2 focus:ring-error-500"
                      aria-label={`Remove ${item.food.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>

            <div className="flex justify-end pt-2">
              <Button
                variant="primary"
                onClick={handleSaveMeal}
                loading={createMeal.isPending}
                disabled={mealItems.length === 0}
              >
                <Save className="h-4 w-4" aria-hidden="true" />
                Save Meal
              </Button>
            </div>
          </div>
        )}

        {mealItems.length === 0 && (
          <p className="py-4 text-center text-sm text-neutral-400">
            Search and add foods to build your meal.
          </p>
        )}
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold text-neutral-900">
          Meals for {selectedDate}
        </h2>

        {mealsLoading && (
          <div className="flex items-center justify-center py-10">
            <LoadingSpinner size="lg" />
          </div>
        )}

        {mealsError && (
          <Card>
            <div role="alert" className="text-center text-sm text-error-600">
              Failed to load meals. Please try again later.
            </div>
          </Card>
        )}

        {!mealsLoading && !mealsError && meals && meals.length === 0 && (
          <Card>
            <div className="flex flex-col items-center gap-2 py-6 text-neutral-400">
              <UtensilsCrossed className="h-10 w-10" aria-hidden="true" />
              <p className="text-sm">No meals logged for this date.</p>
            </div>
          </Card>
        )}

        {!mealsLoading &&
          !mealsError &&
          meals &&
          meals.length > 0 && (
            <div className="space-y-3">
              {meals.map((meal: MealLog) => (
                <Card key={meal.id} hoverable>
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-medium text-neutral-900">
                        Meal &middot;{' '}
                        {new Date(meal.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <p className="mt-1 text-xs text-neutral-500">
                        {meal.items.length} item{meal.items.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    {meal.macros && (
                      <div className="text-right text-xs text-neutral-600">
                        <p className="font-semibold">{meal.macros.kcal} kcal</p>
                        <p>
                          P {meal.macros.protein}g &middot; C{' '}
                          {meal.macros.carbs}g &middot; F {meal.macros.fat}g
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          )}
      </div>

      <Modal
        isOpen={customModalOpen}
        onClose={() => {
          setCustomModalOpen(false);
          setCustomFood(emptyCustomFood);
          setCustomErrors({});
        }}
        title="Add Custom Food"
      >
        <form
          onSubmit={(e: React.FormEvent) => {
            e.preventDefault();
            handleCreateCustomFood();
          }}
          className="space-y-4"
        >
          <FormField
            label="Food Name"
            name="name"
            value={customFood.name}
            onChange={handleCustomFieldChange}
            error={customErrors.name}
            required
            placeholder="e.g. Homemade Granola"
          />
          <div className="grid grid-cols-2 gap-3">
            <FormField
              label="Calories (kcal)"
              name="kcal"
              type="number"
              value={customFood.kcal}
              onChange={handleCustomFieldChange}
              error={customErrors.kcal}
              required
              placeholder="0"
            />
            <FormField
              label="Protein (g)"
              name="protein"
              type="number"
              value={customFood.protein}
              onChange={handleCustomFieldChange}
              error={customErrors.protein}
              required
              placeholder="0"
            />
            <FormField
              label="Carbs (g)"
              name="carbs"
              type="number"
              value={customFood.carbs}
              onChange={handleCustomFieldChange}
              error={customErrors.carbs}
              required
              placeholder="0"
            />
            <FormField
              label="Fat (g)"
              name="fat"
              type="number"
              value={customFood.fat}
              onChange={handleCustomFieldChange}
              error={customErrors.fat}
              required
              placeholder="0"
            />
          </div>
          <FormField
            label="Serving Size"
            name="serving"
            value={customFood.serving}
            onChange={handleCustomFieldChange}
            error={customErrors.serving}
            required
            placeholder="e.g. 1 cup (100g)"
          />

          {createCustomFood.isError && (
            <p role="alert" className="text-sm text-error-600">
              Failed to create food. Please try again.
            </p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button
              variant="ghost"
              onClick={() => {
                setCustomModalOpen(false);
                setCustomFood(emptyCustomFood);
                setCustomErrors({});
              }}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              type="submit"
              loading={createCustomFood.isPending}
            >
              Create Food
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
