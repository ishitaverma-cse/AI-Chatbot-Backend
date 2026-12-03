import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { createServer } from 'http'
import { Server } from 'socket.io'

import connectDB from './config/db.js'
import authRoutes from './routes/authRoutes.js'
import conversationRoutes from './routes/conversationRoutes.js'
import socketAuthMiddleware from './middleware/socketAuthMiddleware.js'
import Conversation from './models/Conversation.js'

dotenv.config()

const app = express()

// Middleware
const allowedOrigins = [
    process.env.CLIENT_URL || 'http://localhost:5173',
]

app.use(cors({
    origin: allowedOrigins,
    credentials: true,
}))

app.use(express.json({ limit: '10kb' }))
app.use(express.urlencoded({
    extended: true,
    limit: '10kb',
}))

// Authentication Routes
app.use('/api/auth', authRoutes)
app.use('/api/conversations', conversationRoutes)

// Test Route
app.get('/', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Aether Backend is running successfully! 🚀',
    })
})

// Create HTTP Server
const httpServer = createServer(app)

// Initialize Socket.IO
const io = new Server(httpServer, {
    cors: {
        origin: allowedOrigins,
        methods: ['GET', 'POST'],
        credentials: true,
    },
})

// Make Socket.IO accessible to Express controllers
app.set('io', io)

// Authenticate Socket Connections
io.use(socketAuthMiddleware)


// Socket.IO Connection
io.on('connection', (socket) => {
    console.log(`Authenticated socket connected: ${socket.id}`)
    console.log(`Authenticated user: ${socket.user._id}`)


    // Join a conversation room securely
    socket.on('join_conversation', async (conversationId) => {
        try {
            if (!conversationId) {
                return
            }

            const conversation = await Conversation.findOne({
                _id: conversationId,
                userId: socket.user._id,
            })

            if (!conversation) {
                socket.emit('socket_error', {
                    message: 'Conversation not found or access denied.',
                })

                return
            }

            const roomName = `conversation_${conversationId}`

            socket.join(roomName)

            console.log(
                `Socket ${socket.id} joined room: ${roomName}`
            )
        } catch (error) {
            console.error('Join conversation error:', error.message)

            socket.emit('socket_error', {
                message: 'Unable to join this conversation.',
            })
        }
    })

    // Leave a conversation room
    socket.on('leave_conversation', (conversationId) => {
        if (!conversationId) {
            return
        }

        const roomName = `conversation_${conversationId}`

        socket.leave(roomName)

        console.log(
            `Socket ${socket.id} left room: ${roomName}`
        )
    })


    socket.on('disconnect', () => {
        console.log(`Socket disconnected: ${socket.id}`)
    })
})


// Start Server
const PORT = process.env.PORT || 5000

const startServer = async () => {
    await connectDB()

    httpServer.listen(PORT, () => {
        console.log(`Aether server running on port ${PORT}`)
    })
}

startServer()
