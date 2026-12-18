/**
 * Integration tests for the TaskFlow API.
 *
 * These tests run against a real MongoDB instance using a dedicated
 * `taskflow_test` database that is dropped before and after the run.
 * Start MongoDB first, then run `npm test` inside /server.
 */
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/taskflow_test';
process.env.JWT_SECRET = 'taskflow-test-secret-do-not-use-in-production';
process.env.JWT_EXPIRES_IN = '1h';

import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

const { default: app } = await import('../app.js');
const { connectDB, disconnectDB } = await import('../config/db.js');
const { default: User } = await import('../models/User.js');
const { default: Task } = await import('../models/Task.js');

const api = request(app);

const userA = { name: 'Alice Anderson', email: 'alice@example.com', password: 'Password123' };
const userB = { name: 'Bob Brown', email: 'bob@example.com', password: 'Password123' };

const state = {
  tokenA: '',
  tokenB: '',
  tokenC: '',
  userAId: '',
  task1Id: '',
  task2Id: '',
  taskBId: '',
};

const auth = (token) => ({ Authorization: `Bearer ${token}` });

const daysFromNow = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.toISOString();
};

before(async () => {
  await connectDB(process.env.MONGODB_URI);
  await mongoose.connection.dropDatabase();

  const [a, b] = await Promise.all([
    api.post('/api/auth/register').send(userA),
    api.post('/api/auth/register').send(userB),
  ]);

  state.tokenA = a.body.data.token;
  state.tokenB = b.body.data.token;
  state.userAId = a.body.data.user._id;
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await disconnectDB();
});

describe('Authentication', () => {
  it('registers a new user and returns a JWT without the password', async () => {
    const res = await api.post('/api/auth/register').send({
      name: 'Carol Clark',
      email: 'carol@example.com',
      password: 'Secret123',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.email, 'carol@example.com');
    assert.equal(res.body.data.user.password, undefined);
  });

  it('stores passwords as bcrypt hashes', async () => {
    const stored = await User.findOne({ email: userA.email }).select('+password');
    assert.ok(stored.password);
    assert.notEqual(stored.password, userA.password);
    assert.equal(await bcrypt.compare(userA.password, stored.password), true);
  });

  it('rejects a duplicate email with 409', async () => {
    const res = await api.post('/api/auth/register').send(userA);
    assert.equal(res.status, 409);
    assert.match(res.body.message, /already exists/i);
  });

  it('returns field-level validation errors for bad input', async () => {
    const res = await api
      .post('/api/auth/register')
      .send({ name: 'X', email: 'not-an-email', password: '123' });

    assert.equal(res.status, 422);
    assert.equal(res.body.success, false);
    const fields = res.body.details.map((detail) => detail.field);
    assert.ok(fields.includes('name'));
    assert.ok(fields.includes('email'));
    assert.ok(fields.includes('password'));
  });

  it('logs in with valid credentials', async () => {
    const res = await api.post('/api/auth/login').send({
      email: userA.email,
      password: userA.password,
    });

    assert.equal(res.status, 200);
    assert.ok(res.body.data.token);
    assert.equal(res.body.data.user.name, userA.name);
  });

  it('rejects a wrong password with 401', async () => {
    const res = await api
      .post('/api/auth/login')
      .send({ email: userA.email, password: 'WrongPassword' });

    assert.equal(res.status, 401);
    assert.equal(res.body.message, 'Invalid email or password');
  });

  it('returns the current user for GET /api/auth/me', async () => {
    const res = await api.get('/api/auth/me').set(auth(state.tokenA));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, userA.email);
    assert.equal(res.body.data.user.password, undefined);
  });

  it('blocks protected routes without a token', async () => {
    const res = await api.get('/api/auth/me');
    assert.equal(res.status, 401);
  });

  it('blocks protected routes with an invalid token', async () => {
    const res = await api.get('/api/auth/me').set(auth('not-a-real-token'));
    assert.equal(res.status, 401);
  });
});

