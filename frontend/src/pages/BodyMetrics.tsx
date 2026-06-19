import { useState, useCallback } from 'react';
import { Scale, Upload, Camera, Plus } from 'lucide-react';
import { useBodyMetrics, useCreateBodyMetric } from '@/hooks/useBodyMetrics';
import { uploadPhoto } from '@/api/photos';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { EmptyState } from '@/components/ui/EmptyState';
import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/Toast';

const DEFAULT_MEASUREMENT_KEYS = ['waist', 'chest', 'arms', 'hips', 'thighs'];

export default function BodyMetrics() {
  const { data: metrics, isLoading, error } = useBodyMetrics();
  const createMetric = useCreateBodyMetric();
  const { addToast } = useToast();

  const [weight, setWeight] = useState('');
  const [measurements, setMeasurements] = useState<Record<string, string>>(
    Object.fromEntries(DEFAULT_MEASUREMENT_KEYS.map((k) => [k, ''])),
  );
  const [formError, setFormError] = useState('');

  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const handleMeasurementChange = useCallback(
    (key: string, value: string) => {
      setMeasurements((prev) => ({ ...prev, [key]: value }));
    },
    [],
  );

  const handlePhotoSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    },
    [],
  );

  const handlePhotoUpload = useCallback(async () => {
    if (!photoFile) return;
    setUploading(true);
    try {
      await uploadPhoto(photoFile);
      addToast('Photo uploaded successfully', 'success');
      setPhotoFile(null);
      setPhotoPreview(null);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Failed to upload photo';
      addToast(message, 'error');
    } finally {
      setUploading(false);
    }
  }, [photoFile, addToast]);

  const handleSubmitMetric = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setFormError('');

      if (!weight) {
        setFormError('Please enter a weight value.');
        return;
      }

      const weightNum = Number(weight);
      if (isNaN(weightNum) || weightNum <= 0) {
        setFormError('Weight must be a positive number.');
        return;
      }

      const parsedMeasurements: Record<string, number> = {};
      for (const [key, val] of Object.entries(measurements)) {
        if (val.trim()) {
          const num = Number(val);
          if (isNaN(num) || num <= 0) {
            setFormError(`${key} must be a positive number.`);
            return;
          }
          parsedMeasurements[key] = num;
        }
      }

      createMetric.mutate(
        {
          date: new Date().toISOString().split('T')[0],
          weight: weightNum,
          measurements:
            Object.keys(parsedMeasurements).length > 0
              ? parsedMeasurements
              : undefined,
        },
        {
          onSuccess: () => {
            addToast('Body metric logged successfully', 'success');
            setWeight('');
            setMeasurements(
              Object.fromEntries(DEFAULT_MEASUREMENT_KEYS.map((k) => [k, ''])),
            );
          },
          onError: (err) => {
            addToast(err.message || 'Failed to log metric', 'error');
          },
        },
      );
    },
    [weight, measurements, createMetric, addToast],
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Alert variant="error" title="Error loading body metrics">
          {error instanceof Error ? error.message : 'An unexpected error occurred.'}
        </Alert>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
      <div className="flex items-center gap-3">
        <Scale className="h-7 w-7 text-primary-600" aria-hidden="true" />
        <h1 className="text-2xl font-bold text-neutral-900">Body Metrics</h1>
      </div>

      {/* Log Metric Form */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900">
          Log New Metric
        </h2>
        <form onSubmit={handleSubmitMetric} className="space-y-4">
          {formError && (
            <Alert variant="error" dismissible onDismiss={() => setFormError('')}>
              {formError}
            </Alert>
          )}

          <FormField
            label="Weight (lbs)"
            name="weight"
            type="number"
            placeholder="e.g. 180"
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            required
          />

          <div>
            <h3 className="mb-2 text-sm font-medium text-neutral-700">
              Measurements (inches)
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {DEFAULT_MEASUREMENT_KEYS.map((key) => (
                <FormField
                  key={key}
                  label={key.charAt(0).toUpperCase() + key.slice(1)}
                  name={`measurement-${key}`}
                  type="number"
                  placeholder="Optional"
                  value={measurements[key]}
                  onChange={(e) => handleMeasurementChange(key, e.target.value)}
                />
              ))}
            </div>
          </div>

          <Button
            type="submit"
            loading={createMetric.isPending}
            disabled={createMetric.isPending}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Log Metric
          </Button>
        </form>
      </Card>

      {/* Photo Upload */}
      <Card>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900">
          Progress Photo
        </h2>
        <div className="space-y-4">
          <div className="flex items-center gap-4">
            <label
              htmlFor="photo-upload"
              className="flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-300 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus-within:ring-2 focus-within:ring-primary-500"
            >
              <Camera className="h-4 w-4" aria-hidden="true" />
              Choose Photo
              <input
                id="photo-upload"
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={handlePhotoSelect}
              />
            </label>
            {photoFile && (
              <span className="text-sm text-neutral-500">{photoFile.name}</span>
            )}
          </div>

          {photoPreview && (
            <div className="overflow-hidden rounded-lg border border-neutral-200">
              <img
                src={photoPreview}
                alt="Photo preview"
                className="h-48 w-auto object-cover"
              />
            </div>
          )}

          {photoFile && (
            <Button
              onClick={handlePhotoUpload}
              loading={uploading}
              disabled={uploading}
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              Upload Photo
            </Button>
          )}
        </div>
      </Card>

      {/* History */}
      <div>
        <h2 className="mb-4 text-lg font-semibold text-neutral-900">History</h2>

        {!metrics || metrics.length === 0 ? (
          <EmptyState
            icon={<Scale className="h-10 w-10" aria-hidden="true" />}
            title="No metrics recorded"
            description="Log your first body metric above to start tracking your progress."
          />
        ) : (
          <div className="space-y-3">
            {metrics.map((metric) => (
              <Card key={metric.id} hoverable>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-neutral-500">
                      {new Date(metric.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                    {metric.weight != null && (
                      <p className="mt-1 text-xl font-bold text-neutral-900">
                        {metric.weight} lbs
                      </p>
                    )}
                  </div>
                  {metric.measurements &&
                    Object.keys(metric.measurements).length > 0 && (
                      <div className="flex flex-wrap gap-3">
                        {Object.entries(metric.measurements).map(
                          ([key, value]) => (
                            <div
                              key={key}
                              className="rounded-lg bg-neutral-50 px-3 py-1.5 text-sm"
                            >
                              <span className="font-medium text-neutral-700">
                                {key.charAt(0).toUpperCase() + key.slice(1)}:
                              </span>{' '}
                              <span className="text-neutral-900">{value}&quot;</span>
                            </div>
                          ),
                        )}
                      </div>
                    )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
