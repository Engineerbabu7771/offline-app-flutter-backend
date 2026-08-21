import { Response, Router } from "express";
import { auth, AuthRequest } from "../middleware/auth";
import { NewTask, tasksTable } from "../db/schema";
import { db } from "../db";

const taskRouter = Router();

taskRouter.post("/", auth, async (req: AuthRequest, res: Response) => {
  try {
    req.body = {
      ...req.body,
      userId: req.user,
      dueAt: new Date(req.body.dueAt),
    };
    const newTask: NewTask = req.body;

    console.log({
      newTask,
    });
    const [task] = await db.insert(tasksTable).values(newTask).returning();

    return res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    return res.status(500).json({ error: error });
  }
});

export default taskRouter;
