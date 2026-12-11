import { StatusTrail } from '../../components/ui/StatusTrail.jsx';
import { cn } from '../../lib/cn.js';
import { formatDateOnly, getFollowUpState } from '../../lib/format.js';

function FollowUpCell({ value }) {
  const { state } = getFollowUpState(value);

  if (state === 'overdue') {
    return <span className="font-medium text-danger">Overdue</span>;
  }

  if (state === 'today') {
    return <span className="font-medium text-warning">Today</span>;
  }

  return <span className="text-ink">{formatDateOnly(value)}</span>;
}

function StatusCell({ application, onStatusChange, statusBusy }) {
  return (
    <div onClick={(event) => event.stopPropagation()}>
      <StatusTrail
        status={application.status}
        history={application.statusHistory}
        mode="interactive"
        showCurrentLabel={false}
        showRejectedLabel={false}
        onChange={(status) => onStatusChange(application, status)}
        disabled={statusBusy}
      />
    </div>
  );
}

export function ApplicationsTable({
  applications,
  onOpen,
  onStatusChange,
  statusBusy,
  highlightId,
}) {
  return (
    <>
      <table className="hidden w-full border-collapse text-left md:table">
        <thead>
          <tr className="border-b border-line text-meta uppercase tracking-wide text-muted">
            <th scope="col" className="px-4 py-3 font-medium">
              Company
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Role
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Progress
            </th>
            <th scope="col" className="hidden px-4 py-3 font-medium lg:table-cell">
              Applied
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Follow-up
            </th>
          </tr>
        </thead>
        <tbody>
          {applications.map((application) => (
            <tr
              key={application._id}
              tabIndex={0}
              aria-label={`Open the ${application.company} application`}
              onClick={() => onOpen(application)}
              onKeyDown={(event) => {
                if (event.target !== event.currentTarget) {
                  return;
                }

                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onOpen(application);
                }
              }}
              className={cn(
                'cursor-pointer border-b border-line transition-colors last:border-b-0 hover:bg-paper',
                highlightId === application._id && 'bg-pine/5',
              )}
            >
              <td className="px-4 py-3">
                <p className="font-medium text-ink">{application.company}</p>
                {application.location && (
                  <p className="text-meta text-muted">{application.location}</p>
                )}
              </td>
              <td className="px-4 py-3 text-body text-ink">{application.role}</td>
              <td className="px-4 py-3">
                <StatusCell
                  application={application}
                  onStatusChange={onStatusChange}
                  statusBusy={statusBusy}
                />
              </td>
              <td className="hidden px-4 py-3 text-body text-muted lg:table-cell">
                {formatDateOnly(application.appliedDate)}
              </td>
              <td className="px-4 py-3 text-body">
                <FollowUpCell value={application.followUpDate} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-line md:hidden">
        {applications.map((application) => (
          <li
            key={application._id}
            className={cn('px-4 py-3', highlightId === application._id && 'bg-pine/5')}
          >
            <button
              type="button"
              onClick={() => onOpen(application)}
              className="flex w-full items-start justify-between gap-3 text-left"
            >
              <span className="min-w-0">
                <span className="block font-medium text-ink">{application.company}</span>
                <span className="block text-meta text-muted">{application.role}</span>
              </span>
              <span className="shrink-0 text-meta">
                <FollowUpCell value={application.followUpDate} />
              </span>
            </button>
            <div className="mt-2">
              <StatusTrail
                status={application.status}
                history={application.statusHistory}
                mode="interactive"
                showRejectedLabel={false}
                onChange={(status) => onStatusChange(application, status)}
                disabled={statusBusy}
              />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
