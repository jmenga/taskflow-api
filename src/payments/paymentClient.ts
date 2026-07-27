import { config } from "../config.js"

export interface ChargeRequest {
  amountCents: number
  currency: string
  reference: string
}

export interface ChargeResult {
  id: string
  status: "succeeded" | "pending" | "failed"
}

/**
 * Minimal client for the payment provider. Billing endpoints built on top of
 * this will land in a follow-up change.
 */
export async function createCharge(request: ChargeRequest): Promise<ChargeResult> {
  const response = await fetch(`${config.payment.baseUrl}/charges`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${config.payment.apiKey}`,
    },
    body: JSON.stringify(request),
  })
  if (!response.ok) {
    throw new Error(`charge failed: ${response.status}`)
  }
  return (await response.json()) as ChargeResult
}
