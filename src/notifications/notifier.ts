import { config } from "../config.js"
import type { TaskRow } from "../db/database.js"

export class WebhookDeliveryError extends Error {
  constructor(message: string, readonly status?: number) {
    super(message)
    this.name = "WebhookDeliveryError"
  }
}

/**
 * Delivers a task-completed event to the configured webhook.
 *
 * Resolves once the receiver has acknowledged the event; rejects with
 * WebhookDeliveryError on timeout or a non-2xx response. Callers decide how
 * delivery failures are surfaced.
 */
export async function notifyTaskCompleted(task: TaskRow): Promise<void> {
  if (config.webhook.url === null) return

  const response = await fetch(config.webhook.url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      event: "task.completed",
      taskId: task.id,
      title: task.title,
      completedAt: task.completed_at,
    }),
    signal: AbortSignal.timeout(config.webhook.timeoutMs),
  })

  if (!response.ok) {
    throw new WebhookDeliveryError(`webhook responded ${response.status}`, response.status)
  }
}
