import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"
import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import { renderAlert } from "./message"

type Options = {
  /** e.g. https://ntfy.sh, or the shop's own ntfy server. */
  server_url: string
  /** The topic the staff subscribe to in the ntfy app. Without it, alerts are only logged. */
  topic?: string
  /** An ntfy access token (tk_...), when the server requires a login. */
  access_token?: string
  /** e.g. https://admin.example/app, opened when the notification is tapped. */
  admin_url: string
}

/** Staff alerts go to everyone subscribed to the topic, not to one person. */
export const STAFF_RECIPIENT = "staff"

/** ntfy's "high" priority: the phone buzzes and makes a sound. */
const HIGH_PRIORITY = 4

const REQUEST_TIMEOUT_MS = 10_000

/**
 * Sends staff alerts as phone notifications through ntfy (https://ntfy.sh).
 * Staff install the ntfy app and subscribe to the shop's topic.
 */
class NtfyProviderService extends AbstractNotificationProviderService {
  static identifier = "hunters-ntfy"

  protected logger_: Logger
  protected options_: Options

  static validateOptions(options: Record<string, unknown>) {
    for (const key of ["server_url", "admin_url"]) {
      if (!options[key]) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `The ntfy provider needs the "${key}" option.`
        )
      }
    }
  }

  constructor({ logger }: { logger: Logger }, options: Options) {
    super()
    this.logger_ = logger
    this.options_ = {
      ...options,
      server_url: options.server_url.replace(/\/+$/, ""),
      admin_url: options.admin_url.replace(/\/+$/, ""),
    }
  }

  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    const alert = renderAlert(notification.template, notification.data ?? {}, {
      adminUrl: this.options_.admin_url,
    })

    if (!this.options_.topic) {
      this.logger_.info(
        `NTFY_TOPIC isn't set, so this phone alert was not sent:\n${alert.title}\n${alert.message}\n${alert.url}`
      )
      return {}
    }

    let response: Response
    try {
      response = await fetch(this.options_.server_url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(this.options_.access_token
            ? { Authorization: `Bearer ${this.options_.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          topic: this.options_.topic,
          title: alert.title,
          message: alert.message,
          tags: alert.tags,
          priority: HIGH_PRIORITY,
          click: alert.url,
          actions: [{ action: "view", label: "Open in admin", url: alert.url }],
        }),
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })
    } catch (error) {
      // Thrown, so the notification is saved as failed and the event retried.
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Couldn't reach ntfy at ${this.options_.server_url} (${error instanceof Error ? error.name : "network error"}).`
      )
    }

    const body = (await response.json().catch(() => ({}))) as {
      id?: string
      error?: string
    }
    if (!response.ok) {
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `ntfy refused the "${notification.template}" alert (${response.status}): ${body.error ?? "no reason given"}`
      )
    }
    return { id: body.id }
  }
}

export default NtfyProviderService
