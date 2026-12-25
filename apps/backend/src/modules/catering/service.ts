import { MedusaError, MedusaService } from "@medusajs/framework/utils"
import Stripe from "stripe"
import {
  type CateringSettings as Settings,
  DEFAULT_CATERING_SETTINGS,
  eventTypeLabel,
} from "../../lib/catering"
import CateringEnquiry from "./models/catering-enquiry"
import CateringSettings from "./models/catering-settings"

type Options = {
  /** Without a key, quotes can be sent but deposits can't be paid. */
  stripe_api_key?: string
  /** The signing secret of the webhook that points at /hooks/catering. */
  stripe_webhook_secret?: string
  /** e.g. https://thehuntersgrill.co.uk, for links to the quote. */
  storefront_url: string
}

class CateringModuleService extends MedusaService({
  CateringEnquiry,
  CateringSettings,
}) {
  protected options_: Options
  protected stripe_: InstanceType<typeof Stripe> | null

  constructor(container: Record<string, unknown>, options: Options) {
    super(...(arguments as unknown as [Record<string, unknown>]))
    this.options_ = {
      ...options,
      storefront_url: options.storefront_url.replace(/\/+$/, ""),
    }
    this.stripe_ = options.stripe_api_key ? new Stripe(options.stripe_api_key) : null
  }

  async getSettings(): Promise<Settings> {
    const [saved] = await this.listCateringSettings({}, { take: 1 })
    return saved
      ? {
          deposit_percent: saved.deposit_percent,
          refund_days: saved.refund_days,
          balance_days: saved.balance_days,
        }
      : { ...DEFAULT_CATERING_SETTINGS }
  }

  async saveSettings(settings: Settings): Promise<Settings> {
    const [saved] = await this.listCateringSettings({}, { take: 1 })
    if (saved) {
      await this.updateCateringSettings({ id: saved.id, ...settings })
    } else {
      await this.createCateringSettings(settings)
    }
    return this.getSettings()
  }

  async retrieveByToken(token: string) {
    const [enquiry] = await this.listCateringEnquiries({ access_token: token }, { take: 1 })
    // One answer for a wrong link and for one that has no quote yet.
    if (!enquiry?.quoted_at) {
      throw new MedusaError(MedusaError.Types.NOT_FOUND, "We couldn't find that quote.")
    }
    return enquiry
  }

  async quoteUrl(token: string): Promise<string> {
    return `${this.options_.storefront_url}/gb/catering/quote/${token}`
  }

  protected stripe() {
    if (!this.stripe_) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Online payment isn't available right now. Please get in touch to pay your deposit."
      )
    }
    return this.stripe_
  }

  /**
   * The Stripe page where the customer pays. Opening it twice gives the same
   * page, so a deposit can't be paid twice from two tabs.
   */
  async openCheckout(enquiry: {
    id: string
    display_id: number
    access_token: string
    email: string
    event_type: string
    event_date: string
    deposit_pence: number | null
    stripe_session_id: string | null
  }): Promise<{ id: string; url: string }> {
    const stripe = this.stripe()

    if (enquiry.stripe_session_id) {
      const current = await stripe.checkout.sessions.retrieve(enquiry.stripe_session_id)
      if (current.status === "complete") {
        throw new MedusaError(
          MedusaError.Types.NOT_ALLOWED,
          "We're already confirming your payment. We'll email you as soon as it's done."
        )
      }
      if (
        current.status === "open" &&
        current.url &&
        current.amount_total === enquiry.deposit_pence
      ) {
        return { id: current.id, url: current.url }
      }
    }

    const page = await this.quoteUrl(enquiry.access_token)
    const metadata = { catering_enquiry_id: enquiry.id }
    const session = await stripe.checkout.sessions.create(
      {
        mode: "payment",
        locale: "en-GB",
        customer_email: enquiry.email,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: "gbp",
              unit_amount: enquiry.deposit_pence!,
              product_data: {
                name: `Catering deposit, enquiry #${enquiry.display_id}`,
                description: `${eventTypeLabel(enquiry.event_type)} on ${enquiry.event_date}`,
              },
            },
          },
        ],
        metadata,
        payment_intent_data: {
          description: `The Hunters' Grill catering deposit, enquiry #${enquiry.display_id}`,
          metadata,
        },
        success_url: `${page}?payment=done`,
        cancel_url: page,
      },
      // Two clicks at once ask for the same page instead of making two.
      {
        idempotencyKey: `catering:${enquiry.id}:${enquiry.deposit_pence}:${enquiry.stripe_session_id ?? "first"}`,
      }
    )
    return { id: session.id, url: session.url! }
  }

  /**
   * Stops an open payment page from being used, before a quote changes or an
   * enquiry is closed. Refuses if the customer has just paid on it.
   */
  async cancelCheckout(sessionId: string | null): Promise<void> {
    if (!sessionId || !this.stripe_) {
      return
    }
    const session = await this.stripe_.checkout.sessions.retrieve(sessionId)
    if (session.status === "complete") {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "The customer has just paid on this quote. Wait a minute, then refresh."
      )
    }
    if (session.status === "open") {
      await this.stripe_.checkout.sessions.expire(sessionId)
    }
  }

  /** Checks that a webhook really came from Stripe. Throws if it didn't. */
  async readWebhook(rawBody: string | Buffer, signature: string) {
    if (!this.options_.stripe_webhook_secret) {
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        "STRIPE_CATERING_WEBHOOK_SECRET isn't set."
      )
    }
    return this.stripe().webhooks.constructEvent(
      rawBody,
      signature,
      this.options_.stripe_webhook_secret
    )
  }
}

export default CateringModuleService
