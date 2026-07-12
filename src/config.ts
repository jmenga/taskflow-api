export const config = {
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? ":memory:",
  webhook: {
    // Optional: when set, task completions are POSTed here.
    url: process.env.WEBHOOK_URL ?? null,
    timeoutMs: Number(process.env.WEBHOOK_TIMEOUT_MS ?? 5000),
  },
}
