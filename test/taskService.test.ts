import { beforeEach, describe, expect, it } from "vitest"

import { reset } from "../src/db/database.js"
import {
  completeTask,
  createTask,
  deleteTask,
  getTask,
  listTasks,
  TaskNotFoundError,
} from "../src/services/taskService.js"

beforeEach(() => {
  reset()
})

describe("taskService", () => {
  it("creates a task with defaults", () => {
    const task = createTask({ title: "write demo plan" })
    expect(task.title).toBe("write demo plan")
    expect(task.priority).toBe(3)
    expect(task.status).toBe("open")
  })

  it("clamps priority into the 1-5 range", () => {
    expect(createTask({ title: "a", priority: 0 }).priority).toBe(1)
    expect(createTask({ title: "b", priority: 9 }).priority).toBe(5)
  })

  it("completes a task exactly once", () => {
    const task = createTask({ title: "record demo" })
    const done = completeTask(task.id)
    expect(done.status).toBe("done")
    expect(done.completed_at).not.toBeNull()
    expect(completeTask(task.id).completed_at).toBe(done.completed_at)
  })

  it("lists open tasks before completed ones", () => {
    const first = createTask({ title: "first" })
    createTask({ title: "second" })
    completeTask(first.id)
    const titles = listTasks().map((t) => `${t.title}:${t.status}`)
    expect(titles).toEqual(["second:open", "first:done"])
  })

  it("throws on unknown ids", () => {
    expect(() => getTask(999)).toThrow(TaskNotFoundError)
    expect(() => deleteTask(999)).toThrow(TaskNotFoundError)
  })
})

describe("searchTasks", () => {
  it("matches on title", async () => {
    const { searchTasks } = await import("../src/services/taskService.js")
    createTask({ title: "record the demo" })
    createTask({ title: "unrelated" })
    expect(searchTasks("demo").map((t) => t.title)).toEqual(["record the demo"])
  })
})
