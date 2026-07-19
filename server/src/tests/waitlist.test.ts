import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { buildTestApp } from './helpers/appFactory';
import { createUser, createCourse, signToken } from './helpers/fixtures';

const app = buildTestApp();

describe('Waitlist', () => {
    it('waitlists a student when the course is full', async () => {
        const course = await createCourse({ capacity: 1 });
        const { user: first } = await createUser();
        const { user: second } = await createUser();

        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(first)}`);

        const res = await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(second)}`);

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Added to waitlist');
    });

    it('rejects a second waitlist attempt by the same student', async () => {
        const course = await createCourse({ capacity: 1 });
        const { user: first } = await createUser();
        const { user: second } = await createUser();

        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(first)}`);
        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(second)}`);

        const res = await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(second)}`);

        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Already in waitlist');
    });

    it('promotes the first waitlisted student when the enrolled student drops', async () => {
        const course = await createCourse({ capacity: 1 });
        const { user: first } = await createUser();
        const { user: second } = await createUser();

        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(first)}`);
        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(second)}`);

        await request(app)
            .delete(`/api/courses/${course._id}/drop`)
            .set('Authorization', `Bearer ${signToken(first)}`);

        const enrolledRes = await request(app)
            .get('/api/courses/enrolled')
            .set('Authorization', `Bearer ${signToken(second)}`);

        expect(enrolledRes.body).toHaveLength(1);
        expect(enrolledRes.body[0]._id).toBe(String(course._id));
    });

    it('allows a student to leave the waitlist', async () => {
        const course = await createCourse({ capacity: 1 });
        const { user: first } = await createUser();
        const { user: second } = await createUser();

        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(first)}`);
        await request(app)
            .post(`/api/courses/${course._id}/enroll`)
            .set('Authorization', `Bearer ${signToken(second)}`);

        const res = await request(app)
            .delete(`/api/courses/${course._id}/leave-waitlist`)
            .set('Authorization', `Bearer ${signToken(second)}`);

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Left waitlist successfully');
    });
});
