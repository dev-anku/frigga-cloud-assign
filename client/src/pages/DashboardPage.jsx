import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { StatusTrail } from '../components/ui/StatusTrail.jsx';
import { getActivity, getFollowUps, getSummary } from '../api/dashboard.js';
import { ActivityChart } from '../features/dashboard/ActivityChart.jsx';
import { FollowUpList } from '../features/dashboard/FollowUpList.jsx';
import { useAuth } from '../context/auth-context.js';
import { dashboardKeys } from '../lib/queryKeys.js';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function SectionError({ onRetry }) {
  return (
    <div className="rounded-panel border border-line bg-surface px-4 py-6 text-center">
      <p className="text-body text-ink">
        Couldn&apos;t load this section. Check your connection and try again.
      </p>
      <Button variant="secondary" className="mt-3" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? '';

  const summaryQuery = useQuery({ queryKey: dashboardKeys.summary, queryFn: getSummary });
  const activityQuery = useQuery({
    queryKey: dashboardKeys.activity(8),
    queryFn: () => getActivity({ weeks: 8 }),
  });
  const followUpsQuery = useQuery({
    queryKey: dashboardKeys.followUps,
    queryFn: getFollowUps,
  });

  return (
    <div>
      <h1 className="text-page text-ink">
        {getGreeting()}
        {firstName ? `, ${firstName}` : ''}
      </h1>
      <p className="mt-2 text-body text-muted">Here&apos;s what needs your attention today.</p>

      <section className="mt-8">
        <h2 className="mb-3 text-section text-ink">Needs your attention</h2>
        {followUpsQuery.isPending && <Skeleton className="h-24 w-full" />}
        {followUpsQuery.isError && <SectionError onRetry={() => followUpsQuery.refetch()} />}
        {followUpsQuery.data && (
          <FollowUpList
            overdue={followUpsQuery.data.overdue}
            upcoming={followUpsQuery.data.upcoming}
            onOpen={(id) => navigate(`/applications?view=${id}`)}
          />
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-section text-ink">Your pipeline</h2>
        <div className="rounded-panel border border-line bg-surface p-5">
          {summaryQuery.isPending && <Skeleton className="h-28 w-full" />}
          {summaryQuery.isError && <SectionError onRetry={() => summaryQuery.refetch()} />}
          {summaryQuery.data && (
            <StatusTrail
              mode="summary"
              counts={summaryQuery.data.byStatus}
              onSelect={(status) => navigate(`/applications?status=${status}`)}
            />
          )}
        </div>
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-section text-ink">Applications per week</h2>
        <div className="rounded-panel border border-line bg-surface p-5">
          {activityQuery.isPending && <Skeleton className="h-40 w-full" />}
          {activityQuery.isError && <SectionError onRetry={() => activityQuery.refetch()} />}
          {activityQuery.data && <ActivityChart weeks={activityQuery.data.weeks} />}
        </div>
      </section>
    </div>
  );
}
