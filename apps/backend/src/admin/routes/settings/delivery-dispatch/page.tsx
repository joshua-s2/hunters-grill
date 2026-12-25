import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Trash, TruckFast } from "@medusajs/icons"
import {
  Badge,
  Button,
  Checkbox,
  Container,
  Heading,
  IconButton,
  Input,
  Label,
  Select,
  Table,
  Text,
  Textarea,
  toast,
} from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ReactNode, useEffect, useState } from "react"
import {
  countDays,
  DateRange,
  expandRange,
  groupDates,
  MAX_RANGE_DAYS,
} from "../../../lib/date-ranges"
import { sdk } from "../../../lib/sdk"

// Mirrors ShopRules in src/lib/checkout-rules.ts (not imported: that file
// uses server-only helpers).
type ShopRules = {
  min_order_amount: number
  excluded_postcodes: string[]
  dispatch_weekdays: string[]
  cutoff_hour: number
  lead_days: number
  /** Null means no limit. */
  daily_order_cap: number | null
  closed_dates: string[]
  booking_horizon_days: number
}

type ShopRulesResponse = {
  shop_rules: ShopRules
  next_dispatch_date: string | null
  upcoming_dispatch_days: { date: string; booked: number }[]
}

type FormState = {
  min_order_amount: string
  daily_order_cap: string
  cutoff_hour: string
  lead_days: string
  booking_horizon_days: string
  dispatch_weekdays: string[]
  closed_dates: string[]
  excluded_postcodes: string
}

const WEEKDAYS = [
  { value: "mon", label: "Monday" },
  { value: "tue", label: "Tuesday" },
  { value: "wed", label: "Wednesday" },
  { value: "thu", label: "Thursday" },
  { value: "fri", label: "Friday" },
  { value: "sat", label: "Saturday" },
  { value: "sun", label: "Sunday" },
]

const HOURS = Array.from({ length: 24 }, (_, h) => String(h))

const QUERY_KEY = ["shop-rules"]

const formatDay = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/London",
  })

