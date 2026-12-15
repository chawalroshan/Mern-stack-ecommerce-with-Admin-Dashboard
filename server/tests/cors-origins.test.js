import { describe, expect, it } from 'vitest';
import { createOriginChecker, buildAllowedOrigins } from '../config/corsOrigins.js';

// Regression: the allowlist named domains Vercel does not deploy this repo to.
// The live storefront then got no CORS header, so the browser discarded every
// response and the site looked empty while `curl` worked fine, and logins were
// rejected with 403. These are the real deployed hostnames.
describe('CORS origin policy', () => {
  const production = { NODE_ENV: 'production' };

  it('allows the deployed storefront and admin panel', () => {
    const isAllowed = createOriginChecker(production);

    expect(isAllowed('https://mern-stack-ecommerce-nepmart.vercel.app')).toBe(true);
    expect(isAllowed('https://mern-stack-ecommerce-admin-dashboar.vercel.app')).toBe(true);
  });

  it('still allows the older documented domains', () => {
    const isAllowed = createOriginChecker(production);

    expect(isAllowed('https://mern-ecommerce-client.vercel.app')).toBe(true);
    expect(isAllowed('https://mern-ecommerce-admin.vercel.app')).toBe(true);
  });

  it('allows a generated preview deployment of those projects', () => {
    const isAllowed = createOriginChecker(production);

    expect(isAllowed('https://mern-stack-ecommerce-nepmart-git-main-roshanchawal.vercel.app')).toBe(true);
    expect(isAllowed('https://mern-stack-ecommerce-admin-dashboar-5q3ngag9-roshanchawal.vercel.app')).toBe(true);
  });

  it('allows a project that was renamed under the same prefix', () => {
    const isAllowed = createOriginChecker(production);

    expect(isAllowed('https://mern-stack-ecommerce-frontend.vercel.app')).toBe(true);
  });

  it('rejects an unrelated site, including an unrelated vercel.app deployment', () => {
    const isAllowed = createOriginChecker(production);

    expect(isAllowed('https://evil.example.com')).toBe(false);
    expect(isAllowed('https://someone-elses-store.vercel.app')).toBe(false);
    expect(isAllowed('https://mern-ecommerce-nepmart.vercel.app')).toBe(false);
    // A lookalike suffix must not match the project prefix.
    expect(isAllowed('https://mern-stack-ecommerce-nepmart.evil.vercel.app')).toBe(false);
  });

  it('accepts an origin written with a trailing slash', () => {
    const isAllowed = createOriginChecker(production);

    expect(isAllowed('https://mern-stack-ecommerce-nepmart.vercel.app/')).toBe(true);
  });

  it('adds domains listed in CORS_ORIGINS', () => {
    const isAllowed = createOriginChecker({
      NODE_ENV: 'production',
      CORS_ORIGINS: 'https://nepmart.com, https://www.nepmart.com/',
    });

    expect(isAllowed('https://nepmart.com')).toBe(true);
    expect(isAllowed('https://www.nepmart.com')).toBe(true);
  });

  it('only allows localhost outside production', () => {
    expect(createOriginChecker({ NODE_ENV: 'development' })('http://localhost:5173')).toBe(true);
    expect(createOriginChecker({ NODE_ENV: 'production' })('http://localhost:5173')).toBe(false);
  });

  it('treats a missing Origin as server-to-server, not as an attack', () => {
    expect(createOriginChecker(production)(undefined)).toBe(true);
    expect(createOriginChecker(production)('')).toBe(true);
  });

  it('exposes the resolved allowlist for diagnostics', () => {
    const origins = buildAllowedOrigins(production);

    expect(origins.has('https://mern-stack-ecommerce-nepmart.vercel.app')).toBe(true);
    expect(origins.has('http://localhost:5173')).toBe(false);
  });
});
