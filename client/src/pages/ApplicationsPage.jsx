import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Briefcase, Plus } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { ConfirmDialog } from '../components/ui/ConfirmDialog.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { Pagination } from '../components/ui/Pagination.jsx';
import { SkeletonRow } from '../components/ui/Skeleton.jsx';
import { PageHeader } from '../components/layout/PageHeader.jsx';
import { deleteApplication, listApplications } from '../api/applications.js';
import { ApplicationDrawer } from '../features/applications/ApplicationDrawer.jsx';
import { ApplicationFormDialog } from '../features/applications/ApplicationFormDialog.jsx';
import { ApplicationsTable } from '../features/applications/ApplicationsTable.jsx';
import { ApplicationsToolbar } from '../features/applications/ApplicationsToolbar.jsx';
import { useApplicationFilters } from '../features/applications/useApplicationFilters.js';
import { useStatusMutation } from '../features/applications/useStatusMutation.js';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { applicationKeys, dashboardKeys } from '../lib/queryKeys.js';

export function ApplicationsPage() {
  const filters = useApplicationFilters();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();
  const [formState, setFormState] = useState(() =>
    searchParams.get('new') === '1' ? { mode: 'create' } : null,
  );
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [highlightId, setHighlightId] = useState(null);
  const debouncedSearch = useDebouncedValue(filters.search.trim(), 300);

  const params = {
    page: filters.page,
    limit: 10,
    search: debouncedSearch || undefined,
    status: filters.status || undefined,
    sort: filters.sort,
  };

  const listQuery = useQuery({
    queryKey: applicationKeys.list(params),
    queryFn: () => listApplications(params),
    placeholderData: keepPreviousData,
  });

  const applications = listQuery.data?.applications ?? [];
  const meta = listQuery.data?.meta;
  const hasFilters = Boolean(filters.search.trim() || filters.status);

  const statusMutation = useStatusMutation();

  const deleteMutation = useMutation({
    mutationFn: deleteApplication,
    onSuccess: (_data, id) => {
      toast.success('Application deleted');
      queryClient.removeQueries({ queryKey: applicationKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: applicationKeys.lists() });
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all });
      setDeleteTarget(null);

      if (applications.length === 1 && filters.page > 1) {
        filters.setPage(filters.page - 1);
      }
    },
    onError: () => {
      toast.error("Couldn't delete the application. Check your connection and try again.");
    },
  });

  useEffect(() => {
    if (!highlightId) {
      return undefined;
    }

    const timer = setTimeout(() => setHighlightId(null), 2000);
    return () => clearTimeout(timer);
  }, [highlightId]);

  const openCreate = () => setFormState({ mode: 'create' });

  const clearCreateParam = () => {
    if (!searchParams.has('new')) {
      return;
    }

    const next = new URLSearchParams(searchParams);
    next.delete('new');
    setSearchParams(next, { replace: true });
  };

  const closeForm = () => {
    setFormState(null);
    clearCreateParam();
  };

  const handleFormSaved = (saved) => {
    const wasEdit = formState?.mode === 'edit';
    setFormState(null);
    clearCreateParam();
    setHighlightId(saved._id);
    if (wasEdit) {
      filters.setView(saved._id);
    }
  };

  const requestDelete = (application) => {
    filters.setView('');
    setDeleteTarget(application);
  };

  return (
    <div>
      <PageHeader
        title="Applications"
        description="Every role you're tracking, in one place."
        action={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add application
          </Button>
        }
      />

      <ApplicationsToolbar
        searchInput={filters.searchInput}
        onSearchChange={filters.setSearchInput}
        status={filters.status}
        onStatusChange={filters.setStatus}
        sort={filters.sort}
        onSortChange={filters.setSort}
        onClear={filters.clearFilters}
        showClear={hasFilters}
      />

      <section className="rounded-panel border border-line bg-surface">
        {listQuery.isError && (
          <div className="px-6 py-12 text-center">
            <p className="text-body text-ink">
              Couldn&apos;t load applications. Check your connection and try again.
            </p>
            <Button variant="secondary" className="mt-4" onClick={() => listQuery.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {listQuery.isPending && (
          <div>
            {[0, 1, 2, 3, 4].map((row) => (
              <SkeletonRow key={row} />
            ))}
          </div>
        )}

        {!listQuery.isPending && !listQuery.isError && applications.length === 0 && (
          <EmptyState
            icon={Briefcase}
            title={hasFilters ? 'No applications match these filters.' : 'No applications yet.'}
            description={
              hasFilters
                ? 'Try a different search or status.'
                : "Add the first one you've sent, or one you're planning to apply for."
            }
            action={
              hasFilters ? (
                <Button variant="secondary" onClick={filters.clearFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button onClick={openCreate}>
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Add application
                </Button>
              )
            }
          />
        )}

        {!listQuery.isPending && !listQuery.isError && applications.length > 0 && (
          <>
            <ApplicationsTable
              applications={applications}
              onOpen={(application) => filters.setView(application._id)}
              onStatusChange={(application, status) =>
                statusMutation.mutate({ id: application._id, status })
              }
              statusBusy={statusMutation.isPending}
              highlightId={highlightId}
            />
            <Pagination
              page={meta?.page ?? 1}
              totalPages={meta?.totalPages ?? 0}
              onChange={filters.setPage}
            />
          </>
        )}
      </section>

      {filters.view && (
        <ApplicationDrawer
          applicationId={filters.view}
          onClose={() => filters.setView('')}
          onEdit={(application) => {
            filters.setView('');
            setFormState({ mode: 'edit', application });
          }}
          onDelete={requestDelete}
          onStatusChange={(status) => statusMutation.mutate({ id: filters.view, status })}
          statusBusy={statusMutation.isPending}
        />
      )}

      {formState && (
        <ApplicationFormDialog
          key={formState.application?._id ?? 'create'}
          mode={formState.mode}
          application={formState.application}
          onClose={closeForm}
          onSaved={handleFormSaved}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete application"
        description={
          deleteTarget
            ? `Delete the ${deleteTarget.company} application? This can't be undone.`
            : ''
        }
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
