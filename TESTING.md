# Testing

Run all unit and component tests from the repository root:

```bash
npm test
```

Run the other QA gates with:

```bash
npm run lint
npm run build
```

## Layout

- `server/tests/**/*.test.js`: Vitest tests with MongoDB, token signing, and Google verification mocked at module boundaries.
- `client/src/**/*.test.jsx`: Vitest, React Testing Library, and `user-event` tests in jsdom. Shared setup is in `client/src/test/setup.js`.
- Browser QA reports and screenshots are written to `.gstack/qa-reports/` and are not committed.

Tests assert user-visible behavior and API responses, not implementation details. Add success and failure cases for auth or data changes. Never use real credentials, live Google tokens, or a development database in tests.
