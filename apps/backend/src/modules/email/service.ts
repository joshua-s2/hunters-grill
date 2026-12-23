import { mkdir, writeFile } from "node:fs/promises"
import path from "node:path"
import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"
import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import { renderEmail } from "./templates"

type Options = {
  /** Without a key, emails are saved as files instead of sent (local development). */
  api_key?: string
  /** e.g. "The Hunters' Grill <orders@thehuntersgrill.co.uk>" */
  from: string
  /** Where customers' replies go, e.g. the shop's own inbox. */
  reply_to?: string
  /** e.g. https://thehuntersgrill.co.uk, for links in emails. */
  storefront_url: string
}

/**
 * Sends the shop's emails through Resend (https://resend.com). The domain
 * must be verified in Resend, or every email is refused.
 */
class EmailProviderService extends AbstractNotificationProviderService {
  static identifier = "hunters-email"

  protected logger_: Logger
  protected options_: Options

  static validateOptions(options: Record<string, unknown>) {
    for (const key of ["from", "storefront_url"]) {
      if (!options[key]) {
        throw new MedusaError(
          MedusaError.Types.INVALID_DATA,
          `The email provider needs the "${key}" option.`
        )
      }
    }
  }

  constructor({ logger }: { logger: Logger }, options: Options) {
    super()
    this.logger_ = logger
    this.options_ = {
      ...options,
      storefront_url: options.storefront_url.replace(/\/+$/, ""),
    }
  }

  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    const email = renderEmail(notification.template, notification.data ?? {}, {
      storefrontUrl: this.options_.storefront_url,
    })

    if (!this.options_.api_key) {
      return this.savePreview(notification, email)
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.options_.api_key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: notification.from?.trim() || this.options_.from,
        to: [notification.to],
        reply_to: this.options_.reply_to || undefined,
        subject: email.subject,
        html: email.html,
        text: email.text,
      }),
    })

    const body = (await response.json().catch(() => ({}))) as {
      id?: string
      message?: string
    }
    if (!response.ok) {
      // Thrown, so the notification is saved as failed and the event retried.
      throw new MedusaError(
        MedusaError.Types.UNEXPECTED_STATE,
        `Resend refused the "${notification.template}" email (${response.status}): ${body.message ?? "no reason given"}`
      )
    }
    return { id: body.id }
  }

  /** Local development: write the email to apps/backend/.emails to open in a browser. */
  private async savePreview(
    notification: ProviderSendNotificationDTO,
    email: { subject: string; html: string; text: string }
  ): Promise<ProviderSendNotificationResultsDTO> {
    const dir = path.join(process.cwd(), ".emails")
    const name = `${new Date().toISOString().replace(/[:.]/g, "-")}-${notification.template}`
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, `${name}.html`), email.html)
    await writeFile(
      path.join(dir, `${name}.txt`),
      `To: ${notification.to}\nSubject: ${email.subject}\n\n${email.text}`
    )
    this.logger_.info(
      `No RESEND_API_KEY, so the "${email.subject}" email to ${notification.to} was saved in .emails/${name}.html instead of sent.`
    )
    return {}
  }
}

export default EmailProviderService
