import jwt from 'jsonwebtoken'
import UserModel from '../models/user.model.js'

const extractToken = (request) =>
    request.cookies?.accessToken || request.headers?.authorization?.split(' ')[1]

/**
 * Verifies the access token and puts the user id on the request.
 * Invalid/expired tokens are an auth problem (401), not a server error (500),
 * so the client can clear the session and send the user back to /login.
 */
const auth = async (request, response, next) => {
    const token = extractToken(request)

    if (!token) {
        return response.status(401).json({
            message: 'Provide token',
            error: true,
            success: false
        })
    }

    try {
        const decode = jwt.verify(token, process.env.SECRET_KEY_ACCESS_TOKEN)
        request.userId = decode.id
        return next()
    } catch {
        return response.status(401).json({
            message: 'Session expired, please log in again',
            error: true,
            success: false
        })
    }
}

/**
 * Role gate for management routes. Always use it after `auth`: being logged in
 * is not the same as being an admin. The role is read from the database so a
 * token issued before a demotion cannot keep admin powers.
 */
export const requireAdmin = async (request, response, next) => {
    try {
        const user = await UserModel.findById(request.userId).select('role status')

        if (!user || user.role !== 'ADMIN' || user.status !== 'Active') {
            return response.status(403).json({
                message: 'Admin access only',
                error: true,
                success: false
            })
        }

        return next()
    } catch {
        return response.status(403).json({
            message: 'Admin access only',
            error: true,
            success: false
        })
    }
}

export default auth
