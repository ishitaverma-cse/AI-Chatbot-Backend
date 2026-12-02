import mongoose from 'mongoose'
import Message from '../models/Message.js'
import Conversation from '../models/Conversation.js'

// @desc    Save a new message
// @route   POST /api/conversations/:conversationId/messages
// @access  Private
const createMessage = async (req, res) => {
    try {
        const { role, content } = req.body
        const { conversationId } = req.params

        // Validate conversation ID
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conversation ID',
            })
        }

        // Validate required fields and data types
        if (
            typeof role !== 'string' ||
            typeof content !== 'string' ||
            !role.trim() ||
            !content.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid role and message content',
            })
        }

        // Validate message role
        if (!['user', 'assistant'].includes(role)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid message role',
            })
        }

        // Validate message length
        if (content.length > 10000) {
            return res.status(400).json({
                success: false,
                message: 'Message cannot exceed 10000 characters',
            })
        }

        // Check if conversation belongs to logged-in user
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.user._id,
        })

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found',
            })
        }

        // Create message
        const message = await Message.create({
            conversationId,
            userId: req.user._id,
            role,
            content,
        })

        // Update conversation activity
        conversation.updatedAt = new Date()
        await conversation.save()

        res.status(201).json({
            success: true,
            message: 'Message saved successfully',
            data: message,
        })
    } catch (error) {
        console.error('Create Message Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Server error while saving message',
        })
    }
}

// @desc    Get all messages in a conversation
// @route   GET /api/conversations/:conversationId/messages
// @access  Private
const getMessages = async (req, res) => {
    try {
        const { conversationId } = req.params

        // Validate conversation ID
        if (!mongoose.Types.ObjectId.isValid(conversationId)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conversation ID',
            })
        }

        // Verify conversation ownership
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.user._id,
        })

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found',
            })
        }

        // Fetch messages in chronological order
        const messages = await Message.find({
            conversationId,
            userId: req.user._id,
        })
            .sort({ createdAt: 1 })
            .lean()

        res.status(200).json({
            success: true,
            count: messages.length,
            messages,
        })
    } catch (error) {
        console.error('Get Messages Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Server error while fetching messages',
        })
    }
}



// @desc    Rate or remove feedback on an AI response
// @route   PATCH /api/conversations/:conversationId/messages/:messageId/feedback
// @access  Private
const rateAIResponse = async (req, res) => {
    try {
        const { conversationId, messageId } = req.params

        // Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(conversationId) ||
            !mongoose.Types.ObjectId.isValid(messageId)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Invalid conversation or message ID',
            })
        }

        const { feedback } = req.body

        // Allow helpful, not_helpful, or null (remove rating)
        if (![null, 'helpful', 'not_helpful'].includes(feedback)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid feedback value',
            })
        }

        // Verify conversation ownership
        const conversation = await Conversation.findOne({
            _id: conversationId,
            userId: req.user._id,
        })

        if (!conversation) {
            return res.status(404).json({
                success: false,
                message: 'Conversation not found',
            })
        }

        // Update only an assistant message belonging to this user
        const message = await Message.findOneAndUpdate(
            {
                _id: messageId,
                conversationId,
                userId: req.user._id,
                role: 'assistant',
            },
            {
                $set: { feedback },
            },
            {
                new: true,
                runValidators: true,
            }
        )

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'AI response not found',
            })
        }

        res.status(200).json({
            success: true,
            message: 'Feedback updated successfully',
            data: {
                messageId: message._id,
                feedback: message.feedback,
            },
        })
    } catch (error) {
        console.error('Rate AI Response Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Server error while updating feedback',
        })
    }
}

export { createMessage, getMessages, rateAIResponse }