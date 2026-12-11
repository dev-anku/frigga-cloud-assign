import { Award, BriefcaseBusiness, CalendarClock, MessagesSquare, TrendingUp } from 'lucide-react';
import { cn } from '../../lib/cn.js';

const TONES = {
  default: 'bg-paper text-pine',
  interview: 'bg-status-interview/10 text-status-interview',
  offer: 'bg-status-offer/10 text-status-offer',
  attention: 'bg-danger/10 text-danger',
};

function StatCard({ icon: Icon, label, value, hint, tone = 'default' }) {
  return (
    <div className="rounded-panel border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-meta text-muted">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink">{value ?? '—'}</p>
        </div>
        <span
          className={cn(
            'flex h-9 w-9 shrink-0 items-center justify-center rounded-control',
            TONES[tone] ?? TONES.default,
          )}
          aria-hidden="true"
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <p className="mt-2 text-meta text-muted">{hint ?? '\u00a0'}</p>
    </div>
  );
}

export function DashboardStats({ summary, weeks, followUps }) {
  const byStatus = summary?.byStatus ?? {};
  const total = summary?.total;
  const rejected = byStatus.rejected ?? 0;
  const active = summary ? summary.total - rejected : null;
  const overdue = followUps?.totals?.overdue ?? followUps?.overdue?.length ?? null;
  const upcoming = followUps?.totals?.upcoming ?? followUps?.upcoming?.length ?? null;
  const attention = overdue == null || upcoming == null ? null : overdue + upcoming;
  const thisWeek = weeks?.length ? weeks[weeks.length - 1].count : null;
  const lastWeek = weeks?.length > 1 ? weeks[weeks.length - 2].count : null;

  return (
    <section aria-label="Application overview">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard
          icon={BriefcaseBusiness}
          label="Total applications"
          value={total}
          hint={summary ? `${active} active · ${rejected} closed` : undefined}
        />
        <StatCard
          icon={CalendarClock}
          label="Needs follow-up"
          value={attention}
          tone={overdue ? 'attention' : 'default'}
          hint={attention == null ? undefined : `${overdue} overdue · ${upcoming} upcoming`}
        />
        <StatCard
          icon={MessagesSquare}
          label="Interviewing"
          value={byStatus.interview}
          tone="interview"
          hint="In active conversation"
        />
        <StatCard
          icon={Award}
          label="Offers"
          value={byStatus.offer}
          tone="offer"
          hint={byStatus.offer ? 'Congratulations!' : 'Keep going'}
        />
        <StatCard
          icon={TrendingUp}
          label="Added this week"
          value={thisWeek}
          hint={thisWeek == null || lastWeek == null ? undefined : `${lastWeek} last week`}
        />
      </div>
    </section>
  );
}
