import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let mongo;
const app = createApp();

const OWNER = { name: 'Owner', email: 'owner@example.com', password: 'password123' };
const OTHER = { name: 'Other', email: 'other@example.com', password: 'password123' };

const APPLICATION = {
  company: 'Acme Corp',
  role: 'Frontend Developer',
};

async function register(user) {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.data.token;
}

function withAuth(token) {
  return { Authorization: `Bearer ${token}` };
}

async function createApplication(token) {
  const res = await request(app).post('/api/applications').set(withAuth(token)).send(APPLICATION);
  return res.body.data.application;
}

function changeStatus(token, id, body) {
  return request(app).patch(`/api/applications/${id}/status`).set(withAuth(token)).send(body);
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

describe('PATCH /api/applications/:id/status', () => {
  it('moves wishlist to applied, records history, and stamps appliedDate', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    const res = await changeStatus(token, application._id, { status: 'applied' });

    expect(res.status).toBe(200);
    expect(res.body.data.application.status).toBe('applied');
    expect(new Date(res.body.data.application.appliedDate).toISOString()).toMatch(
      /T00:00:00\.000Z$/,
    );
    expect(res.body.data.application.statusHistory.map((entry) => entry.status)).toEqual([
      'wishlist',
      'applied',
    ]);
  });

  it('supports the full forward pipeline and keeps append-only history', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    for (const status of ['applied', 'interview', 'offer', 'rejected']) {
      const res = await changeStatus(token, application._id, { status });
      expect(res.status).toBe(200);
    }

    const finalRes = await request(app)
      .get(`/api/applications/${application._id}`)
      .set(withAuth(token));

    expect(finalRes.body.data.application.status).toBe('rejected');
    expect(finalRes.body.data.application.statusHistory.map((entry) => entry.status)).toEqual([
      'wishlist',
      'applied',
      'interview',
      'offer',
      'rejected',
    ]);
  });

  it('stores the optional note on the history entry', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    const res = await changeStatus(token, application._id, {
      status: 'applied',
      note: 'Submitted via referral',
    });

    const lastEntry = res.body.data.application.statusHistory.at(-1);
    expect(lastEntry.status).toBe('applied');
    expect(lastEntry.note).toBe('Submitted via referral');
  });

  it('rejects a transition that is not allowed', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    const res = await changeStatus(token, application._id, { status: 'offer' });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('Cannot move');
  });

  it('rejects a transition to the current status', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    const res = await changeStatus(token, application._id, { status: 'wishlist' });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('already');
  });

  it('rejects any transition from the terminal rejected status', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);
    await changeStatus(token, application._id, { status: 'rejected' });

    const res = await changeStatus(token, application._id, { status: 'applied' });

    expect(res.status).toBe(400);
  });

  it('rejects an invalid status value', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    const res = await changeStatus(token, application._id, { status: 'hired' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((error) => error.field === 'status')).toBe(true);
  });

  it("cannot change the status of another user's application", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    const application = await createApplication(ownerToken);

    const res = await changeStatus(otherToken, application._id, { status: 'applied' });

    expect(res.status).toBe(404);
  });

  it('requires authentication', async () => {
    const token = await register(OWNER);
    const application = await createApplication(token);

    const res = await request(app)
      .patch(`/api/applications/${application._id}/status`)
      .send({ status: 'applied' });

    expect(res.status).toBe(401);
  });
});
