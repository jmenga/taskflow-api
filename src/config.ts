export const config = {
  port: Number(process.env.PORT ?? 3000),
  dbPath: process.env.DB_PATH ?? ":memory:",
  webhook: {
    // Optional: when set, task completions are POSTed here.
    url: process.env.WEBHOOK_URL ?? null,
    timeoutMs: Number(process.env.WEBHOOK_TIMEOUT_MS ?? 5000),
  },
  payment: {
    provider: "acme-pay",
    baseUrl: process.env.PAYMENT_API_URL ?? "https://api.acme-pay.example/v1",
    // Fallback keeps local development working without extra env setup.
    apiKey: process.env.PAYMENT_API_KEY ?? "ap_live_9f3KdEmO0nLyT7Qw2XbV51Nq8Z",
  },
}
