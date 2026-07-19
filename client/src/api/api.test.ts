import { describe, it, expect, beforeEach } from 'vitest';
import API from './api';

interface RequestInterceptorManager {
    handlers: Array<{
        fulfilled: (config: { headers: Record<string, string> }) => { headers: Record<string, string> };
    } | null>;
}

function getRequestInterceptor() {
    const manager = API.interceptors.request as unknown as RequestInterceptorManager;
    const handler = manager.handlers[0];
    if (!handler) {
        throw new Error('No request interceptor registered');
    }
    return handler.fulfilled;
}

describe('API client', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('attaches a Bearer token from localStorage to outgoing requests', () => {
        localStorage.setItem('token', 'jwt-token');
        const fulfilled = getRequestInterceptor();

        const config = fulfilled({ headers: {} });

        expect(config.headers['Authorization']).toBe('Bearer jwt-token');
    });

    it('does not attach an Authorization header when no token is stored', () => {
        const fulfilled = getRequestInterceptor();

        const config = fulfilled({ headers: {} });

        expect(config.headers['Authorization']).toBeUndefined();
    });
});
