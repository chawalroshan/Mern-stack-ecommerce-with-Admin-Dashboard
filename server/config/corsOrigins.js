// Which browser origins may call the API.
//
// A wrong entry here is invisible from the server: `curl` sends no Origin and
// works fine, while the browser silently drops every response and the UI looks
// empty. So the production domains are kept in one place, preview deployments
// are matched by pattern, and anything else must be listed in CORS_ORIGINS.

// The domains this project has been documented with, plus the Vercel project
// names it actually deploys to. Both spellings are kept so renaming a project
// in Vercel does not take the storefront down.
const PRODUCTION_ORIGINS = [
    'https://mern-ecommerce-client.vercel.app',
    'https://mern-ecommerce-admin.vercel.app',
    'https://mern-stack-ecommerce-nepmart.vercel.app',
    'https://mern-stack-ecommerce-admin-dashboar.vercel.app',
];

// Vite dev servers (and the LAN address a phone would use).
const DEV_ORIGINS = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
];

// Every deploy gets a generated hostname (production alias, or
// `<project>-<hash>-<team>.vercel.app` for a preview). Listing them literally
// is what broke the storefront once, so previews and renamed aliases are
// matched by project prefix instead. An unrelated Vercel site is still
// rejected — project names are unique per account.
const VERCEL_PROJECT_ORIGIN = /^https:\/\/mern-stack-?ecommerce-[a-z0-9-]+\.vercel\.app$/;

// `https://site.com/` and `https://site.com` are the same origin, and a stray
// trailing slash in a dashboard env var should not break the site.
export const normalizeOrigin = (origin) => String(origin || '').trim().replace(/\/+$/, '');

export function buildAllowedOrigins(env = process.env) {
    const fromEnv = String(env.CORS_ORIGINS || '')
        .split(',')
        .map(normalizeOrigin)
        .filter(Boolean);

    return new Set([
        ...PRODUCTION_ORIGINS,
        ...fromEnv,
        // Development origins are only honoured outside production, so a
        // deployed API does not accept a page served from someone's laptop.
        ...(env.NODE_ENV === 'production' ? [] : DEV_ORIGINS),
    ]);
}

export function createOriginChecker(env = process.env) {
    const allowedOrigins = buildAllowedOrigins(env);

    return function isAllowedOrigin(origin) {
        const value = normalizeOrigin(origin);
        if (!value) return true; // curl, server-to-server, native apps
        return allowedOrigins.has(value) || VERCEL_PROJECT_ORIGIN.test(value);
    };
}

export { PRODUCTION_ORIGINS, DEV_ORIGINS, VERCEL_PROJECT_ORIGIN };
