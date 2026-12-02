import mongoose from 'mongoose'

const conversationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
        },

        title: {
            type: String,
            trim: true,
            default: 'New Chat',
            maxlength: 100,
        },

        botType: {
            type: String,
            enum: [
                'fitness',
                'health',
                'career',
                'entertainment',
                'diet',
                'books',
            ],
            required: true,
        },

        category: {
            type: String,
            enum: ['casual', 'professional', 'creative'],
            default: 'casual',
        },
    },
    {
        timestamps: true,
    }
)

// Optimize fetching a user's conversations by latest activity
conversationSchema.index({
    userId: 1,
    updatedAt: -1,
})

const Conversation = mongoose.model(
    'Conversation',
    conversationSchema
)

export default Conversation
