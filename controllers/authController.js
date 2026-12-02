import User from '../models/User.js'
import bcrypt from 'bcryptjs'
import generateToken from '../utils/generateToken.js'

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body


        // Validate required fields
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid name, email and password',
            })
        }

        const normalizedName = name.trim()
        const normalizedEmail = email.trim().toLowerCase()

        // Validate name length
        if (normalizedName.length < 2 || normalizedName.length > 50) {
            return res.status(400).json({
                success: false,
                message: 'Name must contain 2 to 50 characters',
            })
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address',
            })
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: 'Password must contain at least 8 characters',
            })
        }

        // Check if user already exists
        const existingUser = await User.findOne({
            email: normalizedEmail,
        })

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: 'An account with this email already exists',
            })
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12)

        // Create new user
        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            password: hashedPassword,
        })

        // Generate JWT
        const token = generateToken(user._id)

        res.status(201).json({
            success: true,
            message: 'Account created successfully',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                preferences: user.preferences,
            },
        })
    } catch (error) {
        console.error('Registration Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Server error during registration',
        })
    }
}

// @desc    Login an existing user
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body

        // Validate required fields
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email and password',
            })
        }

        const normalizedEmail = email.trim().toLowerCase()

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid email address',
            })
        }

        // Find user and explicitly include password
        const user = await User.findOne({
            email: normalizedEmail,
        }).select('+password')

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            })
        }

        // Compare passwords
        const isPasswordValid = await bcrypt.compare(
            password,
            user.password
        )

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password',
            })
        }

        // Generate JWT
        const token = generateToken(user._id)

        res.status(200).json({
            success: true,
            message: 'Login successful',
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                preferences: user.preferences,
            },
        })
    } catch (error) {
        console.error('Login Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Server error during login',
        })
    }
}

// @desc    Get currently logged-in user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    res.status(200).json({
        success: true,
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email,
            preferences: req.user.preferences,
        },
    })
}


// @desc    Update logged-in user's preferences
// @route   PATCH /api/auth/preferences
// @access  Private
const updatePreferences = async (req, res) => {
    try {
        const { theme, chatbotName } = req.body

        if (theme === undefined && chatbotName === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Please provide at least one preference to update',
            })
        }

        // Validate theme
        if (
            theme !== undefined &&
            !['light', 'dark'].includes(theme)
        ) {
            return res.status(400).json({
                success: false,
                message: 'Theme must be either light or dark',
            })
        }

        // Validate chatbot name
        if (chatbotName !== undefined) {
            if (
                typeof chatbotName !== 'string' ||
                chatbotName.trim().length < 1 ||
                chatbotName.trim().length > 30
            ) {
                return res.status(400).json({
                    success: false,
                    message: 'Chatbot name must contain 1 to 30 characters',
                })
            }
        }

        // Update only the supplied preferences
        if (theme !== undefined) {
            req.user.preferences.theme = theme
        }

        if (chatbotName !== undefined) {
            req.user.preferences.chatbotName = chatbotName.trim()
        }

        await req.user.save()

        res.status(200).json({
            success: true,
            message: 'Preferences updated successfully',
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                preferences: req.user.preferences,
            },
        })
    } catch (error) {
        console.error('Update Preferences Error:', error.message)

        res.status(500).json({
            success: false,
            message: 'Server error while updating preferences',
        })
    }
}

export {
    registerUser,
    loginUser,
    getMe,
    updatePreferences,
}