describe('Tasks CRUD, search, filters and sorting', () => {
  it('creates a task with all fields', async () => {
    const res = await api
      .post('/api/tasks')
      .set(auth(state.tokenA))
      .send({
        title: 'Design landing page',
        description: 'Create the marketing hero and pricing sections.',
        category: 'Work',
        priority: 'High',
        status: 'Pending',
        dueDate: daysFromNow(2),
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.task.title, 'Design landing page');
    assert.equal(res.body.data.task.user, state.userAId);
    state.task1Id = res.body.data.task._id;
  });

  it('creates a task with defaults and a later due date', async () => {
    const res = await api
      .post('/api/tasks')
      .set(auth(state.tokenA))
      .send({
        title: 'Buy groceries',
        description: 'Weekly shopping list.',
        category: 'Personal',
        priority: 'Low',
        status: 'In Progress',
        dueDate: daysFromNow(5),
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.task.priority, 'Low');
    state.task2Id = res.body.data.task._id;
  });

  it('rejects a task without a title', async () => {
    const res = await api
      .post('/api/tasks')
      .set(auth(state.tokenA))
      .send({ description: 'No title provided' });

    assert.equal(res.status, 422);
    assert.equal(res.body.details[0].field, 'title');
  });

  it('rejects an invalid priority', async () => {
    const res = await api
      .post('/api/tasks')
      .set(auth(state.tokenA))
      .send({ title: 'Invalid priority task', priority: 'Urgent' });

    assert.equal(res.status, 422);
    assert.ok(res.body.details.some((detail) => detail.field === 'priority'));
  });

  it('rejects unauthenticated task creation', async () => {
    const res = await api.post('/api/tasks').send({ title: 'No auth task' });
    assert.equal(res.status, 401);
  });

  it('lists only the logged-in user’s tasks', async () => {
    const res = await api.get('/api/tasks').set(auth(state.tokenA));

    assert.equal(res.status, 200);
    assert.equal(res.body.data.tasks.length, 2);
    assert.equal(res.body.data.pagination.total, 2);
    assert.ok(res.body.data.tasks.every((task) => task.user === state.userAId));
  });

  it('searches tasks by title (case-insensitive)', async () => {
    const res = await api.get('/api/tasks?search=LANDING').set(auth(state.tokenA));

    assert.equal(res.status, 200);
    assert.equal(res.body.data.tasks.length, 1);
    assert.equal(res.body.data.tasks[0].title, 'Design landing page');
  });

  it('filters tasks by status and priority', async () => {
    const pending = await api.get('/api/tasks?status=Pending').set(auth(state.tokenA));
    assert.equal(pending.body.data.tasks.length, 1);

    const high = await api.get('/api/tasks?priority=High').set(auth(state.tokenA));
    assert.equal(high.body.data.tasks.length, 1);

    const completed = await api.get('/api/tasks?status=Completed').set(auth(state.tokenA));
    assert.equal(completed.body.data.tasks.length, 0);
  });

  it('sorts tasks by due date ascending', async () => {
    const res = await api
      .get('/api/tasks?sort=dueDate&order=asc')
      .set(auth(state.tokenA));

    assert.equal(res.status, 200);
    assert.equal(res.body.data.tasks[0].title, 'Design landing page');
  });

  it('paginates task results', async () => {
    const res = await api
      .get('/api/tasks?page=2&limit=1')
      .set(auth(state.tokenA));

    assert.equal(res.status, 200);
    assert.equal(res.body.data.tasks.length, 1);
    assert.deepEqual(res.body.data.pagination, {
      page: 2,
      limit: 1,
      total: 2,
      totalPages: 2,
    });
  });

  it('retrieves a single task owned by the user', async () => {
    const res = await api.get(`/api/tasks/${state.task1Id}`).set(auth(state.tokenA));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.task._id, state.task1Id);
  });

  it('returns 400 for a malformed task id', async () => {
    const res = await api.get('/api/tasks/not-a-valid-id').set(auth(state.tokenA));
    assert.equal(res.status, 400);
    assert.match(res.body.message, /invalid/i);
  });

  it('returns 404 for a task that does not exist', async () => {
    const res = await api
      .get(`/api/tasks/${new mongoose.Types.ObjectId()}`)
      .set(auth(state.tokenA));

    assert.equal(res.status, 404);
  });

  it('updates a task', async () => {
    const res = await api
      .put(`/api/tasks/${state.task1Id}`)
      .set(auth(state.tokenA))
      .send({ title: 'Design dashboard', priority: 'Medium' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.task.title, 'Design dashboard');
    assert.equal(res.body.data.task.priority, 'Medium');
  });

  it('changes task status through PATCH /api/tasks/:id/status', async () => {
    const res = await api
      .patch(`/api/tasks/${state.task1Id}/status`)
      .set(auth(state.tokenA))
      .send({ status: 'Completed' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.task.status, 'Completed');
  });

  it('rejects an invalid status value', async () => {
    const res = await api
      .patch(`/api/tasks/${state.task1Id}/status`)
      .set(auth(state.tokenA))
      .send({ status: 'Done' });

    assert.equal(res.status, 422);
  });

  it('deletes a task and then returns 404', async () => {
    const deleted = await api.delete(`/api/tasks/${state.task2Id}`).set(auth(state.tokenA));
    assert.equal(deleted.status, 200);

    const fetched = await api.get(`/api/tasks/${state.task2Id}`).set(auth(state.tokenA));
    assert.equal(fetched.status, 404);
  });
});

describe('Multi-user isolation', () => {
  it('creates a task for the second user', async () => {
    const res = await api
      .post('/api/tasks')
      .set(auth(state.tokenB))
      .send({ title: 'Bob private task', category: 'Work' });

    assert.equal(res.status, 201);
    state.taskBId = res.body.data.task._id;
  });

  it('does not leak another user’s task into the list', async () => {
    const res = await api.get('/api/tasks').set(auth(state.tokenA));
    assert.equal(res.body.data.tasks.length, 1);
    assert.ok(res.body.data.tasks.every((task) => task._id !== state.taskBId));
  });

  it('returns 404 when reading another user’s task', async () => {
    const res = await api.get(`/api/tasks/${state.taskBId}`).set(auth(state.tokenA));
    assert.equal(res.status, 404);
  });

  it('returns 404 when updating another user’s task', async () => {
    const res = await api
      .put(`/api/tasks/${state.taskBId}`)
      .set(auth(state.tokenA))
      .send({ title: 'Hijacked title' });

    assert.equal(res.status, 404);
  });

  it('returns 404 when deleting another user’s task', async () => {
    const res = await api.delete(`/api/tasks/${state.taskBId}`).set(auth(state.tokenA));
    assert.equal(res.status, 404);
  });

  it('keeps the other user’s task intact', async () => {
    const res = await api.get(`/api/tasks/${state.taskBId}`).set(auth(state.tokenB));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.task.title, 'Bob private task');
  });
});

describe('Dashboard statistics', () => {
  before(async () => {
    const registered = await api.post('/api/auth/register').send({
      name: 'Casey Cooper',
      email: 'casey@example.com',
      password: 'Password123',
    });
    state.tokenC = registered.body.data.token;

    const tasks = [
      {
        title: 'Overdue report',
        status: 'Pending',
        priority: 'High',
        dueDate: daysFromNow(-2),
      },
      {
        title: 'Upcoming review',
        status: 'In Progress',
        priority: 'Medium',
        dueDate: daysFromNow(3),
      },
      {
        title: 'Finished retro',
        status: 'Completed',
        priority: 'Low',
        dueDate: daysFromNow(-1),
      },
      {
        title: 'Someday idea',
        status: 'Pending',
        priority: 'Low',
      },
    ];

    for (const task of tasks) {
      const res = await api.post('/api/tasks').set(auth(state.tokenC)).send(task);
      assert.equal(res.status, 201);
    }
  });

  it('computes counts, overdue tasks and completion rate from MongoDB', async () => {
    const res = await api.get('/api/dashboard/stats').set(auth(state.tokenC));

    assert.equal(res.status, 200);
    const { stats } = res.body.data;
    assert.deepEqual(
      {
        total: stats.total,
        pending: stats.pending,
        inProgress: stats.inProgress,
        completed: stats.completed,
        overdue: stats.overdue,
        completionRate: stats.completionRate,
      },
      {
        total: 4,
        pending: 2,
        inProgress: 1,
        completed: 1,
        overdue: 1,
        completionRate: 25,
      }
    );
  });

  it('returns recent tasks, upcoming deadlines and priority breakdown', async () => {
    const res = await api.get('/api/dashboard/stats').set(auth(state.tokenC));
    const { recentTasks, upcomingDeadlines, priorityBreakdown } = res.body.data;

    assert.equal(recentTasks.length, 4);
    assert.equal(upcomingDeadlines.length, 1);
    assert.equal(upcomingDeadlines[0].title, 'Upcoming review');
    assert.equal(priorityBreakdown.High, 1);
    assert.equal(priorityBreakdown.Medium, 1);
    assert.equal(priorityBreakdown.Low, 2);
  });

  it('requires authentication', async () => {
    const res = await api.get('/api/dashboard/stats');
    assert.equal(res.status, 401);
  });
});

describe('Profile and password management', () => {
  it('returns the profile without the password', async () => {
    const res = await api.get('/api/users/profile').set(auth(state.tokenC));
    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, 'casey@example.com');
    assert.equal(res.body.data.user.password, undefined);
  });

  it('updates the profile name', async () => {
    const res = await api
      .put('/api/users/profile')
      .set(auth(state.tokenC))
      .send({ name: 'Casey Updated' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.name, 'Casey Updated');
  });

  it('rejects an email already used by another account', async () => {
    const res = await api
      .put('/api/users/profile')
      .set(auth(state.tokenC))
      .send({ email: userB.email });

    assert.equal(res.status, 409);
  });

  it('updates the email and allows login with it', async () => {
    const res = await api
      .put('/api/users/profile')
      .set(auth(state.tokenC))
      .send({ email: 'casey.new@example.com' });

    assert.equal(res.status, 200);
    assert.equal(res.body.data.user.email, 'casey.new@example.com');

    const login = await api
      .post('/api/auth/login')
      .send({ email: 'casey.new@example.com', password: 'Password123' });
    assert.equal(login.status, 200);
  });

  it('rejects a wrong current password', async () => {
    const res = await api
      .put('/api/users/change-password')
      .set(auth(state.tokenC))
      .send({ currentPassword: 'NotMyPassword', newPassword: 'NewPassword456' });

    assert.equal(res.status, 401);
  });

  it('rejects a new password that is too short', async () => {
    const res = await api
      .put('/api/users/change-password')
      .set(auth(state.tokenC))
      .send({ currentPassword: 'Password123', newPassword: '123' });

    assert.equal(res.status, 422);
  });

  it('changes the password and invalidates the old one', async () => {
    const res = await api
      .put('/api/users/change-password')
      .set(auth(state.tokenC))
      .send({ currentPassword: 'Password123', newPassword: 'NewPassword456' });

    assert.equal(res.status, 200);

    const oldLogin = await api
      .post('/api/auth/login')
      .send({ email: 'casey.new@example.com', password: 'Password123' });
    assert.equal(oldLogin.status, 401);

    const newLogin = await api
      .post('/api/auth/login')
      .send({ email: 'casey.new@example.com', password: 'NewPassword456' });
    assert.equal(newLogin.status, 200);
  });

  it('requires authentication for profile routes', async () => {
    const res = await api.get('/api/users/profile');
    assert.equal(res.status, 401);
  });
});

describe('Deadline sorting with unscheduled tasks', () => {
  let tokenD = '';

  before(async () => {
    const registered = await api.post('/api/auth/register').send({
      name: 'Dana Diaz',
      email: 'dana@example.com',
      password: 'Password123',
    });
    tokenD = registered.body.data.token;

    const fixtures = [
      { title: 'No deadline task' },
      { title: 'Later deadline', dueDate: daysFromNow(10) },
      { title: 'Sooner deadline', dueDate: daysFromNow(2) },
    ];

    for (const fixture of fixtures) {
      const res = await api.post('/api/tasks').set(auth(tokenD)).send(fixture);
      assert.equal(res.status, 201);
    }
  });

  it('places unscheduled tasks last when sorting by deadline ascending', async () => {
    const res = await api.get('/api/tasks?sort=dueDate&order=asc').set(auth(tokenD));
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.body.data.tasks.map((task) => task.title),
      ['Sooner deadline', 'Later deadline', 'No deadline task']
    );
  });

  it('places unscheduled tasks last when sorting by deadline descending', async () => {
    const res = await api.get('/api/tasks?sort=dueDate&order=desc').set(auth(tokenD));
    assert.equal(res.status, 200);
    assert.deepEqual(
      res.body.data.tasks.map((task) => task.title),
      ['Later deadline', 'Sooner deadline', 'No deadline task']
    );
  });
});

describe('API error handling', () => {
  it('returns 404 for unknown routes', async () => {
    const res = await api.get('/api/does-not-exist');
    assert.equal(res.status, 404);
  });

  it('returns 400 for malformed JSON', async () => {
    const res = await api
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{"email": "broken"');

    assert.equal(res.status, 400);
    assert.match(res.body.message, /invalid json/i);
  });

  it('confirms tasks are really persisted in MongoDB', async () => {
    const count = await Task.countDocuments({ user: state.userAId });
    assert.equal(count, 1);
  });
});
