import mongoose from 'mongoose';
import { Application } from '../models/application.model.js';
import { APPLICATION_STATUSES } from '../utils/constants.js';
import { addDaysUTC, addWeeksUTC, startOfDayUTC, startOfWeekUTC } from '../utils/date.js';

function toObjectId(userId) {
  return new mongoose.Types.ObjectId(userId);
}

export async function getSummary(userId) {
  const rows = await Application.aggregate([
    { $match: { userId: toObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0]));
  let total = 0;

  for (const row of rows) {
    byStatus[row._id] = row.count;
    total += row.count;
  }

  return { total, byStatus };
}

export async function getActivity(userId, { weeks = 8 } = {}) {
  const currentWeekStart = startOfWeekUTC(new Date());
  const rangeStart = addWeeksUTC(currentWeekStart, -(weeks - 1));

  const rows = await Application.aggregate([
    {
      $match: {
        userId: toObjectId(userId),
        createdAt: { $gte: rangeStart },
      },
    },
    {
      $group: {
        _id: { $dateTrunc: { date: '$createdAt', unit: 'week', startOfWeek: 'monday' } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  const counts = new Map(rows.map((row) => [row._id.toISOString(), row.count]));

  const buckets = [];
  for (let index = 0; index < weeks; index += 1) {
    const weekStart = addWeeksUTC(rangeStart, index);
    buckets.push({
      weekStart: weekStart.toISOString(),
      count: counts.get(weekStart.toISOString()) ?? 0,
    });
  }

  return { weeks: buckets };
}

export async function getFollowUps(userId) {
  const todayStart = startOfDayUTC(new Date());
  const weekAhead = addDaysUTC(todayStart, 7);
  const fields = 'company role status followUpDate';
  const baseFilter = { userId, status: { $ne: 'rejected' } };
  const upcomingFilter = {
    ...baseFilter,
    followUpDate: { $ne: null, $gte: todayStart, $lt: weekAhead },
  };
  const overdueFilter = {
    ...baseFilter,
    followUpDate: { $ne: null, $lt: todayStart },
  };

  const [upcoming, overdue, upcomingTotal, overdueTotal] = await Promise.all([
    Application.find(upcomingFilter).sort({ followUpDate: 1 }).limit(10).select(fields),
    Application.find(overdueFilter).sort({ followUpDate: 1 }).limit(10).select(fields),
    Application.countDocuments(upcomingFilter),
    Application.countDocuments(overdueFilter),
  ]);

  return { upcoming, overdue, totals: { upcoming: upcomingTotal, overdue: overdueTotal } };
}
