import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { Skeleton } from '../components/ui/Skeleton.jsx';
import { getActivity, getFollowUps, getSummary } from '../api/dashboard.js';
import { ActivityChart } from '../features/dashboard/ActivityChart.jsx';
import { DashboardStats } from '../features/dashboard/DashboardStats.jsx';
import { FollowUpList } from '../features/dashboard/FollowUpList.jsx';
import { PipelineBreakdown } from '../features/dashboard/PipelineBreakdown.jsx';
import { useAuth } from '../context/auth-context.js';
import { cn } from '../lib/cn.js';
import { dashboardKeys } from '../lib/queryKeys.js';

const dateFormatter = new Intl.DateTimeFormat(undefined, {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
});

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function SectionHeading({ id, title, detail }) {
  return (
    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
      <div className="flex items-center gap-2">
        <h2 id={id} className="text-section text-ink">
          {title}
        </h2>
        {detail && (
          <span className="rounded-full border border-line bg-surface px-2 py-0.5 text-meta tabular-nums text-muted">
            {detail}
          </span>
        )}
      </div>
    </div>
  );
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

function MiniStat({ label, value }) {
  return (
    <div>
      <dt className="text-meta text-muted">{label}</dt>
      <dd className="mt-0.5 text-label font-semibold tabular-nums text-ink">{value ?? '—'}</dd>
    </div>
  );
}

function RateRow({ label, percentage, barClass }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-body text-ink">{label}</dt>
        <dd className="text-label font-semibold tabular-nums text-ink">
          {percentage == null ? '—' : `${percentage}%`}
        </dd>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
        <div
          className={cn('h-full rounded-full', barClass)}
          style={{ width: `${percentage ?? 0}%` }}
        />
      </div>
    </div>
  );
}

export function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.trim().split(/\s+/)[0] ?? '';
  const todayLabel = dateFormatter.format(new Date());

  const summaryQuery = useQuery({ queryKey: dashboardKeys.summary, queryFn: getSummary });
  const activityQuery = useQuery({
    queryKey: dashboardKeys.activity(8),
    queryFn: () => getActivity({ weeks: 8 }),
  });
  const followUpsQuery = useQuery({
    queryKey: dashboardKeys.followUps,
    queryFn: getFollowUps,
  });

  const weeks = activityQuery.data?.weeks ?? [];
  const activityTotal = weeks.reduce((sum, week) => sum + week.count, 0);
  const thisWeek = weeks.length ? weeks[weeks.length - 1].count : null;
  const lastWeek = weeks.length > 1 ? weeks[weeks.length - 2].count : null;
  const weeklyAverage = weeks.length ? (activityTotal / weeks.length).toFixed(1) : null;

  const byStatus = summaryQuery.data?.byStatus ?? {};
  const total = summaryQuery.data?.total ?? 0;
  const active = total - (byStatus.rejected ?? 0);
  const interviewReachRate =
    total > 0
      ? Math.round((((byStatus.interview ?? 0) + (byStatus.offer ?? 0)) / total) * 100)
      : null;
  const offerRate = total > 0 ? Math.round(((byStatus.offer ?? 0) / total) * 100) : null;
  const activeRate = total > 0 ? Math.round((active / total) * 100) : null;

  const overdue = followUpsQuery.data?.overdue ?? [];
  const upcoming = followUpsQuery.data?.upcoming ?? [];
  const overdueTotal = followUpsQuery.data?.totals?.overdue ?? overdue.length;
  const upcomingTotal = followUpsQuery.data?.totals?.upcoming ?? upcoming.length;
  const hasFollowUps = Boolean(followUpsQuery.data);

  let subtitle = "Here's a snapshot of your job search.";
  if (hasFollowUps) {
    if (overdueTotal > 0) {
      subtitle = `You have ${overdueTotal} overdue follow-up${
        overdueTotal === 1 ? '' : 's'
      }. Start there.`;
    } else if (upcomingTotal > 0) {
      subtitle = `${upcomingTotal} follow-up${
        upcomingTotal === 1 ? '' : 's'
      } coming up in the next 7 days.`;
    } else {
      subtitle = "You're all caught up. Keep the momentum going.";
    }
  }

  return (
    <div>
      <header className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-meta font-medium uppercase tracking-wide text-muted">{todayLabel}</p>
          <h1 className="mt-2 text-page text-ink">
            {getGreeting()}
            {firstName ? `, ${firstName}` : ''}
          </h1>
          <p className="mt-2 max-w-2xl text-body text-muted">{subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => navigate('/applications')}>
            View applications
          </Button>
          <Button onClick={() => navigate('/applications?new=1')}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add application
          </Button>
        </div>
      </header>

      <div className="mt-8">
        {summaryQuery.isPending ? (
          <Skeleton className="h-28 w-full" />
        ) : (
          <DashboardStats
            summary={summaryQuery.data}
            weeks={activityQuery.data?.weeks}
            followUps={followUpsQuery.data}
          />
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <div className="space-y-6 lg:col-span-3">
          <section aria-labelledby="attention-heading">
            <SectionHeading
              id="attention-heading"
              title="Needs your attention"
              detail={hasFollowUps ? `${overdueTotal} overdue · ${upcomingTotal} upcoming` : null}
            />
            {followUpsQuery.isPending && <Skeleton className="h-32 w-full" />}
            {followUpsQuery.isError && <SectionError onRetry={() => followUpsQuery.refetch()} />}
            {followUpsQuery.data && (
              <FollowUpList
                overdue={followUpsQuery.data.overdue}
                upcoming={followUpsQuery.data.upcoming}
                totalOverdue={overdueTotal}
                totalUpcoming={upcomingTotal}
                onOpen={(id) => navigate(`/applications?view=${id}`)}
              />
            )}
          </section>

          {summaryQuery.isPending && <Skeleton className="h-72 w-full" />}
          {summaryQuery.isError && <SectionError onRetry={() => summaryQuery.refetch()} />}
          {summaryQuery.data && (
            <PipelineBreakdown
              byStatus={summaryQuery.data.byStatus}
              total={summaryQuery.data.total}
            />
          )}
        </div>

        <div className="space-y-6 lg:col-span-2">
          <section aria-labelledby="activity-heading">
            <SectionHeading id="activity-heading" title="Application activity" />
            <div className="rounded-panel border border-line bg-surface p-4">
              {activityQuery.isPending && <Skeleton className="h-44 w-full" />}
              {activityQuery.isError && <SectionError onRetry={() => activityQuery.refetch()} />}
              {activityQuery.data && (
                <>
                  <ActivityChart weeks={activityQuery.data.weeks} />
                  <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-line pt-4">
                    <MiniStat label="This week" value={thisWeek} />
                    <MiniStat label="Last week" value={lastWeek} />
                    <MiniStat label="8-week avg" value={weeklyAverage} />
                  </dl>
                </>
              )}
            </div>
          </section>

          <section aria-labelledby="glance-heading">
            <SectionHeading id="glance-heading" title="At a glance" />
            <div className="rounded-panel border border-line bg-surface p-4">
              <dl className="space-y-4">
                <RateRow label="Still active" percentage={activeRate} barClass="bg-pine" />
                <RateRow
                  label="Reached interview"
                  percentage={interviewReachRate}
                  barClass="bg-status-interview"
                />
                <RateRow label="Offer rate" percentage={offerRate} barClass="bg-status-offer" />
              </dl>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
