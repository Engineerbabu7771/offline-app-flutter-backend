import { Response, Router } from "express";
import { auth, AuthRequest } from "../middleware/auth";
import { NewTask, tasksTable, usersTable } from "../db/schema";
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
taskRouter.post("/sync", auth, async (req: AuthRequest, res: Response) => {
  try {
    const tasksList = req.body;

    if (!Array.isArray(tasksList)) {
      return res.status(400).json({
        success: false,
        error: "Request body must be an array of tasks",
      });
    }

    const filteredTasks: NewTask[] = [];

    for (const t of tasksList) {
      const task: NewTask = {
        ...t,
        userId: req.user,
        dueAt: new Date(t.dueAt),
        createdAt: new Date(t.createdAt),
        updatedAt: new Date(t.updatedAt),
      };

      filteredTasks.push(task);
    }

    console.log("Tasks received:", tasksList);
    console.log("Tasks to insert:", filteredTasks);

    const pushedTasks = await db
      .insert(tasksTable)
      .values(filteredTasks)
      .returning();

    return res.status(201).json({
      success: true,
      pushedTasks,
    });
  } catch (error) {
    console.error("SYNC TASKS ERROR:", error);

    return res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : String(error),
    });
  }
});
export default taskRouter;
