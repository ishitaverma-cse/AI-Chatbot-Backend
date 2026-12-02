import NodeCache from 'node-cache'
import crypto from 'crypto'

// Cache entries expire after 5 minutes
const responseCache = new NodeCache({
    stdTTL: 300,
    checkperiod: 60,
    useClones: false,
})

// Generate a unique cache key for each request context
const generateCacheKey = (chatHistory, botType, category, userId) => {
    const requestData = JSON.stringify({
        userId: userId.toString(),
        chatHistory,
        botType,
        category,
    })

    return crypto
        .createHash('sha256')
        .update(requestData)
        .digest('hex')
}

// Retrieve a cached AI response
const getCachedResponse = (key) => {
    return responseCache.get(key)
}

// Store an AI response
const setCachedResponse = (key, response) => {
    responseCache.set(key, response)
}

// Clear all cached responses
const clearResponseCache = () => {
    responseCache.flushAll()
}

export {
    generateCacheKey,
    getCachedResponse,
    setCachedResponse,
    clearResponseCache,
}
