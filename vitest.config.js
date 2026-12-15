import { describe, expect, it } from 'vitest';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'server',
          environment: 'node',
          include: ['server/tests/**/*.test.js'],
        },
      },
      {
        test: {
          name: 'client',
          environment: 'jsdom',
          include: ['client/src/**/*.test.jsx'],
          setupFiles: ['./client/src/test/setup.js'],
        },
      },
      {
        test: {
          name: 'admin',
          environment: 'jsdom',
          include: ['admin/src/**/*.test.jsx'],
          setupFiles: ['./client/src/test/setup.js'],
        },
      },
    ],
  },
});
