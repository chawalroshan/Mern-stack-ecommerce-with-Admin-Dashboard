/**
 * Small in-memory rate limiter for the auth surface (login, OTP, password
 * reset, registration). Single-process only - good enough for this
 * deployment; swap for a Redis store if the API is ever scaled out.
 */
const buckets = new Map()

const sweep = (now) => {
    for (const [key, entry] of buckets) {
        if (entry.resetAt <= now) buckets.delete(key)
    }
}

const clientIp = (request) =>
    request.ip || request.socket?.remoteAddress || 'unknown'

/**
 * @param {object} options
 * @param {number} options.windowMs  window length in ms
 * @param {number} options.max       allowed hits per window
 * @param {boolean} [options.byEmail] also bucket by submitted email so one
 *   shared IP (office/NAT) is not locked out by a single account
 */
export function rateLimit({ windowMs = 15 * 60 * 1000, max = 20, byEmail = false, message } = {}) {
    return (request, response, next) => {
        const now = Date.now()
        if (buckets.size > 5000) sweep(now)

        const email = byEmail && typeof request.body?.email === 'string'
            ? request.body.email.trim().toLowerCase()
            : ''
        const key = `${request.method} ${request.baseUrl}${request.path}|${clientIp(request)}|${email}`

        let entry = buckets.get(key)
        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs }
            buckets.set(key, entry)
        }

        entry.count += 1

        if (entry.count > max) {
            const retryAfter = Math.ceil((entry.resetAt - now) / 1000)
            response.set('Retry-After', String(retryAfter))
            return response.status(429).json({
                message: message || 'Too many attempts, please try again later',
                error: true,
                success: false
            })
        }

        return next()
    }
}

/** Test helper: clear all buckets between suites. */
export function resetRateLimits() {
    buckets.clear()
}

export default rateLimit
