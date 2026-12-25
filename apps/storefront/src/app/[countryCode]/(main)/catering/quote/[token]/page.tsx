import { Metadata } from "next"
import { notFound } from "next/navigation"

import { BRAND, whatsappLink } from "@lib/brand"
import { getCateringQuote } from "@lib/data/catering"
import { formatEventDate } from "@lib/util/catering"
import { convertToLocale } from "@lib/util/money"
import PayDeposit from "@modules/catering/components/pay-deposit"

export const metadata: Metadata = {
  title: "Your catering quote",
  robots: { index: false },
  // Anyone with this address can see the quote, so don't pass it on.
  referrer: "no-referrer",
}

const pounds = (amount: number) =>
  convertToLocale({ amount, currency_code: "gbp" })

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex justify-between gap-x-6 py-2">
    <dt className="shrink-0 text-ui-fg-subtle">{label}</dt>
    <dd className="min-w-0 break-words text-right">{value}</dd>
  </div>
)

export default async function CateringQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>
  searchParams: Promise<{ payment?: string }>
}) {
  const [{ token }, { payment }] = await Promise.all([params, searchParams])
  const quote = await getCateringQuote(token)

  if (!quote) {
    notFound()
  }

  // Back from Stripe before its confirmation reached us. Only that
  // confirmation marks a deposit as paid.
  const confirming = payment === "done" && !quote.deposit_paid

  const balance = quote.total - quote.deposit
  const inFull = balance <= 0
  const paymentName = inFull ? "payment" : "deposit"

  return (
    <div className="content-container max-w-3xl py-12" data-testid="catering-quote">
      <p className="eyebrow">Catering enquiry #{quote.display_id}</p>
      <h1 className="section-title mb-6">
        {quote.deposit_paid ? "Your event is booked" : "Your catering quote"}
      </h1>

      <div className="rounded-2xl border border-ui-border-base bg-brand-card p-5 xsmall:p-8">
        {quote.message && (
          <p className="mb-6 whitespace-pre-line break-words">{quote.message}</p>
        )}
        <dl className="divide-y divide-ui-border-base">
          <Row label="Event" value={quote.event_type} />
          <Row label="Date" value={formatEventDate(quote.event_date)} />
          <Row label="Guests" value={String(quote.guests)} />
          <Row label="Location" value={quote.location} />
          <Row label="Quote" value={pounds(quote.total)} />
          <Row
            label={
              inFull
                ? quote.deposit_paid
                  ? "Paid in full"
                  : "Pay to book"
                : quote.deposit_paid
                  ? "Deposit paid"
                  : "Deposit to book"
            }
            value={pounds(quote.deposit)}
          />
          {!inFull && (
            <Row
              label="Balance"
              value={`${pounds(balance)}, due ${
                quote.balance_due_on
                  ? `by ${formatEventDate(quote.balance_due_on)}`
                  : "straight away"
              }`}
            />
          )}
        </dl>

        <div className="mt-6 border-t border-ui-border-base pt-6">
          {quote.deposit_paid ? (
            <p role="status">
              Thank you. We&apos;ve received your {paymentName} and we&apos;ll be in
              touch to plan the details.
            </p>
          ) : confirming ? (
            <p role="status">
              Thank you. We&apos;re confirming your payment, which usually takes
              a minute. We&apos;ll email you as soon as it&apos;s done.
            </p>
          ) : quote.problem ? (
            <p role="status">{quote.problem}</p>
          ) : (
            <PayDeposit
              token={token}
              label={`Pay ${pounds(quote.deposit)}${inFull ? "" : " deposit"}`}
            />
          )}
          {!quote.problem || quote.deposit_paid ? (
            <p className="mt-4 text-sm text-ui-fg-subtle">
              {quote.refundable_until
                ? `If you cancel by ${formatEventDate(quote.refundable_until)}, we'll refund your ${paymentName}.`
                : `Your event is soon, so the ${paymentName} can't be refunded if you cancel.`}
            </p>
          ) : null}
        </div>
      </div>

      <p className="mt-6 text-sm text-ui-fg-subtle">
        Questions, or something to change?{" "}
        <a
          href={whatsappLink(`Hi, it's about catering enquiry #${quote.display_id}.`)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-gold underline"
        >
          WhatsApp us
        </a>{" "}
        or email{" "}
        <a href={`mailto:${BRAND.email}`} className="break-all text-brand-gold underline">
          {BRAND.email}
        </a>
        .
      </p>
    </div>
  )
}
