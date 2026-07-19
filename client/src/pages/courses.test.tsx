import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Courses from './courses';
import API from '../api/api';

vi.mock('../api/api');
vi.mock('socket.io-client', () => ({
    io: () => ({
        on: vi.fn(),
        off: vi.fn(),
        disconnect: vi.fn()
    })
}));

describe('Courses page', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('redirects away when no auth token is present', () => {
        const { container } = render(
            <MemoryRouter>
                <Courses />
            </MemoryRouter>
        );

        expect(container).toBeEmptyDOMElement();
    });

    it('shows the "Already Enrolled" state for a course the student is enrolled in', async () => {
        localStorage.setItem('token', 'jwt-token');
        localStorage.setItem('role', 'student');
        vi.mocked(API.get).mockResolvedValueOnce({
            data: [{
                _id: 'course1',
                courseCode: 'CSE101',
                courseName: 'Intro to CS',
                department: 'CSE',
                credits: 3,
                capacity: 2,
                seatsAvailable: 1,
                isEnrolled: true,
                isWaitlisted: false,
                isFull: false
            }]
        });

        render(
            <MemoryRouter>
                <Courses />
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Intro to CS')).toBeInTheDocument();
        });
        expect(screen.getByText('Already Enrolled')).toBeInTheDocument();
    });

    it('shows a "Join Waitlist" enroll button for a full course', async () => {
        localStorage.setItem('token', 'jwt-token');
        localStorage.setItem('role', 'student');
        vi.mocked(API.get).mockResolvedValueOnce({
            data: [{
                _id: 'course2',
                courseCode: 'CSE102',
                courseName: 'Data Structures',
                department: 'CSE',
                credits: 4,
                capacity: 1,
                seatsAvailable: 0,
                isEnrolled: false,
                isWaitlisted: false,
                isFull: true
            }]
        });

        render(
            <MemoryRouter>
                <Courses />
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Data Structures')).toBeInTheDocument();
        });
        expect(screen.getByRole('button', { name: 'Join Waitlist' })).toBeInTheDocument();
    });

    it('shows a "Leave Waitlist" button for a course the student is waitlisted on', async () => {
        localStorage.setItem('token', 'jwt-token');
        localStorage.setItem('role', 'student');
        vi.mocked(API.get).mockResolvedValueOnce({
            data: [{
                _id: 'course3',
                courseCode: 'CSE103',
                courseName: 'Algorithms',
                department: 'CSE',
                credits: 4,
                capacity: 1,
                seatsAvailable: 0,
                isEnrolled: false,
                isWaitlisted: true,
                isFull: true
            }]
        });

        render(
            <MemoryRouter>
                <Courses />
            </MemoryRouter>
        );

        await waitFor(() => {
            expect(screen.getByText('Algorithms')).toBeInTheDocument();
        });
        expect(screen.getByRole('button', { name: 'Leave Waitlist' })).toBeInTheDocument();
    });
});
