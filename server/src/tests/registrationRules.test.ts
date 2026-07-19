import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildTestApp } from './helpers/appFactory';
import { createUser, createCourse, signToken } from './helpers/fixtures';

const app = buildTestApp();

describe('Course registration rules', () => {
    it('excludes courses restricted to a different department', async () => {
        const { user } = await createUser({ department: 'ECE', semester: 4 });
        const token = signToken(user);
        await createCourse({ allowedDepartments: ['CSE'] });

        const res = await request(app)
            .get('/api/courses')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toHaveLength(0);
    });

    it('excludes courses restricted to a different semester', async () => {
        const { user } = await createUser({ department: 'CSE', semester: 2 });
        const token = signToken(user);
        await createCourse({ allowedSemesters: [6] });

        const res = await request(app)
            .get('/api/courses')
            .set('Authorization', `Bearer ${token}`);

        expect(res.body).toHaveLength(0);
    });

    it('includes courses open to all departments and semesters', async () => {
        const { user } = await createUser({ department: 'MECH', semester: 8 });
        const token = signToken(user);
        await createCourse({ allowedDepartments: [], allowedSemesters: [] });

        const res = await request(app)
            .get('/api/courses')
            .set('Authorization', `Bearer ${token}`);

        expect(res.body).toHaveLength(1);
    });

    it('includes a course when both department and semester match', async () => {
        const { user } = await createUser({ department: 'CSE', semester: 4 });
        const token = signToken(user);
        await createCourse({ allowedDepartments: ['CSE'], allowedSemesters: [4] });

        const res = await request(app)
            .get('/api/courses')
            .set('Authorization', `Bearer ${token}`);

        expect(res.body).toHaveLength(1);
    });
});
