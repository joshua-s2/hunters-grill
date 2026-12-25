import { model } from "@medusajs/framework/utils"

/** A request for event catering, with its quote and deposit. See src/lib/catering.ts. */
const CateringEnquiry = model
  .define("catering_enquiry", {
    id: model.id({ prefix: "cater" }).primaryKey(),
    /** The number people use, e.g. "enquiry #12". */
    display_id: model.autoincrement(),
    /** In the quote's link. Anyone who has it can see the quote, so it's unguessable. */
    access_token: model.text(),
    status: model.enum(["new", "quoted", "deposit_paid", "closed"]).default("new"),

    name: model.text().searchable(),
    email: model.text().searchable(),
    phone: model.text().nullable(),
    event_type: model.text(),
    /** YYYY-MM-DD */
    event_date: model.text(),
    guests: model.number(),
    location: model.text(),
    message: model.text().nullable(),

    quote_pence: model.number().nullable(),
    deposit_pence: model.number().nullable(),
    /** What the quote includes, written by staff for the customer. */
    quote_message: model.text().nullable(),
    /** These two are copied from the settings with each quote, so later changes don't alter it. */
    refund_days: model.number().nullable(),
    balance_days: model.number().nullable(),
    quoted_at: model.dateTime().nullable(),

    /** The latest Stripe Checkout page opened for the deposit. */
    stripe_session_id: model.text().nullable(),
    stripe_payment_intent_id: model.text().nullable(),
    deposit_paid_pence: model.number().nullable(),
    deposit_paid_at: model.dateTime().nullable(),
  })
  .indexes([{ on: ["access_token"], unique: true }, { on: ["status"] }])

export default CateringEnquiry
