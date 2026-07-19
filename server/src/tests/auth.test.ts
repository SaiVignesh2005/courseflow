import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildTestApp } from './helpers/appFactory';
import { createUser, signToken } from './helpers/fixtures';

const app = buildTestApp();

describe('Auth', () => {
    it('logs in successfully with valid credentials', async () => {
        const { user, plainPassword } = await createUser({ rollNumber: 'AUTH001', password: 'secret123' });

        const res = await request(app)
            .post('/api/auth/login')
            .send({ rollNumber: 'AUTH001', password: plainPassword });

        expect(res.status).toBe(200);
        expect(res.body.token).toBeTypeOf('string');
        expect(res.body.role).toBe(user.role);
    });

    it('returns 404 for an unknown roll number', async () => {
        const res = await request(app)
            .post('/api/auth/login')
            .send({ rollNumber: 'NOBODY', password: 'whatever' });

        expect(res.status).toBe(404);
    });

    it('returns 401 for an incorrect password', async () => {
        await createUser({ rollNumber: 'AUTH002', password: 'correct-password' });

        const res = await request(app)
            .post('/api/auth/login')
            .send({ rollNumber: 'AUTH002', password: 'wrong-password' });

        expect(res.status).toBe(401);
    });

    it('returns the profile for an authenticated request', async () => {
        const { user } = await createUser({ rollNumber: 'AUTH003' });
        const token = signToken(user);

        const res = await request(app)
            .get('/api/auth/profile')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.user.rollNumber).toBe('AUTH003');
    });

    it('rejects a profile request without a token', async () => {
        const res = await request(app).get('/api/auth/profile');
        expect(res.status).toBe(401);
    });
});
