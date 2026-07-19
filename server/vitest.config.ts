import { defineConfig } from 'vitest/config';

export default defineConfig({
    resolve: {
        extensions: ['.mjs', '.js', '.mts', '.ts', '.jsx', '.tsx', '.json']
    },
    test: {
        environment: 'node',
        exclude: ['**/node_modules/**', '**/dist/**'],
        setupFiles: ['./src/tests/setup.ts'],
        testTimeout: 30000,
        hookTimeout: 30000,
        env: {
            JWT_SECRET: 'test-secret'
        }
    }
});
