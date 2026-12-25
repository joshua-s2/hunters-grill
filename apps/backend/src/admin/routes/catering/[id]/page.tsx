import {
  Badge,
  Button,
  Container,
  Copy,
  Heading,
  Input,
  Label,
  Text,
  Textarea,
  toast,
  usePrompt,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ReactNode, useState } from "react"
import { Link, useParams } from "react-router-dom"
import {
  CateringEnquiry,
  CateringSettings,
  eventTypeLabel,
  formatDay,
  formatPence,
  isBalanceDueNow,
  penceToPounds,
  poundsToPence,
  STATUS,
  suggestDeposit,
} from "../../../lib/catering"
import { sdk } from "../../../lib/sdk"

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="grid grid-cols-[120px_1fr] gap-x-4 px-6 py-3">
    <Text size="small" weight="plus" className="text-ui-fg-subtle">
      {label}
    </Text>
    <Text size="small" as="div" className="whitespace-pre-line break-words">
      {children}
    </Text>
  </div>
)

const QuoteForm = ({
  enquiry,
  settings,
  onSaved,
}: {
  enquiry: CateringEnquiry
  settings: CateringSettings
  onSaved: () => void
}) => {
  const prompt = usePrompt()
  const [total, setTotal] = useState(
    enquiry.quote_pence ? penceToPounds(enquiry.quote_pence) : ""
  )
  const [deposit, setDeposit] = useState(
    enquiry.deposit_pence ? penceToPounds(enquiry.deposit_pence) : ""
  )
  // The deposit follows the quote until someone types their own.
  const [ownDeposit, setOwnDeposit] = useState(!!enquiry.deposit_pence)
  const [message, setMessage] = useState(enquiry.quote_message ?? "")

  // Too close to the event to split the payment, so suggest all of it.
  const dueNow = isBalanceDueNow(enquiry.event_date, settings.balance_days)
  const percent = dueNow ? 100 : settings.deposit_percent

  const totalPence = poundsToPence(total)
  const depositPence = poundsToPence(deposit)
  const problem =
    totalPence === null || depositPence === null
      ? "Enter the quote and deposit in pounds, for example 1250 or 1250.50."
      : depositPence < 100
        ? "The deposit must be at least £1."
        : depositPence > totalPence
          ? "The deposit can't be more than the quote."
          : null

  const send = useMutation({
    mutationFn: () =>
      sdk.client.fetch(`/admin/catering/enquiries/${enquiry.id}/quote`, {
        method: "POST",
        body: { total_pence: totalPence, deposit_pence: depositPence, message },
      }),
    onSuccess: () => {
      toast.success(`Quote sent to ${enquiry.email}`)
      onSaved()
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not send the quote")
    },
  })

  const changeTotal = (value: string) => {
    setTotal(value)
    const pence = poundsToPence(value)
    if (!ownDeposit) {
      setDeposit(
        pence ? penceToPounds(suggestDeposit(pence, percent)) : ""
      )
    }
  }

  const confirmSend = async () => {
    const ok = await prompt({
      title: `Send a quote of ${formatPence(totalPence!)}?`,
      description: `It goes to ${enquiry.email}, with a link to pay the ${formatPence(depositPence!)} deposit.${enquiry.quoted_at ? " It replaces the quote you sent before." : ""}`,
      confirmText: "Send quote",
      cancelText: "Cancel",
      variant: "confirmation",
    })
    if (ok) {
      send.mutate()
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">{enquiry.quoted_at ? "Change the quote" : "Send a quote"}</Heading>
      </div>
      <div className="flex flex-col gap-y-4 px-6 py-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="quote_total" size="small" weight="plus">
              Quote (£)
            </Label>
            <Input
              id="quote_total"
              inputMode="decimal"
              value={total}
              onChange={(e) => changeTotal(e.target.value)}
            />
          </div>
          <div className="flex flex-col gap-y-2">
            <Label htmlFor="quote_deposit" size="small" weight="plus">
              Deposit to book (£)
            </Label>
            <Input
              id="quote_deposit"
              inputMode="decimal"
              value={deposit}
              onChange={(e) => {
                setOwnDeposit(true)
                setDeposit(e.target.value)
              }}
            />
            <Text size="xsmall" className="text-ui-fg-subtle">
              {dueNow
                ? `The event is within ${settings.balance_days} days, so the full amount is due to book.`
                : `Usually ${settings.deposit_percent}%. The rest is due ${settings.balance_days} days before the event.`}
            </Text>
          </div>
        </div>
        <div className="flex flex-col gap-y-2">
          <Label htmlFor="quote_message" size="small" weight="plus">
            What it includes (optional)
          </Label>
          <Textarea
            id="quote_message"
            rows={6}
            maxLength={4000}
            placeholder="Menu, number of servings, staff and equipment, travel..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <Text size="xsmall" className="text-ui-fg-subtle">
            The customer sees this in the email and on the quote page.
          </Text>
        </div>
        <div className="flex items-center justify-between gap-x-4">
          <Text size="xsmall" className="text-ui-fg-subtle">
            {total && problem}
          </Text>
          <Button
            size="small"
            className="shrink-0"
            disabled={!!problem}
            isLoading={send.isPending}
            onClick={confirmSend}
          >
            {enquiry.quoted_at ? "Send new quote" : "Send quote"}
          </Button>
        </div>
      </div>
    </Container>
  )
}

const CateringEnquiryPage = () => {
  const { id } = useParams()
  const queryClient = useQueryClient()
  const prompt = usePrompt()
  const queryKey = ["catering-enquiry", id]

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () =>
      sdk.client.fetch<{ enquiry: CateringEnquiry; settings: CateringSettings }>(
        `/admin/catering/enquiries/${id}`
      ),
  })

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey })
    queryClient.invalidateQueries({ queryKey: ["catering-enquiries"] })
  }

  const setStatus = useMutation({
    mutationFn: (action: "close" | "reopen") =>
      sdk.client.fetch(`/admin/catering/enquiries/${id}/status`, {
        method: "POST",
        body: { action },
      }),
    onSuccess: refresh,
    onError: (error: Error) => {
      toast.error(error.message || "Could not update the enquiry")
    },
  })

  if (isError || isLoading || !data) {
    return (
      <Container className="px-6 py-4">
        <Text size="small">
          {isError ? "Could not load this enquiry. Refresh to try again." : "Loading..."}
        </Text>
      </Container>
    )
  }

  const { enquiry, settings } = data
  const owedDeposit = enquiry.deposit_paid_pence ?? enquiry.deposit_pence ?? 0

  const close = async () => {
    const ok = await prompt({
      title: "Close this enquiry?",
      description: enquiry.deposit_paid_at
        ? "This doesn't refund the deposit. Refund it in Stripe first if you need to."
        : "The customer can no longer pay the deposit. They aren't told, and you can reopen it.",
      confirmText: "Close enquiry",
      cancelText: "Cancel",
    })
    if (ok) {
      setStatus.mutate("close")
    }
  }

  return (
    <div className="flex flex-col gap-y-3">
      <Link to="/catering" className="text-ui-fg-interactive txt-compact-small">
        All catering enquiries
      </Link>
      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-x-3">
            <Heading level="h1">
              #{enquiry.display_id} {enquiry.name}
            </Heading>
            <Badge size="2xsmall" color={STATUS[enquiry.status].color}>
              {STATUS[enquiry.status].text}
            </Badge>
          </div>
          {enquiry.status === "closed" ? (
            <Button
              size="small"
              variant="secondary"
              isLoading={setStatus.isPending}
              onClick={() => setStatus.mutate("reopen")}
            >
              Reopen
            </Button>
          ) : (
            <Button
              size="small"
              variant="secondary"
              isLoading={setStatus.isPending}
              onClick={close}
            >
              Close enquiry
            </Button>
          )}
        </div>
        <Row label="Event">
          {eventTypeLabel(enquiry.event_type)}, {enquiry.guests} guests
        </Row>
        <Row label="Date">{formatDay(enquiry.event_date)}</Row>
        <Row label="Location">{enquiry.location}</Row>
        <Row label="Email">
          <a href={`mailto:${enquiry.email}`} className="text-ui-fg-interactive">
            {enquiry.email}
          </a>
        </Row>
        <Row label="Phone">
          {enquiry.phone ? (
            <a href={`tel:${enquiry.phone}`} className="text-ui-fg-interactive">
              {enquiry.phone}
            </a>
          ) : (
            "Not given"
          )}
        </Row>
        <Row label="Message">{enquiry.message ?? "None"}</Row>
        <Row label="Received">{formatDay(enquiry.created_at)}</Row>
      </Container>

      {enquiry.quoted_at && (
        <Container className="divide-y p-0">
          <div className="px-6 py-4">
            <Heading level="h2">Quote</Heading>
          </div>
          <Row label="Total">{formatPence(enquiry.quote_pence ?? 0)}</Row>
          <Row label="Deposit">
            {enquiry.deposit_paid_at
              ? `${formatPence(enquiry.deposit_paid_pence ?? 0)} paid on ${formatDay(enquiry.deposit_paid_at)}`
              : `${formatPence(enquiry.deposit_pence ?? 0)}, not paid yet`}
          </Row>
          <Row label="Balance">
            {(enquiry.quote_pence ?? 0) > owedDeposit
              ? `${formatPence((enquiry.quote_pence ?? 0) - owedDeposit)} due ${enquiry.balance_due_on ? `by ${formatDay(enquiry.balance_due_on)}` : "straight away"}. Collect this yourself: it isn't tracked here.`
              : "Nothing more to pay"}
          </Row>
          <Row label="Refund terms">
            Refundable up to {enquiry.refund_days} days before the event
          </Row>
          {enquiry.stripe_payment_intent_id && (
            <Row label="Stripe payment">{enquiry.stripe_payment_intent_id}</Row>
          )}
          {enquiry.quote_url && (
            <Row label="Customer's link">
              <span className="flex items-start gap-x-2">
                <span className="break-all">{enquiry.quote_url}</span>
                <Copy content={enquiry.quote_url} />
              </span>
            </Row>
          )}
        </Container>
      )}

      {(enquiry.status === "new" || enquiry.status === "quoted") && (
        <QuoteForm
          key={enquiry.quoted_at ?? "first"}
          enquiry={enquiry}
          settings={settings}
          onSaved={refresh}
        />
      )}
    </div>
  )
}

export default CateringEnquiryPage
