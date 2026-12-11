import { useQuery } from '@tanstack/react-query';
import { Button } from '../../components/ui/Button.jsx';
import { Drawer } from '../../components/ui/Drawer.jsx';
import { Skeleton } from '../../components/ui/Skeleton.jsx';
import { StatusTrail } from '../../components/ui/StatusTrail.jsx';
import { StatusActions } from './StatusActions.jsx';
import { getApplication } from '../../api/applications.js';
import { cn } from '../../lib/cn.js';
import {
  formatDateOnly,
  formatDateTime,
  formatSalaryRange,
  getFollowUpState,
} from '../../lib/format.js';
import { applicationKeys } from '../../lib/queryKeys.js';
import { STATUS_DOT_CLASS, STATUS_LABELS } from '../../lib/status.js';

function Detail({ label, children }) {
  return (
    <div>
      <dt className="text-meta text-muted">{label}</dt>
      <dd className="mt-1 break-words text-body text-ink">{children}</dd>
    </div>
  );
}

function FollowUpDetail({ value }) {
  if (!value) {
    return <span className="text-muted">—</span>;
  }

  const { state } = getFollowUpState(value);

  return (
    <span>
      {formatDateOnly(value)}
      {state === 'overdue' && <span className="ml-2 font-medium text-danger">Overdue</span>}
      {state === 'today' && <span className="ml-2 font-medium text-warning">Today</span>}
    </span>
  );
}

function DrawerSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-2/3" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-4 w-1/2" />
      <Skeleton className="h-16 w-full" />
    </div>
  );
}

export function ApplicationDrawer({
  applicationId,
  onClose,
  onEdit,
  onDelete,
  onStatusChange,
  statusBusy,
}) {
  const {
    data: application,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: applicationKeys.detail(applicationId),
    queryFn: () => getApplication(applicationId),
    enabled: Boolean(applicationId),
    retry: false,
  });

  const notFound = error?.status === 404;
  const title = application?.company ?? (notFound ? 'Application not found' : 'Application');

  return (
    <Drawer
      open
      onClose={onClose}
      title={title}
      description={application?.role}
      footer={
        application ? (
          <>
            <Button variant="secondary" onClick={() => onEdit(application)}>
              Edit
            </Button>
            <Button variant="danger" onClick={() => onDelete(application)}>
              Delete
            </Button>
          </>
        ) : null
      }
    >
      {isPending && <DrawerSkeleton />}

      {isError && (
        <div className="space-y-4">
          <p className="text-body text-ink">
            {notFound
              ? "This application doesn't exist or was deleted."
              : "Couldn't load this application. Check your connection and try again."}
          </p>
          {notFound ? (
            <Button variant="secondary" onClick={onClose}>
              Back to applications
            </Button>
          ) : (
            <Button variant="secondary" onClick={() => refetch()}>
              Try again
            </Button>
          )}
        </div>
      )}

      {application && (
        <div className="space-y-6">
          <section aria-labelledby="progress-heading" className="space-y-3">
            <h3 id="progress-heading" className="text-section text-ink">
              Progress
            </h3>
            <StatusTrail
              status={application.status}
              history={application.statusHistory}
              mode="display"
              showCurrentLabel={false}
            />
            <StatusActions
              status={application.status}
              onChange={onStatusChange}
              disabled={statusBusy}
            />
          </section>

          <dl className="grid gap-4 sm:grid-cols-2">
            <Detail label="Location">{application.location || '—'}</Detail>
            <Detail label="Job link">
              {application.jobLink ? (
                <a
                  href={application.jobLink}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="text-pine underline-offset-2 hover:underline"
                >
                  {application.jobLink}
                </a>
              ) : (
                '—'
              )}
            </Detail>
            <Detail label="Salary range">
              {formatSalaryRange(application.salaryMin, application.salaryMax)}
            </Detail>
            <Detail label="Applied date">{formatDateOnly(application.appliedDate)}</Detail>
            <Detail label="Follow-up date">
              <FollowUpDetail value={application.followUpDate} />
            </Detail>
          </dl>

          <section>
            <h3 className="text-section text-ink">Notes</h3>
            {application.notes ? (
              <p className="mt-2 whitespace-pre-line text-body text-ink">{application.notes}</p>
            ) : (
              <p className="mt-2 text-body text-muted">No notes yet.</p>
            )}
          </section>

          <section>
            <h3 className="text-section text-ink">Status history</h3>
            {application.statusHistory?.length ? (
              <ol className="mt-3 space-y-4">
                {[...application.statusHistory]
                  .sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt))
                  .map((entry, index) => (
                    <li key={`${entry.changedAt}-${index}`} className="flex gap-3">
                      <span
                        className={cn(
                          'mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full',
                          STATUS_DOT_CLASS[entry.status],
                        )}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-body text-ink">
                          Moved to {STATUS_LABELS[entry.status]}{' '}
                          <span className="text-muted">on {formatDateTime(entry.changedAt)}</span>
                        </p>
                        {entry.note && <p className="text-meta text-muted">{entry.note}</p>}
                      </div>
                    </li>
                  ))}
              </ol>
            ) : (
              <p className="mt-2 text-body text-muted">No status changes yet.</p>
            )}
          </section>
        </div>
      )}
    </Drawer>
  );
}
