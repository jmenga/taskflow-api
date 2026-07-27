import { Router } from "express"

import { notifyTaskCompleted } from "../notifications/notifier.js"
import {
  completeTask,
  createTask,
  deleteTask,
  getTask,
  listTasks,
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

tasksRouter.get("/:id", (req, res) => {
  const task = getTask(parseId(req.params.id))
  res.json(task)
})

tasksRouter.post("/:id/complete", (req, res) => {
  const task = completeTask(parseId(req.params.id))
  try {
    notifyTaskCompleted(task)
  } catch (error) {
    console.error(`completion webhook failed for task ${task.id}`, error)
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
