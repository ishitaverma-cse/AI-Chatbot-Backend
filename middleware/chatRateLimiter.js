import { rateLimit } from 'express-rate-limit'

// Limit excessive chat requests from a single authenticated user
const chatRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 20, // Maximum 20 chat requests per window

    // Identify users by their authenticated account
    keyGenerator: (req) => req.user._id.toString(),

    standardHeaders: 'draft-8',
    legacyHeaders: false,

    message: {
        success: false,
        message: 'You have sent too many messages. Please try again after some time.',
    },
})

export default chatRateLimiter