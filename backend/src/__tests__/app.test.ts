import request from 'supertest';
import { app } from '../index';
import { prisma } from '../db/prisma';

describe('API Integration Tests', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  describe('Health & Observability', () => {
    it('GET /api/health should return ok', async () => {
      const res = await request(app).get('/api/health');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('ok');
    });

    it('GET /live should return live status', async () => {
      const res = await request(app).get('/live');
      expect(res.status).toBe(200);
      expect(res.body.status).toBe('live');
    });

    it('should inject x-correlation-id in headers', async () => {
      const res = await request(app).get('/live');
      expect(res.headers['x-correlation-id']).toBeDefined();
    });
  });

  describe('Authentication Validation', () => {
    it('POST /api/auth/register should fail with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'not-an-email', password: 'password123', name: 'Test' });
      
      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Invalid email');
    });
  });
});
