process.env.NODE_ENV = 'test';

const request = require('supertest');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const createApp = require('../src/app');

/** Minimal in-memory stand-in for the mysql2 pool: records every query and returns scripted results. */
function fakeDb(handler = () => [[], []]) {
  const calls = [];
  return {
    calls,
    execute: async (sql, params = []) => {
      calls.push({ sql, params });
      return handler(sql, params);
    },
  };
}

const adminToken = () => `Bearer ${jwt.sign({ sub: 1, email: 'admin@test.com' }, 'test-secret')}`;

describe('admin login', () => {
  it('returns a JWT for valid credentials and never exposes the admin record', async () => {
    const hash = await bcrypt.hash('Secret123', 4);
    const db = fakeDb(() => [[{ id: 1, adress: 'admin@test.com', mdps: hash }], []]);

    const res = await request(createApp({ db }))
      .post('/admin/login')
      .send({ adress: 'Admin@Test.com', mdps: 'Secret123' });

    expect(res.status).toBe(200);
    expect(jwt.verify(res.body.token, 'test-secret').email).toBe('admin@test.com');
    expect(JSON.stringify(res.body)).not.toContain(hash);
  });

  it('rejects a wrong password with 401', async () => {
    const hash = await bcrypt.hash('Secret123', 4);
    const db = fakeDb(() => [[{ id: 1, adress: 'admin@test.com', mdps: hash }], []]);

    const res = await request(createApp({ db })).post('/admin/login').send({ adress: 'admin@test.com', mdps: 'nope' });

    expect(res.status).toBe(401);
  });

  it('no longer lists admins (old GET /admin leaked passwords)', async () => {
    const res = await request(createApp({ db: fakeDb() })).get('/admin');
    expect(res.status).toBe(404);
  });
});

describe('authorization', () => {
  it.each(['/user', '/eval', '/quest', '/user/1'])('GET %s requires an admin token', async (url) => {
    const res = await request(createApp({ db: fakeDb() })).get(url);
    expect(res.status).toBe(401);
  });

  it('rejects a forged token', async () => {
    const forged = jwt.sign({ sub: 1 }, 'another-secret');
    const res = await request(createApp({ db: fakeDb() })).get('/user').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('returns an empty list instead of hanging when there is no data', async () => {
    const res = await request(createApp({ db: fakeDb() })).get('/eval').set('Authorization', adminToken());
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });
});

describe('SQL injection protection', () => {
  it('passes user input as prepared-statement parameters, never inside the SQL', async () => {
    const db = fakeDb(() => [{ insertId: 7 }, []]);
    const payload = "x'); DROP TABLE user; --";

    const res = await request(createApp({ db }))
      .post('/quest')
      .send({ text_nom: payload, email: 'contact@company.com', text_sug: 'RAS' });

    expect(res.status).toBe(201);
    expect(db.calls[0].sql).not.toContain('DROP TABLE');
    expect(db.calls[0].params).toContain(payload);
  });

  it('rejects a non-numeric id before reaching the database', async () => {
    const db = fakeDb();
    const res = await request(createApp({ db })).delete('/user/1%20OR%201=1').set('Authorization', adminToken());

    expect(res.status).toBe(400);
    expect(db.calls).toHaveLength(0);
  });
});

describe('validation & bug fixes', () => {
  it('rejects a score outside 0..20', async () => {
    const res = await request(createApp({ db: fakeDb() })).post('/eval').send({ note: 25 });
    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe('note');
  });

  it('rejects an internship whose end date is before its start date', async () => {
    const res = await request(createApp({ db: fakeDb() }))
      .post('/user')
      .send({ Intitule: 'Stage', Nomf: 'Ali', date: '2026-07-01', datef: '2026-06-01' });
    expect(res.status).toBe(400);
  });

  it('deleting an evaluation deletes from the eval table (it used to delete a user)', async () => {
    const db = fakeDb(() => [{ affectedRows: 1 }, []]);
    const res = await request(createApp({ db })).delete('/eval/3').set('Authorization', adminToken());

    expect(res.status).toBe(200);
    expect(db.calls[0]).toEqual({ sql: 'DELETE FROM eval WHERE id = ?', params: [3] });
  });

  it('hides database errors from the client', async () => {
    const db = fakeDb(() => { throw new Error('ER_ACCESS_DENIED_ERROR: secret details'); });
    jest.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(createApp({ db })).get('/quest').set('Authorization', adminToken());

    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain('secret details');
  });
});
