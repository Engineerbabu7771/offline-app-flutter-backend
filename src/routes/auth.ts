import express, { Request, Response } from 'express'
import { db } from '../db'
import { usersTable } from '../db/schema'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { AuthRequest, auth } from '../middleware/auth'
import { UUID } from 'crypto'

const authRouter = express.Router()

authRouter.get('/', (req, res) => {
  res.send('Welcome to authRouter')
})

interface SignUpBody {
  name: string
  email: string
  password: string
}

authRouter.post(
  '/register',
  async (req: Request<{}, {}, SignUpBody>, res: Response) => {
    try {
      const { name, email, password } = req.body
      if (!name || !email || !password) {
        return res.status(400).json({
          message: 'All fields are required'
        })
      }

      // CHECK EMAIL ALREADY EXISTS
      const [exists] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email))

      if (exists) {
        return res.status(400).json({
          message: 'User already exists'
        })
      }

      //PASSWORD HASHING
      const hashedPassword = await bcrypt.hash(password, 10)

      // INSERT NEW USER
      const [user] = await db
        .insert(usersTable)
        .values({
          name,
          email,
          password: hashedPassword
        })
        .returning();


          //GENERATE JWT TOKEN
      const token = jwt.sign(
        { id: user?.id },
        'ILoveCODING56#.?909))367236gdgdhdhgdhdg',
        { expiresIn: '1h' }
      )


      return res.status(201).json({
        user,
        token
      })
    } catch (error) {
      return res.status(500).json({
        error: error
      })
    }
  }
)

// LOGIN!

interface SignInBody {
  email: string
  password: string
}

authRouter.post(
  '/login',
  async (req: Request<{}, {}, SignInBody>, res: Response) => {
    try {
      const { email, password } = req.body
      if (!email || !password) {
        return res.status(400).json({
          message: 'All fields are required'
        })
      }

      // CHECK EMAIL ALREADY EXISTS
      const [exists] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.email, email))

      if (!exists) {
        return res.status(400).json({
          message: 'User not found'
        })
      }

      //PASSWORD CHECK
      const isPasswordValid = await bcrypt.compare(password, exists.password)

      if (!isPasswordValid) {
        return res.status(400).json({
          message: 'Invalid password'
        })
      }

      //GENERATE JWT TOKEN
      const token = jwt.sign(
        { id: exists.id },
        'ILoveCODING56#.?909))367236gdgdhdhgdhdg',
        { expiresIn: '1h' }
      )

      return res.status(200).json({
        user: exists,
        token
      })
    } catch (error) {
      return res.status(500).json({
        error: error
      })
    }
  }
)

authRouter.post('/tokenIsValid', async (req: Request, res: Response) => {
  try {
    const token = req.headers['x-auth-token'] as string
    if (!token) {
      return res.status(400).json(false)
    }

    const verified = jwt.verify(
      token,
      'ILoveCODING56#.?909))367236gdgdhdhgdhdg'
    )

    if (!verified) {
      return res.status(400).json(false)
    }

    const verifiedToken = verified as { id: UUID }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, verifiedToken.id))

    if (!user) {
      return res.status(400).json(false)
    }

    return res.status(200).json(true)
  } catch (error) {
    return res.status(500).json({
      error: error
    })
  }
})

// GET USER PROFILE!
authRouter.get('/me', auth, async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: 'User not found!'
      })
    }

    const [user] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.id, req.user!))

    if (!user) {
      return res.status(404).json({
        message: 'User not found'
      })
    }

    return res.status(200).json({
      ...user,
      token: req.token
    })
  } catch (error) {
    return res.status(500).json({
      error: error
    })
  }
})

export default authRouter
