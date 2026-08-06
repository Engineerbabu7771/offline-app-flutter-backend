
import express, { Request, Response } from 'express';
import { db } from '../db';
import { usersTable } from '../db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const authRouter = express.Router();


authRouter.get('/', (req, res) => {
    res.send("Welcome to authRouter")
})


interface SignUpBody {
    name: string;
    email: string;
    password: string;
}

authRouter.post('/register', async (req: Request<{}, {}, SignUpBody>, res: Response) => {

    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // CHECK EMAIL ALREADY EXISTS
        const [exists] = await db.select().from(usersTable)
            .where(eq(usersTable.email, email));

        if (exists) {
            return res.status(400).json({
                message: "User already exists"
            });
        }

        //PASSWORD HASHING
        const hashedPassword = await bcrypt.hash(password, 10);

        // INSERT NEW USER
        await db.insert(usersTable).values({
            name,
            email,
            password: hashedPassword
        });

        return res.status(201).json({
            success: true,
            message: "User created successfully"
        });

    } catch (error) {
        res.status(500).json({
            error: error
        })
    }
});

export default authRouter;