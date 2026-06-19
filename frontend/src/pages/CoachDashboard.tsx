import { useState } from 'react';
import { UserPlus, Users, ChevronDown, ChevronRight } from 'lucide-react';
import { useClients, useAssignClient, useClientAdherence } from '@/hooks/useCoach';
import { DataTable } from '@/components/ui/DataTable';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { AdherenceChart } from '@/components/features/AdherenceChart';
import type { Column } from '@/components/ui/DataTable';
import type { CoachClient } from '@/types/api';
import { CoachClientStatus } from '@/types/enums';

interface ClientRow extends Record<string, unknown> {
  id: string;
  clientId: string;
  status: CoachClientStatus;
  createdAt: string;
}

const statusVariantMap: Record<CoachClientStatus, string> = {
  [CoachClientStatus.ACTIVE]: 'success',
  [CoachClientStatus.PENDING]: 'warning',
  [CoachClientStatus.REVOKED]: 'error',
};

function toClientRow(client: CoachClient): ClientRow {
  return {
    id: client.id,
    clientId: client.clientId,
    status: client.status,
    createdAt: client.createdAt,
  };
}

const ClientAdherenceSection: React.FC<{ clientId: string }> = ({ clientId }) => {
  const { data, isLoading } = useClientAdherence(clientId);

  if (isLoading || !data) {
    return <AdherenceChart adherenceData={{ clientId, adherencePct: 0, completedSessions: 0, plannedSessions: 0 }} loading />;
  }

  return <AdherenceChart adherenceData={data} />;
};

const CoachDashboard: React.FC = () => {
  const { data: clients, isLoading, isError, refetch } = useClients();
  const assignMutation = useAssignClient();
  const [modalOpen, setModalOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const handleAssign = async () => {
    if (!email.trim()) {
      setEmailError('Email is required');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError('Enter a valid email address');
      return;
    }
    setEmailError('');
    try {
      await assignMutation.mutateAsync(email.trim());
      setEmail('');
      setModalOpen(false);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to assign client';
      setEmailError(message);
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  const rows: ClientRow[] = (clients ?? []).map(toClientRow);

  const columns: Column<ClientRow>[] = [
    {
      key: 'clientId',
      header: 'Client ID / Email',
      sortable: true,
      render: (row) => (
        <span className="font-medium text-neutral-900">{row.clientId}</span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => (
        <StatusBadge status={statusVariantMap[row.status] ?? 'neutral'} />
      ),
    },
    {
      key: 'createdAt',
      header: 'Assigned',
      sortable: true,
      render: (row) => {
        try {
          return new Date(row.createdAt as string).toLocaleDateString();
        } catch {
          return String(row.createdAt);
        }
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <button
          type="button"
          onClick={() => toggleExpand(row.id as string)}
          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm text-primary-600 transition-colors hover:bg-primary-50 focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-expanded={expandedId === row.id}
          aria-label={`Toggle details for client ${row.clientId}`}
        >
          {expandedId === row.id ? (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          )}
          Details
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Coach Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Manage your clients and track their progress.
          </p>
        </div>
        <Button onClick={() => setModalOpen(true)}>
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Assign Client
        </Button>
      </div>

      {!isLoading && !isError && rows.length === 0 ? (
        <EmptyState
          icon={<Users className="h-10 w-10" aria-hidden="true" />}
          title="No clients yet"
          description="Assign your first client to get started."
          action={
            <Button onClick={() => setModalOpen(true)}>
              <UserPlus className="h-4 w-4" aria-hidden="true" />
              Assign Client
            </Button>
          }
        />
      ) : (
        <div className="space-y-2">
          <DataTable<ClientRow>
            data={rows}
            columns={columns}
            loading={isLoading}
            error={isError}
            onRetry={() => refetch()}
            emptyMessage="No clients found"
            searchable
          />

          {expandedId && (
            <div className="rounded-card border border-neutral-200 bg-neutral-50 p-4">
              <ClientAdherenceSection clientId={
                rows.find((r) => r.id === expandedId)?.clientId ?? expandedId
              } />
            </div>
          )}
        </div>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEmail('');
          setEmailError('');
        }}
        title="Assign Client"
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="client-email"
              className="mb-1 block text-sm font-medium text-neutral-700"
            >
              Client Email
              <span className="text-red-500" aria-hidden="true"> *</span>
            </label>
            <input
              id="client-email"
              type="email"
              value={email}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setEmail(e.target.value);
                if (emailError) setEmailError('');
              }}
              placeholder="client@example.com"
              aria-required="true"
              aria-invalid={!!emailError}
              aria-describedby={emailError ? 'email-error' : undefined}
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 shadow-sm transition-colors focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            {emailError && (
              <p
                id="email-error"
                role="alert"
                className="mt-1 text-xs text-red-600"
              >
                {emailError}
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              variant="ghost"
              onClick={() => {
                setModalOpen(false);
                setEmail('');
                setEmailError('');
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              loading={assignMutation.isPending}
              disabled={assignMutation.isPending}
            >
              Assign
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CoachDashboard;
