import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

let mongo;
const app = createApp();

const OWNER = { name: 'Owner', email: 'owner@example.com', password: 'password123' };
const OTHER = { name: 'Other', email: 'other@example.com', password: 'password123' };

const VALID_APPLICATION = {
  company: 'Acme Corp',
  role: 'Frontend Developer',
  location: 'Remote',
  jobLink: 'https://acme.example/jobs/1',
  salaryMin: 60000,
  salaryMax: 90000,
  notes: 'Referred by Sam',
};

async function register(user) {
  const res = await request(app).post('/api/auth/register').send(user);
  return res.body.data.token;
}

function withAuth(token) {
  return { Authorization: `Bearer ${token}` };
}

function createApplication(token, payload = VALID_APPLICATION) {
  return request(app).post('/api/applications').set(withAuth(token)).send(payload);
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

describe('POST /api/applications', () => {
  it('creates an application with default wishlist status and initial history', async () => {
    const token = await register(OWNER);
    const res = await createApplication(token);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const { application } = res.body.data;
    expect(application.company).toBe(VALID_APPLICATION.company);
    expect(application.role).toBe(VALID_APPLICATION.role);
    expect(application.status).toBe('wishlist');
    expect(application.statusHistory).toHaveLength(1);
    expect(application.statusHistory[0].status).toBe('wishlist');
    expect(application.userId).toBeTypeOf('string');
  });

  it('requires authentication', async () => {
    const res = await request(app).post('/api/applications').send(VALID_APPLICATION);

    expect(res.status).toBe(401);
  });

  it('rejects missing required fields', async () => {
    const token = await register(OWNER);
    const res = await request(app)
      .post('/api/applications')
      .set(withAuth(token))
      .send({ company: 'Acme Corp' });

    expect(res.status).toBe(400);
    expect(res.body.errors.some((error) => error.field === 'role')).toBe(true);
  });

  it('rejects an invalid salary range', async () => {
    const token = await register(OWNER);
    const res = await createApplication(token, {
      ...VALID_APPLICATION,
      salaryMin: 90000,
      salaryMax: 60000,
    });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('salaryMax');
  });

  it('normalizes date-only fields to UTC midnight', async () => {
    const token = await register(OWNER);
    const res = await createApplication(token, {
      ...VALID_APPLICATION,
      appliedDate: '2026-02-10T18:45:00.000Z',
      followUpDate: '2026-02-20T09:30:00.000Z',
    });

    expect(res.status).toBe(201);
    expect(res.body.data.application.appliedDate).toBe('2026-02-10T00:00:00.000Z');
    expect(res.body.data.application.followUpDate).toBe('2026-02-20T00:00:00.000Z');
  });
});

describe('GET /api/applications', () => {
  it("lists only the authenticated user's applications", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    await createApplication(ownerToken);
    await createApplication(otherToken);

    const res = await request(app).get('/api/applications').set(withAuth(ownerToken));

    expect(res.status).toBe(200);
    expect(res.body.data.applications).toHaveLength(1);
    expect(res.body.data.applications[0].company).toBe(VALID_APPLICATION.company);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/applications');

    expect(res.status).toBe(401);
  });
});

describe('GET /api/applications/:id', () => {
  it('returns an application owned by the user', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const res = await request(app).get(`/api/applications/${id}`).set(withAuth(token));

    expect(res.status).toBe(200);
    expect(res.body.data.application._id).toBe(id);
  });

  it("returns 404 for another user's application", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    const created = await createApplication(ownerToken);
    const id = created.body.data.application._id;

    const res = await request(app).get(`/api/applications/${id}`).set(withAuth(otherToken));

    expect(res.status).toBe(404);
  });

  it('returns 404 for an unknown id', async () => {
    const token = await register(OWNER);
    const id = new mongoose.Types.ObjectId().toString();

    const res = await request(app).get(`/api/applications/${id}`).set(withAuth(token));

    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/applications/:id', () => {
  it('updates editable fields', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const res = await request(app)
      .patch(`/api/applications/${id}`)
      .set(withAuth(token))
      .send({ role: 'Senior Frontend Developer', followUpDate: '2026-01-15T16:30:00.000Z' });

    expect(res.status).toBe(200);
    expect(res.body.data.application.role).toBe('Senior Frontend Developer');
    expect(res.body.data.application.followUpDate).toBe('2026-01-15T00:00:00.000Z');
  });

  it('clears optional fields when they are null', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const res = await request(app).patch(`/api/applications/${id}`).set(withAuth(token)).send({
      location: null,
      jobLink: null,
      salaryMin: null,
      salaryMax: null,
      notes: null,
    });

    expect(res.status).toBe(200);
    const updated = res.body.data.application;
    expect(updated.location ?? null).toBeNull();
    expect(updated.jobLink ?? null).toBeNull();
    expect(updated.salaryMin ?? null).toBeNull();
    expect(updated.salaryMax ?? null).toBeNull();
    expect(updated.notes ?? null).toBeNull();
  });

  it('allows clearing salaryMax while raising salaryMin', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const res = await request(app)
      .patch(`/api/applications/${id}`)
      .set(withAuth(token))
      .send({ salaryMin: 120000, salaryMax: null });

    expect(res.status).toBe(200);
    expect(res.body.data.application.salaryMin).toBe(120000);
    expect(res.body.data.application.salaryMax ?? null).toBeNull();
  });

  it('rejects status changes through the update endpoint', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const res = await request(app)
      .patch(`/api/applications/${id}`)
      .set(withAuth(token))
      .send({ status: 'offer' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Validation failed');
    expect(res.body.errors[0].message).toContain('status endpoint');

    const getRes = await request(app).get(`/api/applications/${id}`).set(withAuth(token));
    expect(getRes.body.data.application.status).toBe('wishlist');
  });

  it('rejects a salary range that becomes invalid after merging', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const res = await request(app)
      .patch(`/api/applications/${id}`)
      .set(withAuth(token))
      .send({ salaryMax: 1000 });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('salaryMax');
  });

  it("cannot update another user's application", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    const created = await createApplication(ownerToken);
    const id = created.body.data.application._id;

    const res = await request(app)
      .patch(`/api/applications/${id}`)
      .set(withAuth(otherToken))
      .send({ company: 'Hijacked' });

    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/applications/:id', () => {
  it('deletes an application owned by the user', async () => {
    const token = await register(OWNER);
    const created = await createApplication(token);
    const id = created.body.data.application._id;

    const deleteRes = await request(app).delete(`/api/applications/${id}`).set(withAuth(token));
    const getRes = await request(app).get(`/api/applications/${id}`).set(withAuth(token));

    expect(deleteRes.status).toBe(200);
    expect(getRes.status).toBe(404);
  });

  it("cannot delete another user's application", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    const created = await createApplication(ownerToken);
    const id = created.body.data.application._id;

    const res = await request(app).delete(`/api/applications/${id}`).set(withAuth(otherToken));

    expect(res.status).toBe(404);
  });
});
