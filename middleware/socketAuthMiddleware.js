
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const socketAuthMiddleware = async (socket, next) => {
    try {
        // Get JWT token from Socket.IO handshake
        const token = socket.handshake.auth?.token

        if (!token) {
            return next(new Error('Not authorized, no token provided'))
        }

        // Verify JWT
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        // Find authenticated user
        const user = await User.findById(decoded.id)

        if (!user) {
            return next(new Error('User no longer exists'))
        }

        // Attach authenticated user to socket
        socket.user = user

        next()
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return next(new Error('Session expired, please log in again'))
        }

        return next(new Error('Not authorized, invalid token'))
    }
}

export default socketAuthMiddleware