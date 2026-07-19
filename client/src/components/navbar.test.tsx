import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './navbar';

describe('Navbar', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('renders links to courses and enrolled courses', () => {
        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        expect(screen.getByRole('link', { name: 'Courses' })).toHaveAttribute('href', '/courses');
        expect(screen.getByRole('link', { name: 'Enrolled Courses' })).toHaveAttribute('href', '/enrolled');
    });

    it('clears stored auth data when logging out', () => {
        localStorage.setItem('token', 'jwt-token');
        localStorage.setItem('role', 'student');

        render(
            <MemoryRouter>
                <Navbar />
            </MemoryRouter>
        );

        fireEvent.click(screen.getByRole('button', { name: 'Logout' }));

        expect(localStorage.getItem('token')).toBeNull();
    });
});
