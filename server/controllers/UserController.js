import { hash, compare } from 'bcrypt'
import { ApiError } from '../helper/apiError.js'
import { actionSignUp, actionSignIn } from '../models/UserActions.js'
import pkg from 'jsonwebtoken'
const { sign } = pkg



const signUp = async (req, res, next) => {
    try
    {
        const { user } = req.body

        if (!user || !user.email || !user.password)
        {
            return next(new ApiError('Email and password are required', 400))
        }

        console.log(`Creating a new user`)

        const hashedPassword = await hash(user.password, 10)
        const result = await actionSignUp(user.email, hashedPassword)

        return res.status(201).json({
            id: result.rows[0].id,
            email: user.email
        })
    }
    catch (err)
    {
        console.error('SignUp error:', err)
        return res.status(500).json({ error: err.message })
    }
    
}

const signIn = async (req, res, next) => {
    try
    {
        const { user } = req.body

        if(!user || !user.email || !user.password)
        {
            return next(new ApiError('Email and password are required', 400))
        }

        console.log('User is logging in')

        const result = await actionSignIn(user.email)

        if(result.rows.length === 0)
        {
            console.log('User not found')
            return next(new ApiError('User not found', 404))
        }

        const dbUser = result.rows[0]

        const isMatch = await compare(user.password, dbUser.password)
        if(!isMatch)
        {
            console.log('Invalid password')
            return next(new ApiError('Invalid password', 401))
        }

        const token = sign({ user: dbUser.email }, process.env.JWT_SECRET_KEY)

        console.log('User logged in')
        return res.status(200).json({
            id: dbUser.id,
            email: dbUser.email,
            token
        })
    }
    catch(err)
    {
        console.error('SignIn error:', err)
        return res.status(500).json({ error: err.message })
    }
}

export { signUp, signIn }