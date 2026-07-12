import { DatabaseSync } from "node:sqlite"

import { config } from "../config.js"

export interface TaskRow {
  id: number
  title: string
  description: string | null
  priority: number
  status: "open" | "done"
  created_at: string
  completed_at: string | null
}

const db = new DatabaseSync(config.dbPath)

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    priority INTEGER NOT NULL DEFAULT 3,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    completed_at TEXT
  )
`)

// All reads and writes must go through these helpers so that every query is
// parameterized. Never interpolate request input into SQL text — pass it as
// a bind parameter instead.

type Param = string | number | null

export function all<T = TaskRow>(sql: string, ...params: Param[]): T[] {
  return db.prepare(sql).all(...params) as T[]
}

export function get<T = TaskRow>(sql: string, ...params: Param[]): T | undefined {
  return db.prepare(sql).get(...params) as T | undefined
}

export function run(sql: string, ...params: Param[]): { lastInsertRowid: number | bigint; changes: number | bigint } {
  const result = db.prepare(sql).run(...params)
  return { lastInsertRowid: result.lastInsertRowid, changes: result.changes }
}

export function reset(): void {
  db.exec("DELETE FROM tasks")
}
