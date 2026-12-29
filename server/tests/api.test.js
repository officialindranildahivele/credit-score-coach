// API tests: each one sends a real request to the app, with a pretend database (a mock) behind it.
jest.mock('../db', () => ({ query: jest.fn(), connect: jest.fn() }));
process.env.JWT_SECRET = 'only-for-tests';

const jwt = require('jsonwebtoken');
const request = require('supertest');
const app = require('../app');
const pool = require('../db');

const loginAs = (userId) => `Bearer ${jwt.sign({ userId }, process.env.JWT_SECRET)}`;

beforeEach(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {}); // keeps expected errors out of the test output
  pool.query.mockReset().mockResolvedValue({ rows: [] });    // the pretend database is empty
});

describe('who can see what', () => {
  test('no login: refused', async () => {
    const res = await request(app).get('/api/report');
    expect(res.status).toBe(401);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('a token made with another secret: refused', async () => {
    const fake = jwt.sign({ userId: 1 }, 'a guess');
    const res = await request(app).get('/api/report').set('Authorization', `Bearer ${fake}`);
    expect(res.status).toBe(401);
  });

  test('the user ID comes from the token, never from the request', async () => {
    // User 1 is logged in and asks for user 2.
    await request(app).get('/api/profile?userId=2').set('Authorization', loginAs(1));
    expect(pool.query).toHaveBeenCalledWith(expect.any(String), [1]);
  });

  test('an unknown email gets the same answer as a wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'nobody@example.com', password: 'blue-train-7' });
    expect(res.status).toBe(401);
    expect(res.body).toEqual({ error: 'Wrong email or password' });
  });
});

describe('bad input never reaches the database', () => {
  test('a card balance below zero', async () => {
    const res = await request(app)
      .put('/api/profile')
      .set('Authorization', loginAs(1))
      .send({ cardLimit: 200000, cardBalance: -5 });
    expect(res.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

    test('a score of 1000', async () => {
    const res = await request(app)
      .post('/api/checkins')
      .set('Authorization', loginAs(1))
      .send({ score: 1000 });
    expect(res.status).toBe(400);
    expect(pool.query).not.toHaveBeenCalled();
  });

  test('broken JSON', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(res.status).toBe(400);
  });
});

describe('when something fails', () => {
  test('the user sees a simple message, never the details', async () => {
    pool.query.mockRejectedValue(new Error('password for user postgres is wrong'));
    const res = await request(app).get('/api/profile').set('Authorization', loginAs(1));
    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Something went wrong' });
  });

  test('the demo: if one step fails, every step is undone', async () => {
    const db = {
      release: jest.fn(),
      query: jest.fn(async (sql) => {
        if (sql.includes('INSERT INTO home_loans')) throw new Error('the database stopped');
        return { rows: [{ id: 7 }] };
      }),
    };
    pool.connect.mockResolvedValue(db);

    const res = await request(app).post('/api/auth/demo');
    const steps = db.query.mock.calls.map(([sql]) => sql);
    expect(res.status).toBe(500);
    expect(steps.at(-1)).toBe('ROLLBACK');
    expect(steps).not.toContain('COMMIT');
    expect(db.release).toHaveBeenCalled();
  });

  test('an address that does not exist', async () => {
    const res = await request(app).get('/api/nothing-here');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Not found' });
  });
});
