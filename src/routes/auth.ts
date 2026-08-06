
import express from 'express';

const authRouter = express.Router();


authRouter.get('/', (req, res) => {
    res.send("Welcome to authRouter")
})

export default authRouter;