const formatDayWithYear = (date: string) =>
  new Date(`${date}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/London",
  })

const formatRange = ({ from, to, days }: DateRange) =>
  days === 1
    ? formatDayWithYear(from)
    : `${formatDayWithYear(from)} to ${formatDayWithYear(to)} (${days} days)`

const toForm = (rules: ShopRules): FormState => ({
  min_order_amount: String(rules.min_order_amount),
  daily_order_cap: rules.daily_order_cap === null ? "" : String(rules.daily_order_cap),
  cutoff_hour: String(rules.cutoff_hour),
  lead_days: String(rules.lead_days),
  booking_horizon_days: String(rules.booking_horizon_days),
  dispatch_weekdays: rules.dispatch_weekdays,
  closed_dates: [...rules.closed_dates].sort(),
  excluded_postcodes: rules.excluded_postcodes.join("\n"),
})

const toRules = (form: FormState): ShopRules => ({
  min_order_amount: Number(form.min_order_amount),
  daily_order_cap: form.daily_order_cap.trim() ? Number(form.daily_order_cap) : null,
  cutoff_hour: Number(form.cutoff_hour),
  lead_days: Number(form.lead_days),
  booking_horizon_days: Number(form.booking_horizon_days),
  dispatch_weekdays: WEEKDAYS.map((d) => d.value).filter((d) =>
    form.dispatch_weekdays.includes(d)
  ),
  closed_dates: form.closed_dates,
  excluded_postcodes: form.excluded_postcodes
    .split(/[\n,]/)
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean),
})

const Section = ({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-y-4 px-6 py-4">
    <div>
      <Heading level="h2">{title}</Heading>
      <Text size="small" className="text-ui-fg-subtle">
        {description}
      </Text>
    </div>
    {children}
  </div>
)

const Field = ({
  id,
  label,
  hint,
  children,
}: {
  id: string
  label: string
  hint?: string
  children: ReactNode
}) => (
  <div className="flex flex-col gap-y-2">
    <Label htmlFor={id} size="small" weight="plus">
      {label}
    </Label>
    {children}
    {hint && (
      <Text size="xsmall" className="text-ui-fg-subtle">
        {hint}
      </Text>
    )}
  </div>
)

const DeliveryDispatchPage = () => {
  const queryClient = useQueryClient()
  const [form, setForm] = useState<FormState | null>(null)
  const [closedFrom, setClosedFrom] = useState("")
  const [closedTo, setClosedTo] = useState("")

  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => sdk.client.fetch<ShopRulesResponse>("/admin/shop-rules"),
  })

  useEffect(() => {
    if (data && !form) {
      setForm(toForm(data.shop_rules))
    }
  }, [data, form])

  const save = useMutation({
    mutationFn: (rules: ShopRules) =>
      sdk.client.fetch<{ shop_rules: ShopRules }>("/admin/shop-rules", {
        method: "POST",
        body: rules,
      }),
    onSuccess: ({ shop_rules }) => {
      setForm(toForm(shop_rules))
      queryClient.invalidateQueries({ queryKey: QUERY_KEY })
      toast.success("Delivery and dispatch settings saved")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not save the settings")
    },
  })

  if (isError) {
    return (
      <Container className="px-6 py-4">
        <Text>Could not load the delivery and dispatch settings. Refresh to try again.</Text>
      </Container>
    )
  }

  if (isLoading || !form || !data) {
    return (
      <Container className="px-6 py-4">
        <Text className="text-ui-fg-subtle">Loading...</Text>
      </Container>
    )
  }

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm({ ...form, [key]: value })

  const toggleWeekday = (day: string, on: boolean) =>
    update(
      "dispatch_weekdays",
      on
        ? [...form.dispatch_weekdays, day]
        : form.dispatch_weekdays.filter((d) => d !== day)
    )

  // "To" is optional: leaving it empty closes a single day.
  const closedRangeDays = closedFrom ? countDays(closedFrom, closedTo || closedFrom) : 0
  const closedRangeError =
    closedFrom && closedRangeDays < 1
      ? "The last day is before the first day."
      : closedRangeDays > MAX_RANGE_DAYS
        ? "That is more than a year. Check the dates."
        : null

  const addClosedDates = () => {
    if (!closedFrom || closedRangeError) {
      return
    }
    const added = expandRange(closedFrom, closedTo || closedFrom)
    update("closed_dates", [...new Set([...form.closed_dates, ...added])].sort())
    setClosedFrom("")
    setClosedTo("")
  }

  const removeClosedRange = ({ from, to }: DateRange) =>
    update(
      "closed_dates",
      form.closed_dates.filter((date) => date < from || date > to)
    )

  const cap = data.shop_rules.daily_order_cap
  const postcodeCount = toRules(form).excluded_postcodes.length

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="divide-y p-0">
        <div className="flex items-center justify-between px-6 py-4">
          <div>
            <Heading level="h1">Delivery and dispatch</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Rules checked at checkout. Changes apply to new orders straight away.
            </Text>
          </div>
          <Button
            size="small"
            isLoading={save.isPending}
            onClick={() => save.mutate(toRules(form))}
          >
            Save
          </Button>
        </div>

        <Section
          title="Upcoming dispatch days"
          description={
            data.next_dispatch_date
              ? `An order placed now would be dispatched on ${formatDay(data.next_dispatch_date)}.`
              : "There is no free dispatch day in the booking window. New orders are refused."
          }
        >
          <Table>
            <Table.Header>
              <Table.Row>
                <Table.HeaderCell>Dispatch day</Table.HeaderCell>
                <Table.HeaderCell>Orders booked</Table.HeaderCell>
                <Table.HeaderCell />
              </Table.Row>
            </Table.Header>
            <Table.Body>
              {data.upcoming_dispatch_days.map((day) => (
                <Table.Row key={day.date}>
                  <Table.Cell>{formatDay(day.date)}</Table.Cell>
                  <Table.Cell>
                    {cap === null ? day.booked : `${day.booked} of ${cap}`}
                  </Table.Cell>
                  <Table.Cell>
                    {cap === null ? null : day.booked >= cap ? (
                      <Badge color="red" size="2xsmall">Full</Badge>
                    ) : day.booked >= cap * 0.8 ? (
                      <Badge color="orange" size="2xsmall">Nearly full</Badge>
                    ) : null}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table>
        </Section>

        <Section
          title="Orders"
          description="Minimum basket and how many orders can go out on one day."
        >
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              id="min_order_amount"
              label="Minimum order (£)"
              hint="Food before any discounts, not counting delivery."
            >
              <Input
                id="min_order_amount"
                type="number"
                min={0}
                step="0.01"
                value={form.min_order_amount}
                onChange={(e) => update("min_order_amount", e.target.value)}
              />
            </Field>
            <Field
              id="daily_order_cap"
              label="Most orders per dispatch day (optional)"
              hint="Leave empty for no limit. With a limit, orders move to the next dispatch day once a day is full."
            >
              <Input
                id="daily_order_cap"
                type="number"
                min={1}
                placeholder="No limit"
                value={form.daily_order_cap}
                onChange={(e) => update("daily_order_cap", e.target.value)}
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Dispatch days"
          description="Days DPD collects, and how much notice the kitchen needs."
        >
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            {WEEKDAYS.map((day) => (
              <div key={day.value} className="flex items-center gap-x-2">
                <Checkbox
                  id={`weekday-${day.value}`}
                  checked={form.dispatch_weekdays.includes(day.value)}
                  onCheckedChange={(checked) => toggleWeekday(day.value, checked === true)}
                />
                <Label htmlFor={`weekday-${day.value}`} size="small">
                  {day.label}
                </Label>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Field
              id="cutoff_hour"
              label="Daily cut-off (UK time)"
              hint="Orders after this count as placed the next day."
            >
              <Select
                value={form.cutoff_hour}
                onValueChange={(value) => update("cutoff_hour", value)}
              >
                <Select.Trigger id="cutoff_hour">
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  {HOURS.map((h) => (
                    <Select.Item key={h} value={h}>
                      {h.padStart(2, "0")}:00
                    </Select.Item>
                  ))}
                </Select.Content>
              </Select>
            </Field>
            <Field
              id="lead_days"
              label="Days to prepare an order"
              hint="0 means an order before the cut-off goes out the same day. 1 means the next day."
            >
              <Input
                id="lead_days"
                type="number"
                min={0}
                max={14}
                value={form.lead_days}
                onChange={(e) => update("lead_days", e.target.value)}
              />
            </Field>
            <Field
              id="booking_horizon_days"
              label="Booking window (days)"
              hint="How far ahead to look for a free dispatch day."
            >
              <Input
                id="booking_horizon_days"
                type="number"
                min={1}
                max={90}
                value={form.booking_horizon_days}
                onChange={(e) => update("booking_horizon_days", e.target.value)}
              />
            </Field>
          </div>
        </Section>

        <Section
          title="Closed dates"
          description="No dispatch on these dates, for holidays or closures. Orders move to the next open day."
        >
          <div className="flex flex-wrap items-end gap-2">
            <Field id="closed_from" label="First day closed">
              <Input
                id="closed_from"
                type="date"
                value={closedFrom}
                onChange={(e) => setClosedFrom(e.target.value)}
              />
            </Field>
            <Field id="closed_to" label="Last day closed (optional)">
              <Input
                id="closed_to"
                type="date"
                min={closedFrom || undefined}
                value={closedTo}
                onChange={(e) => setClosedTo(e.target.value)}
              />
            </Field>
            <Button
              size="small"
              variant="secondary"
              disabled={!closedFrom || !!closedRangeError}
              onClick={addClosedDates}
            >
              Add
            </Button>
          </div>
          {closedRangeError ? (
            <Text size="xsmall" className="text-ui-fg-error">
              {closedRangeError}
            </Text>
          ) : (
            <Text size="xsmall" className="text-ui-fg-subtle">
              For a single day, leave the last day empty.
            </Text>
          )}
          {form.closed_dates.length === 0 ? (
            <Text size="small" className="text-ui-fg-subtle">
              No closed dates.
            </Text>
          ) : (
            <div className="flex flex-col gap-y-1">
              {groupDates(form.closed_dates).map((range) => (
                <div key={range.from} className="flex items-center justify-between">
                  <Text size="small">{formatRange(range)}</Text>
                  <IconButton
                    size="small"
                    variant="transparent"
                    aria-label={`Remove ${formatRange(range)}`}
                    onClick={() => removeClosedRange(range)}
                  >
                    <Trash />
                  </IconButton>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Postcodes we don't deliver to"
          description="One per line: a whole area (BT), a single district (PA20) or a range in one area (IV41-IV49)."
        >
          <Field
            id="excluded_postcodes"
            label={`Excluded postcodes (${postcodeCount})`}
            hint="Customers with these postcodes are stopped when they enter their address."
          >
            <Textarea
              id="excluded_postcodes"
              rows={10}
              value={form.excluded_postcodes}
              onChange={(e) => update("excluded_postcodes", e.target.value)}
            />
          </Field>
        </Section>
      </Container>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Delivery and dispatch",
  icon: TruckFast,
})

export default DeliveryDispatchPage
