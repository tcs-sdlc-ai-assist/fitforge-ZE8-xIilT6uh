import { useState, useMemo, useCallback } from 'react';
import clsx from 'clsx';
import { ChevronUp, ChevronDown, ChevronsUpDown, RefreshCw } from 'lucide-react';
import { LoadingSpinner } from './LoadingSpinner';
import { EmptyState } from './EmptyState';
import { SearchBar } from './SearchBar';
import { Button } from './Button';

type SortDirection = 'asc' | 'desc' | null;

export interface Column<T> {
  key: string;
  header: string;
  sortable?: boolean;
  render?: (row: T) => React.ReactNode;
}

interface PaginationConfig {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  loading?: boolean;
  emptyMessage?: string;
  searchable?: boolean;
  pagination?: PaginationConfig;
  error?: boolean;
  onRetry?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

export function DataTable<T extends Record<string, unknown>>({
  data,
  columns,
  loading = false,
  emptyMessage = 'No data available',
  searchable = false,
  pagination,
  error = false,
  onRetry,
  searchValue = '',
  onSearchChange,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<SortDirection>(null);
  const [internalSearch, setInternalSearch] = useState('');

  const currentSearch = onSearchChange ? searchValue : internalSearch;
  const handleSearchChange = useCallback(
    (val: string) => {
      if (onSearchChange) {
        onSearchChange(val);
      } else {
        setInternalSearch(val);
      }
    },
    [onSearchChange],
  );

  const handleSort = useCallback(
    (key: string) => {
      if (sortKey === key) {
        if (sortDir === 'asc') {
          setSortDir('desc');
        } else if (sortDir === 'desc') {
          setSortKey(null);
          setSortDir(null);
        }
      } else {
        setSortKey(key);
        setSortDir('asc');
      }
    },
    [sortKey, sortDir],
  );

  const sortedData = useMemo(() => {
    if (!sortKey || !sortDir) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDir === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }
      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDir === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [data, sortKey, sortDir]);

  const getAriaSortValue = (key: string): 'ascending' | 'descending' | 'none' => {
    if (sortKey !== key || !sortDir) return 'none';
    return sortDir === 'asc' ? 'ascending' : 'descending';
  };

  const getSortIcon = (key: string) => {
    if (sortKey !== key || !sortDir) {
      return <ChevronsUpDown className="h-4 w-4 text-neutral-400" aria-hidden="true" />;
    }
    if (sortDir === 'asc') {
      return <ChevronUp className="h-4 w-4 text-primary-600" aria-hidden="true" />;
    }
    return <ChevronDown className="h-4 w-4 text-primary-600" aria-hidden="true" />;
  };

  const totalPages = pagination
    ? Math.max(1, Math.ceil(pagination.total / pagination.pageSize))
    : 1;

  const showingStart = pagination
    ? (pagination.page - 1) * pagination.pageSize + 1
    : 1;
  const showingEnd = pagination
    ? Math.min(pagination.page * pagination.pageSize, pagination.total)
    : data.length;

  if (error) {
    return (
      <EmptyState
        icon={<RefreshCw className="h-10 w-10" aria-hidden="true" />}
        title="Something went wrong"
        description="Failed to load data. Please try again."
        action={
          onRetry ? (
            <Button variant="primary" onClick={onRetry}>
              Retry
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {searchable && (
        <SearchBar
          value={currentSearch}
          onChange={handleSearchChange}
          placeholder="Search table…"
        />
      )}

      <div className="overflow-x-auto rounded-card border border-neutral-200">
        <table className="min-w-full divide-y divide-neutral-200">
          <thead className="bg-neutral-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={col.sortable ? getAriaSortValue(col.key) : undefined}
                  className={clsx(
                    'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500',
                    col.sortable && 'cursor-pointer select-none',
                  )}
                  onClick={col.sortable ? () => handleSort(col.key) : undefined}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && getSortIcon(col.key)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 bg-white">
            {loading
              ? Array.from({ length: 5 }).map((_, rowIdx) => (
                  <tr key={`skeleton-${rowIdx}`}>
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-3">
                        <div className="h-4 w-3/4 animate-pulse rounded bg-neutral-200" />
                      </td>
                    ))}
                  </tr>
                ))
              : sortedData.map((row, rowIdx) => (
                  <tr
                    key={rowIdx}
                    className="transition-colors hover:bg-neutral-50"
                  >
                    {columns.map((col) => (
                      <td
                        key={col.key}
                        className="whitespace-nowrap px-4 py-3 text-sm text-neutral-700"
                      >
                        {col.render
                          ? col.render(row)
                          : String(row[col.key] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>

        {!loading && sortedData.length === 0 && (
          <div className="py-8">
            {currentSearch ? (
              <EmptyState
                title="No results found"
                description={`No items match "${currentSearch}". Try a different search term.`}
              />
            ) : (
              <EmptyState title={emptyMessage} />
            )}
          </div>
        )}
      </div>

      {!loading && pagination && pagination.total > 0 && (
        <div className="flex items-center justify-between text-sm text-neutral-600">
          <span>
            Showing {showingStart}–{showingEnd} of {pagination.total}
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => pagination.onPageChange(pagination.page - 1)}
            >
              Previous
            </Button>
            <span className="px-2 font-medium">
              {pagination.page} / {totalPages}
            </span>
            <Button
              variant="ghost"
              size="sm"
              disabled={pagination.page >= totalPages}
              onClick={() => pagination.onPageChange(pagination.page + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex justify-center py-2">
          <LoadingSpinner size="sm" />
        </div>
      )}
    </div>
  );
}
