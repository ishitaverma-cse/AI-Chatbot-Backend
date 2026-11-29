import genAI from '../config/gemini.js'
import assistantConfig from '../assistants/assistantConfig.js'

// Generate an AI response using conversation history and assistant instructions
const generateAIResponse = async (chatHistory, botType) => {
    const assistant = assistantConfig[botType]

    if (!assistant) {
        throw new Error('Invalid assistant type')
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
                systemInstruction: assistant.systemInstruction,
            },
        })

        return response.text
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
