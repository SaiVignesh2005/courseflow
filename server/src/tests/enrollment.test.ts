import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildTestApp } from './helpers/appFactory';
import { createUser, createCourse, signToken } from './helpers/fixtures';

const app = buildTestApp();

describe('Enrollment', () => {
    it('enrolls a student when seats are available', async () => {
        const { user } = await createUser();
        const token = signToken(user);
        const course = await createCourse({ capacity: 2 });

        const res = await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Enrolled in course successfully');
    });

    it('rejects a second enroll attempt by the same student', async () => {
        const { user } = await createUser();
        const token = signToken(user);
        const course = await createCourse({ capacity: 2 });

        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${token}`);

        const res = await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Already enrolled in this course');
    });

    it('allows a student to drop a course they are enrolled in', async () => {
        const { user } = await createUser();
        const token = signToken(user);
        const course = await createCourse({ capacity: 2 });

        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${token}`);

        const res = await request(app)
            .delete(`/api/courses/${course._id}/drop`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Dropped course successfully');

        const enrolledRes = await request(app)
            .get('/api/courses/enrolled')
            .set('Authorization', `Bearer ${token}`);

        expect(enrolledRes.body).toHaveLength(0);
    });

    it('rejects dropping a course the student never enrolled in', async () => {
        const { user } = await createUser();
        const token = signToken(user);
        const course = await createCourse({ capacity: 2 });

        const res = await request(app)
            .delete(`/api/courses/${course._id}/drop`)
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Not enrolled in this course');
    });
});
