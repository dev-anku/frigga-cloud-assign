import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { createApp } from '../src/app.js';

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

function listApplications(token, query) {
  return request(app)
    .get('/api/applications')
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

describe('GET /api/applications pagination', () => {
  it('returns paginated results with meta', async () => {
    const token = await register(OWNER);
    for (let index = 1; index <= 5; index += 1) {
      await createApplication(token, { company: `Company ${index}`, role: 'Developer' });
    }

    const firstPage = await listApplications(token, { page: 1, limit: 2 });
    expect(firstPage.status).toBe(200);
    expect(firstPage.body.data.applications).toHaveLength(2);
    expect(firstPage.body.meta).toEqual({ page: 1, limit: 2, total: 5, totalPages: 3 });

    const lastPage = await listApplications(token, { page: 3, limit: 2 });
    expect(lastPage.body.data.applications).toHaveLength(1);
    expect(lastPage.body.meta.page).toBe(3);
  });

  it('uses default page and limit values', async () => {
    const token = await register(OWNER);
    await createApplication(token, { company: 'Acme', role: 'Developer' });

    const res = await listApplications(token);

    expect(res.body.meta).toEqual({ page: 1, limit: 10, total: 1, totalPages: 1 });
  });
});

describe('GET /api/applications filters', () => {
  it('filters by status', async () => {
    const token = await register(OWNER);
    await createApplication(token, { company: 'Acme', role: 'Developer' });
    await createApplication(token, { company: 'Globex', role: 'Developer', status: 'applied' });

    const res = await listApplications(token, { status: 'applied' });

    expect(res.body.data.applications).toHaveLength(1);
    expect(res.body.data.applications[0].company).toBe('Globex');
    expect(res.body.meta.total).toBe(1);
  });

  it('searches company and role case-insensitively', async () => {
    const token = await register(OWNER);
    await createApplication(token, { company: 'Acme Corp', role: 'Backend Engineer' });
    await createApplication(token, { company: 'Globex', role: 'Frontend Developer' });

    const byCompany = await listApplications(token, { search: 'ACME' });
    expect(byCompany.body.data.applications).toHaveLength(1);
    expect(byCompany.body.data.applications[0].company).toBe('Acme Corp');

    const byRole = await listApplications(token, { search: 'developer' });
    expect(byRole.body.data.applications).toHaveLength(1);
    expect(byRole.body.data.applications[0].company).toBe('Globex');
  });

  it('treats search input as a literal string, not a regex', async () => {
    const token = await register(OWNER);
    await createApplication(token, { company: 'Acme.Inc', role: 'Developer' });
    await createApplication(token, { company: 'AcmeXInc', role: 'Developer' });

    const res = await listApplications(token, { search: 'Acme.Inc' });

    expect(res.body.data.applications).toHaveLength(1);
    expect(res.body.data.applications[0].company).toBe('Acme.Inc');
  });
});

describe('GET /api/applications sorting', () => {
  it('sorts ascending and descending by an allowed field', async () => {
    const token = await register(OWNER);
    await createApplication(token, { company: 'Zeta', role: 'Developer' });
    await createApplication(token, { company: 'Alpha', role: 'Developer' });

    const ascending = await listApplications(token, { sort: 'company' });
    expect(ascending.body.data.applications[0].company).toBe('Alpha');

    const descending = await listApplications(token, { sort: '-company' });
    expect(descending.body.data.applications[0].company).toBe('Zeta');
  });

  it('places applications without a follow-up date last when sorting ascending', async () => {
    const token = await register(OWNER);
    await createApplication(token, {
      company: 'Dated',
      role: 'Developer',
      followUpDate: '2026-01-20',
    });
    await createApplication(token, { company: 'Undated 1', role: 'Developer' });
    await createApplication(token, { company: 'Undated 2', role: 'Developer' });

    const res = await listApplications(token, { sort: 'followUpDate' });

    expect(res.status).toBe(200);
    expect(res.body.data.applications[0].company).toBe('Dated');
    expect(
      res.body.data.applications.slice(1).every((application) => !application.followUpDate),
    ).toBe(true);
    expect(res.body.data.applications[0]).not.toHaveProperty('__v');
  });
});

describe('GET /api/applications query validation', () => {
  it.each([
    [{ page: 0 }, 'page'],
    [{ limit: 101 }, 'limit'],
    [{ limit: 'abc' }, 'limit'],
    [{ status: 'hired' }, 'status'],
    [{ sort: 'passwordHash' }, 'sort'],
  ])('rejects invalid query %o', async (query, field) => {
    const token = await register(OWNER);

    const res = await listApplications(token, query);

    expect(res.status).toBe(400);
    expect(res.body.errors.some((error) => error.field === field)).toBe(true);
  });
});

describe('GET /api/applications ownership', () => {
  it("only counts and returns the authenticated user's applications", async () => {
    const ownerToken = await register(OWNER);
    const otherToken = await register(OTHER);
    for (let index = 1; index <= 3; index += 1) {
      await createApplication(ownerToken, { company: `Owner ${index}`, role: 'Developer' });
    }
    await createApplication(otherToken, { company: 'Other 1', role: 'Developer' });
    await createApplication(otherToken, { company: 'Other 2', role: 'Developer' });

    const res = await listApplications(ownerToken);

    expect(res.body.data.applications).toHaveLength(3);
    expect(res.body.meta.total).toBe(3);
  });

  it('requires authentication', async () => {
    const res = await request(app).get('/api/applications');

    expect(res.status).toBe(401);
  });
});
