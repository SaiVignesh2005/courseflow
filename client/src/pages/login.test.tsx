import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Login from './login';
import API from '../api/api';

vi.mock('../api/api');

describe('Login page', () => {
    beforeEach(() => {
        localStorage.clear();
        vi.clearAllMocks();
    });

    it('stores the token and role after a successful login', async () => {
        vi.mocked(API.post).mockResolvedValueOnce({
            data: { message: 'Login successful', token: 'jwt-token', role: 'student' }
        });

        render(<Login />);

        fireEvent.change(screen.getByPlaceholderText('Roll Number'), { target: { value: 'ROLL001' } });
        fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'secret' } });
        fireEvent.click(screen.getByRole('button', { name: 'Login' }));

        await waitFor(() => {
            expect(localStorage.getItem('token')).toBe('jwt-token');
        });
        expect(localStorage.getItem('role')).toBe('student');
        expect(API.post).toHaveBeenCalledWith('/auth/login', {
            rollNumber: 'ROLL001',
            password: 'secret'
        });
    });

    it('does not store a token when login fails', async () => {
        vi.mocked(API.post).mockRejectedValueOnce(new Error('Invalid credentials'));

        render(<Login />);

        fireEvent.change(screen.getByPlaceholderText('Roll Number'), { target: { value: 'ROLL002' } });
        fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'wrong' } });
        fireEvent.click(screen.getByRole('button', { name: 'Login' }));

        await waitFor(() => {
            expect(API.post).toHaveBeenCalled();
        });
        expect(localStorage.getItem('token')).toBeNull();
    });
});
