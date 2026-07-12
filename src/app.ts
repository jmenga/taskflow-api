import express, { type NextFunction, type Request, type Response } from "express"

import { tasksRouter } from "./routes/tasks.js"
import { TaskNotFoundError } from "./services/taskService.js"

export function createApp(): express.Express {
  const app = express()
  app.use(express.json())
  app.use("/tasks", tasksRouter)

  app.use((error: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (error instanceof TaskNotFoundError) {
      res.status(404).json({ error: error.message })
      return
    }
    next(error)
  })

  return app
}
