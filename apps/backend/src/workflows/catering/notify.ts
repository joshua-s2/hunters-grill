import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { sendNotificationsStep } from "@medusajs/medusa/core-flows"
import {
  CATERING_EVENTS,
  enquiryBalanceDueOn,
  eventTypeLabel,
  refundableUntil,
  ukToday,
} from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"
import { EMAIL_TEMPLATES } from "../../modules/email/templates"
import type { CateringEmailData } from "../../modules/email/templates"
import { ALERT_TEMPLATES } from "../../modules/ntfy/message"
import type { CateringAlertData } from "../../modules/ntfy/message"
import { STAFF_RECIPIENT } from "../../modules/ntfy/service"

const loadEnquiryStep = createStep(
  "load-enquiry",
  async (input: { id: string }, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.retrieveCateringEnquiry(input.id)
    return new StepResponse({
      id: enquiry.id,
      display_id: enquiry.display_id,
      name: enquiry.name,
      email: enquiry.email,
      event_type: enquiry.event_type,
      event_date: enquiry.event_date,
      guests: enquiry.guests,
      location: enquiry.location,
      quote_pence: enquiry.quote_pence ?? 0,
      deposit_pence: enquiry.deposit_paid_pence ?? enquiry.deposit_pence ?? 0,
      quote_message: enquiry.quote_message,
      quoted_at: enquiry.quoted_at ? new Date(enquiry.quoted_at).toISOString() : null,
      balance_due_on: enquiryBalanceDueOn(enquiry),
      refundable_until: refundableUntil(
        enquiry.event_date,
        enquiry.refund_days ?? 0,
        ukToday()
      ),
      quote_url: await service.quoteUrl(enquiry.access_token),
    })
  }
)

type NotifyInput = {
  id: string
  event: (typeof CATERING_EVENTS)[keyof typeof CATERING_EVENTS]
}

/** The emails and phone alerts for each stage of an enquiry. Each goes out once. */
export const notifyCateringWorkflow = createWorkflow(
  "notify-catering",
  (input: NotifyInput) => {
    const enquiry = loadEnquiryStep(input)

    const notifications = transform({ input, enquiry }, ({ input, enquiry }) => {
      const shared = {
        trigger_type: input.event,
        resource_id: enquiry.id,
        resource_type: "catering_enquiry",
      }
      const email = (template: string, key: string) => {
        const data: CateringEmailData = {
          display_id: enquiry.display_id,
          first_name: enquiry.name.trim().split(/\s+/)[0] ?? "",
          event_type: eventTypeLabel(enquiry.event_type),
          event_date: enquiry.event_date,
          guests: enquiry.guests,
          location: enquiry.location,
          quote_total: enquiry.quote_pence / 100,
          deposit: enquiry.deposit_pence / 100,
          quote_message: enquiry.quote_message,
          balance_due_on: enquiry.balance_due_on,
          refundable_until: enquiry.refundable_until,
          quote_url: enquiry.quote_url,
        }
        return { ...shared, to: enquiry.email, channel: "email", template, data, idempotency_key: key }
      }
      const alert = (template: string) => {
        const data: CateringAlertData = {
          enquiry_id: enquiry.id,
          display_id: enquiry.display_id,
          event_type: eventTypeLabel(enquiry.event_type),
          event_date: enquiry.event_date,
          guests: enquiry.guests,
          deposit: enquiry.deposit_pence / 100,
        }
        return {
          ...shared,
          to: STAFF_RECIPIENT,
          channel: "push",
          template,
          data,
          idempotency_key: `${template}:${enquiry.id}`,
        }
      }

      switch (input.event) {
        case CATERING_EVENTS.ENQUIRY_CREATED:
          return [alert(ALERT_TEMPLATES.CATERING_ENQUIRY)]
        case CATERING_EVENTS.QUOTE_SENT:
          // A changed quote is a new email.
          return [
            email(
              EMAIL_TEMPLATES.CATERING_QUOTE,
              `${EMAIL_TEMPLATES.CATERING_QUOTE}:${enquiry.id}:${enquiry.quoted_at}`
            ),
          ]
        case CATERING_EVENTS.DEPOSIT_PAID:
          return [
            email(
              EMAIL_TEMPLATES.CATERING_DEPOSIT,
              `${EMAIL_TEMPLATES.CATERING_DEPOSIT}:${enquiry.id}`
            ),
            alert(ALERT_TEMPLATES.CATERING_DEPOSIT),
          ]
        default:
          return []
      }
    })

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
