import { Router } from "express"

import { notifyTaskCompleted } from "../notifications/notifier.js"
import {
  completeTask,
  createTask,
  deleteTask,
  getTask,
  listTasks,
  searchTasks,
  TaskNotFoundError,
} from "../services/taskService.js"

export const tasksRouter = Router()

tasksRouter.get("/", (_req, res) => {
  res.json(listTasks())
})

tasksRouter.post("/", (req, res) => {
  const { title, description, priority } = req.body ?? {}
  if (typeof title !== "string" || title.trim() === "") {
    res.status(400).json({ error: "title is required" })
    return
  }
  const task = createTask({ title: title.trim(), description, priority })
  res.status(201).json(task)
})

tasksRouter.get("/search", (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q : ""
  if (q.trim() === "") {
    res.status(400).json({ error: "q is required" })
    return
  }
  res.json(searchTasks(q))
})

tasksRouter.get("/:id", (req, res) => {
  const task = getTask(parseId(req.params.id))
  res.json(task)
})

tasksRouter.post("/:id/complete", async (req, res) => {
  const task = completeTask(parseId(req.params.id))
  try {
    await notifyTaskCompleted(task)
  } catch (error) {
    res.status(502).json({ task, error: "completion webhook failed", detail: String(error) })
    return
  }
  res.json({ task, notified: true })
})

tasksRouter.delete("/:id", (req, res) => {
  deleteTask(parseId(req.params.id))
  res.status(204).end()
})

function parseId(raw: string | undefined): number {
  const id = Number(raw)
  if (!Number.isInteger(id) || id < 1) throw new TaskNotFoundError(id)
  return id
}
