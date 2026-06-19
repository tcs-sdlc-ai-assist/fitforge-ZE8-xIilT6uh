import { useState, useCallback } from 'react';
import { ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { FormField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import type { Goal } from '@/types/api';
import type { CreateGoalData } from '@/api/goals';

interface GoalFormProps {
  initialGoal?: Goal;
  onSubmit: (data: CreateGoalData) => void;
}

interface FormState {
  targetWeight: string;
  calorieTarget: string;
  protein: string;
  carbs: string;
  fat: string;
}

interface FormErrors {
  targetWeight?: string;
  calorieTarget?: string;
  protein?: string;
  carbs?: string;
  fat?: string;
}

const TOTAL_STEPS = 3;

const stepLabels = ['Target Weight', 'Calorie Target', 'Macro Targets'];

export const GoalForm: React.FC<GoalFormProps> = ({ initialGoal, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<FormErrors>({});
  const [form, setForm] = useState<FormState>({
    targetWeight: initialGoal?.targetWeight?.toString() ?? '',
    calorieTarget: initialGoal?.calorieTarget?.toString() ?? '',
    protein: initialGoal?.macroTargets?.protein?.toString() ?? '',
    carbs: initialGoal?.macroTargets?.carbs?.toString() ?? '',
    fat: initialGoal?.macroTargets?.fat?.toString() ?? '',
  });

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      setForm((prev) => ({ ...prev, [name]: value }));
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    },
    [],
  );

  const validateStep = useCallback(
    (currentStep: number): boolean => {
      const newErrors: FormErrors = {};

      if (currentStep === 1) {
        if (form.targetWeight && (isNaN(Number(form.targetWeight)) || Number(form.targetWeight) <= 0)) {
          newErrors.targetWeight = 'Must be a positive number';
        }
      }

      if (currentStep === 2) {
        if (form.calorieTarget && (isNaN(Number(form.calorieTarget)) || Number(form.calorieTarget) <= 0)) {
          newErrors.calorieTarget = 'Must be a positive number';
        }
      }

      if (currentStep === 3) {
        if (form.protein && (isNaN(Number(form.protein)) || Number(form.protein) < 0)) {
          newErrors.protein = 'Must be a non-negative number';
        }
        if (form.carbs && (isNaN(Number(form.carbs)) || Number(form.carbs) < 0)) {
          newErrors.carbs = 'Must be a non-negative number';
        }
        if (form.fat && (isNaN(Number(form.fat)) || Number(form.fat) < 0)) {
          newErrors.fat = 'Must be a non-negative number';
        }
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    },
    [form],
  );

  const handleNext = useCallback(() => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(prev + 1, TOTAL_STEPS));
    }
  }, [step, validateStep]);

  const handleBack = useCallback(() => {
    setStep((prev) => Math.max(prev - 1, 1));
  }, []);

  const handleSubmit = useCallback(() => {
    if (!validateStep(step)) return;

    const data: CreateGoalData = {};

    if (form.targetWeight) {
      data.targetWeight = Number(form.targetWeight);
    }
    if (form.calorieTarget) {
      data.calorieTarget = Number(form.calorieTarget);
    }
    if (form.protein || form.carbs || form.fat) {
      data.macroTargets = {
        protein: Number(form.protein) || 0,
        carbs: Number(form.carbs) || 0,
        fat: Number(form.fat) || 0,
      };
    }

    onSubmit(data);
  }, [form, step, validateStep, onSubmit]);

  return (
    <div className="space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center justify-between">
        {stepLabels.map((label, index) => {
          const stepNum = index + 1;
          const isActive = step === stepNum;
          const isCompleted = step > stepNum;

          return (
            <div key={label} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                    isCompleted
                      ? 'bg-primary-600 text-white'
                      : isActive
                        ? 'border-2 border-primary-600 text-primary-600'
                        : 'border-2 border-neutral-300 text-neutral-400'
                  }`}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    stepNum
                  )}
                </div>
                <span
                  className={`text-xs font-medium ${
                    isActive || isCompleted ? 'text-primary-600' : 'text-neutral-400'
                  }`}
                >
                  {label}
                </span>
              </div>
              {index < TOTAL_STEPS - 1 && (
                <div
                  className={`mx-2 h-0.5 flex-1 transition-colors ${
                    step > stepNum ? 'bg-primary-600' : 'bg-neutral-200'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Step content */}
      <div className="min-h-[120px]">
        {step === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-600">
              Set your target weight goal. Leave blank to skip.
            </p>
            <FormField
              label="Target Weight (lbs)"
              name="targetWeight"
              type="number"
              placeholder="e.g. 175"
              value={form.targetWeight}
              onChange={handleChange}
              error={errors.targetWeight}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-600">
              Set your daily calorie target. Leave blank to skip.
            </p>
            <FormField
              label="Daily Calorie Target (kcal)"
              name="calorieTarget"
              type="number"
              placeholder="e.g. 2200"
              value={form.calorieTarget}
              onChange={handleChange}
              error={errors.calorieTarget}
            />
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-sm text-neutral-600">
              Set your daily macro targets in grams. Leave blank to skip.
            </p>
            <FormField
              label="Protein (g)"
              name="protein"
              type="number"
              placeholder="e.g. 150"
              value={form.protein}
              onChange={handleChange}
              error={errors.protein}
            />
            <FormField
              label="Carbs (g)"
              name="carbs"
              type="number"
              placeholder="e.g. 250"
              value={form.carbs}
              onChange={handleChange}
              error={errors.carbs}
            />
            <FormField
              label="Fat (g)"
              name="fat"
              type="number"
              placeholder="e.g. 70"
              value={form.fat}
              onChange={handleChange}
              error={errors.fat}
            />
          </div>
        )}
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center justify-between border-t border-neutral-200 pt-4">
        <div>
          {step > 1 && (
            <Button variant="ghost" onClick={handleBack}>
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </Button>
          )}
        </div>
        <div>
          {step < TOTAL_STEPS ? (
            <Button onClick={handleNext}>
              Next
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          ) : (
            <Button onClick={handleSubmit}>
              <Check className="h-4 w-4" aria-hidden="true" />
              Submit
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
