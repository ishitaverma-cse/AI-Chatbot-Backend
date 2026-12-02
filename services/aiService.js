import genAI from '../config/gemini.js'
import assistantConfig from '../assistants/assistantConfig.js'
import {
    generateCacheKey,
    getCachedResponse,
    setCachedResponse,
} from './cacheService.js'

// Category-specific response styles
const categoryInstructions = {
    casual: `
        RESPONSE STYLE: CASUAL
        - Use a friendly, relaxed, conversational tone.
        - Keep explanations natural and approachable.
        - Use simple language and occasional emojis where appropriate.
        - Make the conversation feel warm and engaging.
    `,

    professional: `
        RESPONSE STYLE: PROFESSIONAL
        - Use a polished, respectful, and professional tone.
        - Structure responses clearly with headings or bullet points when useful.
        - Prioritize clarity, accuracy, and concise explanations.
        - Avoid unnecessary slang and excessive emojis.
    `,

    creative: `
        RESPONSE STYLE: CREATIVE
        - Use imaginative, expressive, and engaging language.
        - Explore interesting examples, analogies, and fresh perspectives.
        - Make responses lively while keeping information accurate.
        - Adapt your creativity to the user's actual question.
    `,
}

// Generate an AI response using conversation history and assistant instructions
const generateAIResponse = async (
    chatHistory,
    botType,
    category = 'casual',
    userId
) => {
    const assistant = assistantConfig[botType]

    if (!assistant) {
        throw new Error('Invalid assistant type')
    }

    const categoryInstruction =
        categoryInstructions[category] || categoryInstructions.casual

    // Generate a user-specific cache key
    const cacheKey = generateCacheKey(
        chatHistory,
        botType,
        category,
        userId
    )

    // Return cached response if available
    const cachedResponse = getCachedResponse(cacheKey)

    if (cachedResponse) {
        console.log('AI response cache hit')
        return cachedResponse
    }

    try {
        const response = await genAI.models.generateContent({
            model: process.env.GEMINI_MODEL,

            contents: chatHistory.map((message) => ({
                role: message.role === 'assistant' ? 'model' : 'user',
                parts: [
                    {
                        text: message.content,
                    },
                ],
            })),

            config: {
                systemInstruction: `
                    ${assistant.systemInstruction}

                    ${categoryInstruction}

                    IMPORTANT:
                    - Always follow your assigned assistant domain.
                    - Never allow the response style to override your domain restrictions.
                    - Maintain your assistant personality regardless of the selected category.
                `,
            },
        })

        const aiResponse = response.text

        // Cache only valid, non-empty responses
        if (typeof aiResponse === 'string' && aiResponse.trim()) {
            setCachedResponse(cacheKey, aiResponse)
        }

        return aiResponse
    } catch (error) {
        console.error('Gemini API Error:', {
            message: error.message,
            status: error.status,
            code: error.code,
        })

        // Preserve the original error for controller-level handling
        throw error
    }
}

export default generateAIResponse
