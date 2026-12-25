"use client"

import { sendCateringEnquiry } from "@lib/data/catering"
import { CATERING_EVENT_TYPES } from "@lib/util/catering"
import ErrorMessage from "@modules/checkout/components/error-message"
import { useActionState, useState } from "react"

const FIELD =
  "mt-2 w-full rounded-xl border border-ui-border-strong bg-ui-bg-field px-4 py-3 text-base placeholder:text-ui-fg-muted"

const Field = ({
  label,
  name,
  children,
}: {
  label: string
  name: string
  children: React.ReactNode
}) => (
  <div className="min-w-0">
    <label htmlFor={`catering-${name}`} className="text-sm font-semibold">
      {label}
    </label>
    {children}
  </div>
)

const EMPTY = {
  name: "",
  email: "",
  phone: "",
  event_type: "",
  event_date: "",
  guests: "",
  location: "",
  message: "",
}

const EnquiryForm = () => {
  const [state, formAction, isPending] = useActionState(sendCateringEnquiry, null)
  // Kept here because React clears a form after it's sent, even if it failed.
  const [values, setValues] = useState(EMPTY)

  if (state?.state === "success") {
    return (
      <div role="status" data-testid="catering-enquiry-sent">
        <h2 className="mb-3 font-display text-2xl text-brand-gold">
          We&apos;ve got your enquiry
        </h2>
        <p className="text-ui-fg-subtle">
          {state.displayId
            ? `Your enquiry number is #${state.displayId}. `
            : ""}
          We&apos;ll look at the details and email you a quote. If you like it,
          you can pay a deposit online to book.
        </p>
      </div>
    )
  }

  const field = (name: keyof typeof EMPTY) => ({
    id: `catering-${name}`,
    name,
    value: values[name],
    onChange: (
      event: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >
    ) => {
      const { value } = event.target
      // Autofill changes several fields at once, so build on the latest values.
      setValues((current) => ({ ...current, [name]: value }))
    },
    className: FIELD,
  })

  return (
    <form action={formAction} data-testid="catering-enquiry-form">
      <div className="grid grid-cols-1 gap-5 xsmall:grid-cols-2">
        <Field label="Your name" name="name">
          <input {...field("name")} required maxLength={100} autoComplete="name" />
        </Field>
        <Field label="Email" name="email">
          <input {...field("email")} type="email" required maxLength={254} autoComplete="email" />
        </Field>
        <Field label="Phone (optional)" name="phone">
          <input {...field("phone")} type="tel" maxLength={30} autoComplete="tel" />
        </Field>
        <Field label="Type of event" name="event_type">
          <select {...field("event_type")} required>
            <option value="" disabled>
              Choose one
            </option>
            {CATERING_EVENT_TYPES.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Date of the event" name="event_date">
          <input {...field("event_date")} type="date" required />
        </Field>
        <Field label="Number of guests" name="guests">
          <input {...field("guests")} type="number" inputMode="numeric" min={1} max={5000} step={1} required />
        </Field>
        <div className="xsmall:col-span-2">
          <Field label="Where is it? (town or postcode)" name="location">
            <input {...field("location")} required minLength={2} maxLength={200} />
          </Field>
        </div>
        <div className="xsmall:col-span-2">
          <Field label="What do you have in mind? (optional)" name="message">
            <textarea
              {...field("message")}
              rows={5}
              maxLength={2000}
              placeholder="Favourite dishes, timings, allergies in your group..."
            />
          </Field>
        </div>
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="catering-website">Leave this empty</label>
        <input id="catering-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <ErrorMessage
        error={state?.state === "error" ? state.error : null}
        data-testid="catering-enquiry-error"
      />
      <button
        type="submit"
        disabled={isPending}
        className="btn-gold mt-6 w-full disabled:opacity-60 xsmall:w-auto"
        data-testid="catering-enquiry-submit"
      >
        {isPending ? "Sending..." : "Send enquiry"}
      </button>
    </form>
  )
}

export default EnquiryForm
