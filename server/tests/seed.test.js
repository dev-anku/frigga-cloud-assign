import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';
import { Application } from '../src/models/application.model.js';
import { User } from '../src/models/user.model.js';
import { DEMO_APPLICATIONS, DEMO_USER, seedDemoData } from '../src/scripts/seed.js';

let mongo;
const app = createApp();
const DAY_MS = 24 * 60 * 60 * 1000;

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

describe('seedDemoData', () => {
  it('creates a demo account whose data powers the dashboard and list', async () => {
    const { applications } = await seedDemoData();

    expect(applications).toHaveLength(DEMO_APPLICATIONS.length);
    expect(await User.countDocuments()).toBe(1);

    const login = await request(app).post('/api/auth/login').send({
      email: DEMO_USER.email,
      password: DEMO_USER.password,
    });
    expect(login.status).toBe(200);
    const token = login.body.data.token;

    const list = await request(app)
      .get('/api/applications')
      .query({ limit: 50 })
      .set('Authorization', `Bearer ${token}`);

    expect(list.status).toBe(200);
    expect(list.body.meta.total).toBe(DEMO_APPLICATIONS.length);

    const razorpay = list.body.data.applications.find((item) => item.company === 'Razorpay');
    expect(razorpay.status).toBe('interview');
    expect(razorpay.statusHistory).toHaveLength(3);
    expect(razorpay.appliedDate).toMatch(/T00:00:00\.000Z$/);
    expect(new Date(razorpay.createdAt).getTime()).toBeLessThan(Date.now() - 30 * DAY_MS);

    const followUps = await request(app)
      .get('/api/dashboard/followups')
      .set('Authorization', `Bearer ${token}`);

    expect(followUps.status).toBe(200);
    expect(followUps.body.data.totals).toEqual({ upcoming: 6, overdue: 5 });
    expect(followUps.body.data.overdue).toHaveLength(5);
    expect(followUps.body.data.upcoming).toHaveLength(6);
  });

  it('is safe to rerun without creating duplicate demo records', async () => {
    const first = await seedDemoData();
    const second = await seedDemoData();

    expect(await User.countDocuments()).toBe(1);
    expect(await Application.countDocuments()).toBe(DEMO_APPLICATIONS.length);
    expect(second.user._id).not.toEqual(first.user._id);
  });
});
