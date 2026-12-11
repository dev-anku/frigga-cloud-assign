import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Application } from '../src/models/application.model.js';
import { addDaysUTC, addWeeksUTC, startOfDayUTC, startOfWeekUTC } from '../src/utils/date.js';

let mongo;
const app = createApp();

const OWNER = { name: 'Owner', email: 'owner@example.com', password: 'password123' };
const OTHER = { name: 'Other', email: 'other@example.com', password: 'password123' };

async function register(user) {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.data.token;
}

function withAuth(token) {
  return { Authorization: `Bearer ${token}` };
}

async function createApplication(token, payload) {
  const res = await request(app).post('/api/applications').set(withAuth(token)).send(payload);
  return res.body.data.application;
}

function getDashboard(token, path, query) {
  return request(app)
    .get(`/api/dashboard/${path}`)
    .query(query ?? {})
    .set(withAuth(token));
}

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});

beforeEach(async () => {
  await mongoose.connection.db.dropDatabase();
});

describe('GET /api/dashboard/summary', () => {
  it('returns totals and a count for every status', async () => {
    const token = await register(OWNER);
    await createApplication(token, { company: 'A', role: 'Developer' });
    await createApplication(token, { company: 'B', role: 'Developer', status: 'applied' });
    await createApplication(token, { company: 'C', role: 'Developer', status: 'interview' });
    await createApplication(token, { company: 'D', role: 'Developer', status: 'offer' });
    await createApplication(token, { company: 'E', role: 'Developer', status: 'rejected' });
    await createApplication(token, { company: 'F', role: 'Developer', status: 'rejected' });

    const res = await getDashboard(token, 'summary');

    expect(res.status).toBe(200);
    expect(res.body.data.total).toBe(6);
    expect(res.body.data.byStatus).toEqual({
      wishlist: 1,
      applied: 1,
      interview: 1,
      offer: 1,
      rejected: 2,
    });
  });

  it("excludes other users' applications", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    await createApplication(ownerToken, { company: 'A', role: 'Developer' });
    await createApplication(otherToken, { company: 'B', role: 'Developer', status: 'rejected' });

    const res = await getDashboard(ownerToken, 'summary');

    expect(res.body.data.total).toBe(1);
    expect(res.body.data.byStatus.rejected).toBe(0);
  });
});

describe('GET /api/dashboard/activity', () => {
  it('buckets applications by week and fills empty weeks', async () => {
    const token = await register(OWNER);
    const ids = [];
    for (let index = 0; index < 5; index += 1) {
      const application = await createApplication(token, {
        company: `Company ${index}`,
        role: 'Developer',
      });
      ids.push(application._id);
    }

    const previousWeekStart = addWeeksUTC(startOfWeekUTC(new Date()), -1);
    for (const id of ids.slice(0, 2)) {
      await Application.collection.updateOne(
        { _id: new mongoose.Types.ObjectId(id) },
        { $set: { createdAt: previousWeekStart } },
      );
    }

    const res = await getDashboard(token, 'activity', { weeks: 4 });

    expect(res.status).toBe(200);
    expect(res.body.data.weeks).toHaveLength(4);
    expect(res.body.data.weeks.reduce((sum, week) => sum + week.count, 0)).toBe(5);
    expect(res.body.data.weeks.at(-1).count).toBe(3);
    expect(res.body.data.weeks.at(-2).count).toBe(2);
  });

  it('validates the weeks parameter', async () => {
    const token = await register(OWNER);

    const res = await getDashboard(token, 'activity', { weeks: 0 });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((error) => error.field === 'weeks')).toBe(true);
  });
});

describe('GET /api/dashboard/followups', () => {
  it('returns upcoming and overdue follow-ups while excluding far and rejected ones', async () => {
    const token = await register(OWNER);
    const otherToken = await register(OTHER);
    const today = startOfDayUTC(new Date());

    await createApplication(token, {
      company: 'Overdue Co',
      role: 'Developer',
      followUpDate: addDaysUTC(today, -2).toISOString(),
    });
    await createApplication(token, {
      company: 'Upcoming Co',
      role: 'Developer',
      followUpDate: addDaysUTC(today, 2).toISOString(),
    });
    await createApplication(token, {
      company: 'Far Co',
      role: 'Developer',
      followUpDate: addDaysUTC(today, 30).toISOString(),
    });
    await createApplication(token, {
      company: 'Rejected Co',
      role: 'Developer',
      status: 'rejected',
      followUpDate: addDaysUTC(today, -2).toISOString(),
    });
    await createApplication(otherToken, {
      company: 'Other Co',
      role: 'Developer',
      followUpDate: addDaysUTC(today, -2).toISOString(),
    });

    const res = await getDashboard(token, 'followups');

    expect(res.status).toBe(200);
    expect(res.body.data.overdue).toHaveLength(1);
    expect(res.body.data.overdue[0].company).toBe('Overdue Co');
    expect(res.body.data.upcoming).toHaveLength(1);
    expect(res.body.data.upcoming[0].company).toBe('Upcoming Co');
    expect(res.body.data.totals).toEqual({ overdue: 1, upcoming: 1 });
  });

  it('caps the preview lists at 10 but reports full totals', async () => {
    const token = await register(OWNER);
    const today = startOfDayUTC(new Date());

    await Promise.all(
      Array.from({ length: 12 }, (_, index) =>
        createApplication(token, {
          company: `Overdue ${index}`,
          role: 'Developer',
          followUpDate: addDaysUTC(today, -1).toISOString(),
        }),
      ),
    );

    const res = await getDashboard(token, 'followups');

    expect(res.status).toBe(200);
    expect(res.body.data.overdue).toHaveLength(10);
    expect(res.body.data.upcoming).toHaveLength(0);
    expect(res.body.data.totals).toEqual({ overdue: 12, upcoming: 0 });
  });
});

describe('GET /api/dashboard authentication', () => {
  it.each(['summary', 'activity', 'followups'])('requires auth for %s', async (path) => {
    const res = await request(app).get(`/api/dashboard/${path}`);

    expect(res.status).toBe(401);
  });
});
