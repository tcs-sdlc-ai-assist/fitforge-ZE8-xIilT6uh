import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Settings as SettingsIcon, User, Database, Trash2, Download } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/axios';
import { deleteUserData } from '@/api/exportData';
import { Card } from '@/components/ui/Card';
import { FormField } from '@/components/ui/FormField';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';

const Settings: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [saveLoading, setSaveLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    setSaveError(null);

    const trimmed = displayName.trim();
    if (!trimmed) {
      setSaveError('Display name cannot be empty.');
      return;
    }

    setSaveLoading(true);
    try {
      await api.put('/api/v1/auth/me', { displayName: trimmed });
      setSaveSuccess(true);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setSaveError(err.response.data.detail);
      } else {
        setSaveError('Failed to update profile. Please try again.');
      }
    } finally {
      setSaveLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    setDeleteError(null);
    setDeleteLoading(true);
    try {
      await deleteUserData();
      logout();
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.detail) {
        setDeleteError(err.response.data.detail);
      } else {
        setDeleteError('Failed to delete account. Please try again.');
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setDeleteConfirmText('');
    setDeleteError(null);
  };

  const isDeleteConfirmed = deleteConfirmText === 'DELETE';

  return (
    <div className="mx-auto max-w-2xl space-y-8 px-4 py-8">
      <div className="flex items-center gap-3">
        <SettingsIcon className="h-7 w-7 text-primary-600" aria-hidden="true" />
        <h1 className="text-2xl font-bold tracking-tight text-neutral-900">
          Settings
        </h1>
      </div>

      {/* Profile Section */}
      <Card>
        <div className="mb-5 flex items-center gap-2">
          <User className="h-5 w-5 text-neutral-500" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-neutral-900">Profile</h2>
        </div>

        <form onSubmit={handleSaveProfile} className="flex flex-col gap-5">
          {saveSuccess && (
            <Alert variant="success" dismissible onDismiss={() => setSaveSuccess(false)}>
              Profile updated successfully.
            </Alert>
          )}

          {saveError && (
            <Alert variant="error" dismissible onDismiss={() => setSaveError(null)}>
              {saveError}
            </Alert>
          )}

          <FormField
            label="Display Name"
            name="displayName"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            required
            placeholder="Enter your display name"
          />

          <FormField
            label="Email"
            name="email"
            type="email"
            value={user?.email ?? ''}
            disabled
          />

          <div className="flex justify-end">
            <Button type="submit" loading={saveLoading}>
              Save Profile
            </Button>
          </div>
        </form>
      </Card>

      {/* Data Management Section */}
      <Card>
        <div className="mb-5 flex items-center gap-2">
          <Database className="h-5 w-5 text-neutral-500" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-neutral-900">Data Management</h2>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between rounded-lg border border-neutral-200 p-4">
            <div>
              <p className="text-sm font-medium text-neutral-900">Export My Data</p>
              <p className="mt-0.5 text-sm text-neutral-500">
                Download all your data as a JSON file.
              </p>
            </div>
            <Button
              variant="secondary"
              onClick={() => navigate('/data-export')}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Export
            </Button>
          </div>

          <div className="flex items-center justify-between rounded-lg border border-error-200 bg-error-50/30 p-4">
            <div>
              <p className="text-sm font-medium text-neutral-900">Delete My Account</p>
              <p className="mt-0.5 text-sm text-neutral-500">
                Permanently delete your account and all associated data.
              </p>
            </div>
            <Button
              variant="danger"
              onClick={() => setDeleteDialogOpen(true)}
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Delete
            </Button>
          </div>
        </div>
      </Card>

      {/* Delete Account Confirmation Modal */}
      <Modal
        isOpen={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        title="Delete Account"
        size="sm"
      >
        <div className="flex flex-col gap-4">
          <Alert variant="warning">
            This action is <strong>permanent and irreversible</strong>. All your
            workouts, nutrition logs, progress data, and account information will
            be permanently deleted.
          </Alert>

          {deleteError && (
            <Alert variant="error">
              {deleteError}
            </Alert>
          )}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="delete-confirm-input"
              className="text-sm font-medium text-neutral-700"
            >
              Type <span className="font-bold text-error-600">DELETE</span> to confirm
            </label>
            <input
              id="delete-confirm-input"
              type="text"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
              placeholder="DELETE"
              autoComplete="off"
              className="rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-error-500 focus:outline-none focus:ring-2 focus:ring-error-500 focus:ring-offset-0"
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={handleCloseDeleteDialog}>
              Cancel
            </Button>
            <Button
              variant="danger"
              disabled={!isDeleteConfirmed}
              loading={deleteLoading}
              onClick={handleDeleteAccount}
            >
              Delete My Account
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
