import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { FileDown, ArrowLeft } from 'lucide-react';
import { exportUserData } from '@/api/exportData';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

const DataExport: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    setSuccess(false);
    setError(null);
    setLoading(true);

    try {
      const blob = await exportUserData();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `fitforge-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      URL.revokeObjectURL(url);
      setSuccess(true);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else {
        setError('Failed to export data. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-8">
      <div>
        <Link
          to="/settings"
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary-600 transition-colors hover:text-primary-700"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Settings
        </Link>

        <div className="flex items-center gap-3">
          <FileDown className="h-7 w-7 text-primary-600" aria-hidden="true" />
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
            Data Export
          </h1>
        </div>
      </div>

      <Card>
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="text-lg font-semibold text-neutral-900">
              Export Your Data
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600">
              Download a complete copy of your FitForge data as a JSON file. This
              includes your profile information, workout sessions, exercise logs,
              nutrition entries, body metrics, progress photos metadata, goals,
              and training plans.
            </p>
          </div>

          <Alert variant="info">
            The export may take a moment depending on how much data you have.
            Your file will download automatically once it is ready.
          </Alert>

          {success && (
            <Alert variant="success" dismissible onDismiss={() => setSuccess(false)}>
              Your data has been exported and downloaded successfully.
            </Alert>
          )}

          {error && (
            <Alert variant="error" dismissible onDismiss={() => setError(null)}>
              {error}
            </Alert>
          )}

          <div className="flex justify-start">
            <Button onClick={handleExport} loading={loading} size="lg">
              <FileDown className="h-5 w-5" aria-hidden="true" />
              Export Data
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default DataExport;
