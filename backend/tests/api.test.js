import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_key_for_vitest_integration_suite_only';
process.env.JWT_EXPIRES_IN = '1h';
process.env.CLIENT_URL = 'http://localhost:5173';

const app = require('../app');
const connectDB = require('../config/db');
const User = require('../models/User');
const FeatureRequest = require('../models/FeatureRequest');

const TEST_DB_URI = 'mongodb://127.0.0.1:27017/featureflow_test';

function extractCookieValue(setCookieHeaders, name) {
  if (!setCookieHeaders) return null;
  const header = setCookieHeaders.find((c) => c.startsWith(`${name}=`));
  if (!header) return null;
  return header.split(';')[0].split('=')[1];
}

describe('FeatureFlow Backend API Integration Tests', () => {
  beforeAll(async () => {
    await connectDB(TEST_DB_URI);
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await FeatureRequest.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  describe('Health Endpoint', () => {
    it('GET /health returns 200 without exposing sensitive info', async () => {
      const res = await request(app).get('/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('ok');
      expect(JSON.stringify(res.body)).not.toContain('mongodb');
    });
  });

  describe('Authentication & Authorization', () => {
    const validUser = {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      password: 'Password123!',
    };

    it('registers a valid user, sets HttpOnly cookie, and omits password', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send(validUser);

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('alice@example.com');
      expect(res.body.data.user.role).toBe('USER');
      expect(res.body.data.user.password).toBeUndefined();

      const cookies = res.headers['set-cookie'];
      expect(cookies).toBeDefined();
      expect(cookies.some((c) => c.startsWith('token=') && c.includes('HttpOnly'))).toBe(true);
    });

    it('rejects invalid email and weak password registration', async () => {
      const badEmail = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Bob', email: 'not-an-email', password: 'Password123!' });
      expect(badEmail.status).toBe(400);

      const weakPass = await request(app)
        .post('/api/v1/auth/register')
        .send({ name: 'Bob', email: 'bob@example.com', password: 'weak' });
      expect(weakPass.status).toBe(400);

      const longPass = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Bob',
          email: 'bob@example.com',
          password: 'A1!' + 'a'.repeat(80),
        });
      expect(longPass.status).toBe(400);
    });

    it('rejects duplicate email registration with 409', async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);
      const dup = await request(app).post('/api/v1/auth/register').send(validUser);
      expect(dup.status).toBe(409);
      expect(dup.body.code).toBe('DUPLICATE_EMAIL');
    });

    it('prevents ADMIN self-registration', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({ ...validUser, role: 'ADMIN' });
      expect(res.status).toBe(403);
      expect(res.body.code).toBe('ROLE_ASSIGNMENT_FORBIDDEN');
    });

    it('logs in valid user and rejects invalid password', async () => {
      await request(app).post('/api/v1/auth/register').send(validUser);

      const badLogin = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validUser.email, password: 'WrongPassword1!' });
      expect(badLogin.status).toBe(401);

      const goodLogin = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: validUser.email, password: validUser.password });
      expect(goodLogin.status).toBe(200);
      expect(goodLogin.body.data.user.email).toBe(validUser.email);
    });

    it('rejects unauthenticated and expired JWT requests', async () => {
      const unauth = await request(app).get('/api/v1/auth/me');
      expect(unauth.status).toBe(401);

      const user = await User.create(validUser);
      const expiredToken = jwt.sign(
        { sub: user._id.toString(), role: 'USER' },
        process.env.JWT_SECRET,
        { expiresIn: -10 }
      );

      const expiredRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Cookie', [`token=${expiredToken}`]);
      expect(expiredRes.status).toBe(401);
      expect(expiredRes.body.code).toBe('TOKEN_EXPIRED');
    });

    it('logs out and clears auth cookies', async () => {
      const reg = await request(app).post('/api/v1/auth/register').send(validUser);
      const token = extractCookieValue(reg.headers['set-cookie'], 'token');

      const res = await request(app)
        .post('/api/v1/auth/logout')
        .set('Cookie', [`token=${token}`]);
      expect(res.status).toBe(200);
      expect(res.headers['set-cookie'].some((c) => c.startsWith('token=;'))).toBe(true);
    });
  });

  describe('Feature Requests & Global Duplicate Prevention', () => {
    let user1Agent;
    let user2Agent;
    let adminAgent;

    beforeEach(async () => {
      user1Agent = request.agent(app);
      user2Agent = request.agent(app);
      adminAgent = request.agent(app);

      await user1Agent.post('/api/v1/auth/register').send({
        name: 'User One',
        email: 'user1@example.com',
        password: 'Password123!',
      });

      await user2Agent.post('/api/v1/auth/register').send({
        name: 'User Two',
        email: 'user2@example.com',
        password: 'Password123!',
      });

      await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'AdminPassword123!',
        role: 'ADMIN',
      });

      await adminAgent.post('/api/v1/auth/login').send({
        email: 'admin@example.com',
        password: 'AdminPassword123!',
      });
    });

    it('creates a feature request and blocks case/whitespace/NFKC duplicates globally', async () => {
      const createRes = await user1Agent.post('/api/v1/requests').send({
        title: 'Dark Mode',
        description: 'Add a full dark theme across all dashboard screens.',
        category: 'USER_INTERFACE',
        priority: 'HIGH',
      });
      expect(createRes.status).toBe(201);
      expect(createRes.body.data.request.status).toBe('PENDING');

      const variants = [
        'dark mode',
        'DARK MODE',
        '  Dark   Mode  ',
        'Ｄａｒｋ   Ｍｏｄｅ',
      ];

      for (const variant of variants) {
        const dupRes = await user2Agent.post('/api/v1/requests').send({
          title: variant,
          description: 'Duplicate submission from another user.',
        });
        expect(dupRes.status).toBe(409);
        expect(dupRes.body.code).toBe('DUPLICATE_TITLE');
      }
    });

    it('handles concurrent duplicate submissions safely', async () => {
      const payload = {
        title: 'Two Factor Authentication',
        description: 'Support TOTP-based 2FA for enterprise user accounts.',
      };

      const results = await Promise.all([
        user1Agent.post('/api/v1/requests').send(payload),
        user2Agent.post('/api/v1/requests').send(payload),
        user1Agent.post('/api/v1/requests').send({ ...payload, title: 'two factor  authentication' }),
      ]);

      const statuses = results.map((r) => r.status).sort();
      expect(statuses).toEqual([201, 409, 409]);
    });

    it('enforces ownership on GET /requests/:id and validates ObjectId', async () => {
      const createRes = await user1Agent.post('/api/v1/requests').send({
        title: 'Export CSV Reports',
        description: 'Allow exporting filtered feature requests to CSV.',
      });
      const requestId = createRes.body.data.request._id;

      const ownRes = await user1Agent.get(`/api/v1/requests/${requestId}`);
      expect(ownRes.status).toBe(200);

      const otherUserRes = await user2Agent.get(`/api/v1/requests/${requestId}`);
      expect(otherUserRes.status).toBe(403);

      const adminRes = await adminAgent.get(`/api/v1/requests/${requestId}`);
      expect(adminRes.status).toBe(200);

      const invalidIdRes = await user1Agent.get('/api/v1/requests/not-a-valid-id');
      expect(invalidIdRes.status).toBe(400);
    });

    it('enforces ADMIN role, controlled status transitions, visibility, remarks, and stats', async () => {
      const createRes = await user1Agent.post('/api/v1/requests').send({
        title: 'Slack Webhook Integration',
        description: 'Send notifications to Slack when request status changes.',
        category: 'INTEGRATION',
      });
      const requestId = createRes.body.data.request._id;

      // User cannot access admin routes
      const userAdminAttempt = await user1Agent.get('/api/v1/admin/requests');
      expect(userAdminAttempt.status).toBe(403);

      // Invalid transition PENDING -> COMPLETED
      const invalidTransition = await adminAgent
        .patch(`/api/v1/admin/requests/${requestId}/status`)
        .send({ status: 'COMPLETED' });
      expect(invalidTransition.status).toBe(400);
      expect(invalidTransition.body.code).toBe('INVALID_STATUS_TRANSITION');

      // Valid lifecycle: PENDING -> UNDER_REVIEW -> APPROVED
      const reviewRes = await adminAgent
        .patch(`/api/v1/admin/requests/${requestId}/status`)
        .send({ status: 'UNDER_REVIEW', remarks: 'Reviewing with platform team' });
      expect(reviewRes.status).toBe(200);
      expect(reviewRes.body.data.request.status).toBe('UNDER_REVIEW');

      const approveRes = await adminAgent
        .patch(`/api/v1/admin/requests/${requestId}/status`)
        .send({ status: 'APPROVED', remarks: 'Scheduled for Q2' });
      expect(approveRes.status).toBe(200);
      expect(approveRes.body.data.request.statusHistory.length).toBe(3);

      // Visibility & remarks
      const visRes = await adminAgent
        .patch(`/api/v1/admin/requests/${requestId}/visibility`)
        .send({ visibility: 'HIDDEN' });
      expect(visRes.status).toBe(200);
      expect(visRes.body.data.request.visibility).toBe('HIDDEN');

      // Hidden request still blocks duplicate title
      const dupHidden = await user2Agent.post('/api/v1/requests').send({
        title: 'Slack Webhook Integration',
        description: 'Trying to submit a hidden request title again.',
      });
      expect(dupHidden.status).toBe(409);

      // Stats reflect real DB state
      const statsRes = await adminAgent.get('/api/v1/admin/stats');
      expect(statsRes.status).toBe(200);
      expect(statsRes.body.data.stats.totalRequests).toBe(1);
      expect(statsRes.body.data.stats.totalUsers).toBe(2);
      expect(statsRes.body.data.stats.statusCounts.APPROVED).toBe(1);
      expect(statsRes.body.data.stats.visibilityCounts.HIDDEN).toBe(1);
    });
  });

  describe('Security: Origin & CSRF Protection', () => {
    it('rejects requests from untrusted origins and mismatched CSRF tokens', async () => {
      const badOrigin = await request(app)
        .post('/api/v1/auth/register')
        .set('Origin', 'https://evil-site.example')
        .send({
          name: 'Evil',
          email: 'evil@example.com',
          password: 'Password123!',
        });
      expect(badOrigin.status).toBe(403);
      expect(badOrigin.body.code).toBe('INVALID_ORIGIN');

      const agent = request.agent(app);
      await agent.post('/api/v1/auth/register').send({
        name: 'Good User',
        email: 'good@example.com',
        password: 'Password123!',
      });

      const badCsrf = await agent
        .post('/api/v1/requests')
        .set('Origin', 'http://localhost:5173')
        .set('X-CSRF-Token', 'forged-token')
        .send({
          title: 'CSRF Test Feature',
          description: 'Testing CSRF protection on state-changing endpoint.',
        });
      expect(badCsrf.status).toBe(403);
      expect(badCsrf.body.code).toBe('INVALID_CSRF_TOKEN');
    });
  });
});
