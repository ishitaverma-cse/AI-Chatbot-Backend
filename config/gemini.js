import { GoogleGenAI } from '@google/genai'
import dotenv from 'dotenv'

dotenv.config()

const genAI = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,

    // Maximum time allowed for a Gemini API request
    httpOptions: {
        timeout: 30000,
    },
})

export default genAI
