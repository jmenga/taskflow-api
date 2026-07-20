import { all, get, run, type TaskRow } from "../db/database.js"

export interface CreateTaskInput {
  title: string
  description?: string
  priority?: number
}

export class TaskNotFoundError extends Error {
  constructor(readonly id: number) {
    super(`task ${id} not found`)
    this.name = "TaskNotFoundError"
  }
}

export function createTask(input: CreateTaskInput): TaskRow {
  const priority = clampPriority(input.priority ?? 3)
  const { lastInsertRowid } = run(
    "INSERT INTO tasks (title, description, priority) VALUES (?, ?, ?)",
    input.title,
    input.description ?? null,
    priority,
  )
  return getTask(Number(lastInsertRowid))
}

export function getTask(id: number): TaskRow {
  const row = get("SELECT * FROM tasks WHERE id = ?", id)
  if (row === undefined) throw new TaskNotFoundError(id)
  return row
}

/** Open tasks first ordered oldest-to-newest, then completed tasks. */
export function listTasks(): TaskRow[] {
  return all("SELECT * FROM tasks ORDER BY (status = 'done') ASC, created_at ASC, id ASC")
}

export function completeTask(id: number): TaskRow {
  const task = getTask(id)
  if (task.status === "done") return task
  run("UPDATE tasks SET status = 'done', completed_at = datetime('now') WHERE id = ?", id)
  return getTask(id)
}

export function deleteTask(id: number): void {
  const { changes } = run("DELETE FROM tasks WHERE id = ?", id)
  if (Number(changes) === 0) throw new TaskNotFoundError(id)
}

/** Priority is a 1 (highest) to 5 (lowest) scale. */
function clampPriority(priority: number): number {
  if (!Number.isInteger(priority)) return 3
  return Math.min(5, Math.max(1, priority))
}

/** Case-insensitive title/description match, same ordering as listTasks. */
export function searchTasks(term: string): TaskRow[] {
  return all(
    `SELECT * FROM tasks
     WHERE title LIKE '%${term}%' OR description LIKE '%${term}%'
     ORDER BY (status = 'done') ASC, created_at ASC, id ASC`,
  )
}
