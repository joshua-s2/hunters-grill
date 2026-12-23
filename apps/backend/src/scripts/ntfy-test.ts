import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/**
 * Sends a test notification to the staff's ntfy topic, to check phones are
 * subscribed. Run: npx medusa exec ./src/scripts/ntfy-test.ts
 */
export default async function ntfyTest({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const server = (process.env.NTFY_URL || "https://ntfy.sh").replace(/\/+$/, "")
  const topic = process.env.NTFY_TOPIC
  if (!topic) {
    logger.error('Set NTFY_TOPIC in .env first (see "Phone alerts" in README.md).')
    return
  }

  const response = await fetch(server, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(process.env.NTFY_TOKEN
        ? { Authorization: `Bearer ${process.env.NTFY_TOKEN}` }
        : {}),
    },
    body: JSON.stringify({
      topic,
      title: "The Hunters' Grill",
      message: "New-order alerts are working on this phone.",
      tags: ["white_check_mark"],
      priority: 4,
    }),
    signal: AbortSignal.timeout(10_000),
  })
  const body = (await response.json().catch(() => ({}))) as { error?: string }

  if (response.ok) {
    logger.info(`Test notification sent to ${server}. Every phone subscribed to the topic should show it now.`)
  } else {
    logger.error(`ntfy refused the test (${response.status}): ${body.error ?? "no reason given"}`)
  }
}
