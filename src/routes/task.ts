import { Response, Router } from "express";
import { auth, AuthRequest } from "../middleware/auth";
import { NewTask, tasksTable } from "../db/schema";
import { db } from "../db";
import { eq } from "drizzle-orm";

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

taskRouter.get("/", auth, async (req: AuthRequest, res: Response) => {
  try {
    const allTasks = await db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.userId, req.user!));

    return res.status(200).json({
      success: true,
      allTasks,
    });
  } catch (error) {
    return res.status(500).json({ error: error });
  }
});

taskRouter.delete("/", auth, async (req: AuthRequest, res: Response) => {
  try {
    const { taskId }: { taskId: string } = req.body;

    const [taskToDelete] = await db
      .select()
      .from(tasksTable)
      .where(eq(tasksTable.id, taskId));

    if (!taskToDelete?.id) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (taskToDelete.userId != req.user!) {
      return res
        .status(401)
        .json({ message: "You are not allowed to perform this action." });
    }

    await db.delete(tasksTable).where(eq(tasksTable.id, taskId));

    return res.status(200).json({
      success: true,
    });
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : String(error),
    });
  }
});

export default taskRouter;
