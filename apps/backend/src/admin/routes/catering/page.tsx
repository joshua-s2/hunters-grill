import { defineRouteConfig } from "@medusajs/admin-sdk"
import { Calendar } from "@medusajs/icons"
import {
  Badge,
  Button,
  Container,
  Heading,
  Input,
  Label,
  Select,
  Table,
  Text,
  toast,
} from "@medusajs/ui"
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  CateringListItem,
  CateringSettings,
  CateringStatus,
  eventTypeLabel,
  formatDay,
  formatPence,
  STATUS,
} from "../../lib/catering"
import { sdk } from "../../lib/sdk"

const PAGE_SIZE = 20

const Terms = ({ settings }: { settings: CateringSettings }) => {
  const queryClient = useQueryClient()
  const [percent, setPercent] = useState(String(settings.deposit_percent))
  const [days, setDays] = useState(String(settings.refund_days))
  const [balanceDays, setBalanceDays] = useState(String(settings.balance_days))

  const save = useMutation({
    mutationFn: () =>
      sdk.client.fetch("/admin/catering/settings", {
        method: "POST",
        body: {
          deposit_percent: Number(percent),
          refund_days: Number(days),
          balance_days: Number(balanceDays),
        },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["catering-settings"] })
      toast.success("Payment terms saved")
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not save the payment terms")
    },
  })

  return (
    <div className="flex flex-col gap-y-4 px-6 py-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-y-2">
          <Label htmlFor="deposit_percent" size="small" weight="plus">
            Usual deposit (% of the quote)
          </Label>
          <Input
            id="deposit_percent"
            type="number"
            min={1}
            max={100}
            value={percent}
            onChange={(e) => setPercent(e.target.value)}
          />
          <Text size="xsmall" className="text-ui-fg-subtle">
            Filled in for you on each quote. You can change it there.
          </Text>
        </div>
        <div className="flex flex-col gap-y-2">
          <Label htmlFor="balance_days" size="small" weight="plus">
            Balance due (days before the event)
          </Label>
          <Input
            id="balance_days"
            type="number"
            min={0}
            max={365}
            value={balanceDays}
            onChange={(e) => setBalanceDays(e.target.value)}
          />
          <Text size="xsmall" className="text-ui-fg-subtle">
            For events sooner than this, quotes ask for the full amount.
          </Text>
        </div>
        <div className="flex flex-col gap-y-2">
          <Label htmlFor="refund_days" size="small" weight="plus">
            Deposit refundable until (days before the event)
          </Label>
          <Input
            id="refund_days"
            type="number"
            min={0}
            max={365}
            value={days}
            onChange={(e) => setDays(e.target.value)}
          />
          <Text size="xsmall" className="text-ui-fg-subtle">
            Shown to the customer. Quotes already sent keep their terms.
          </Text>
        </div>
      </div>
      <div className="flex justify-end">
        <Button
          size="small"
          variant="secondary"
          isLoading={save.isPending}
          onClick={() => save.mutate()}
        >
          Save terms
        </Button>
      </div>
    </div>
  )
}

const CateringPage = () => {
  const navigate = useNavigate()
  const [status, setStatus] = useState<CateringStatus | "all">("all")
  const [page, setPage] = useState(0)

  const { data, isLoading, isError } = useQuery({
    queryKey: ["catering-enquiries", status, page],
    queryFn: () =>
      sdk.client.fetch<{ enquiries: CateringListItem[]; count: number }>(
        "/admin/catering/enquiries",
        {
          query: {
            limit: PAGE_SIZE,
            offset: page * PAGE_SIZE,
            ...(status === "all" ? {} : { status }),
          },
        }
      ),
    placeholderData: keepPreviousData,
  })
  const { data: terms } = useQuery({
    queryKey: ["catering-settings"],
    queryFn: () =>
      sdk.client.fetch<{ settings: CateringSettings }>("/admin/catering/settings"),
  })

  const enquiries = data?.enquiries ?? []
  const count = data?.count ?? 0
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE))

  return (
    <div className="flex flex-col gap-y-3">
      <Container className="divide-y p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div>
            <Heading level="h1">Catering</Heading>
            <Text size="small" className="text-ui-fg-subtle">
              Event enquiries from the shop. Open one to send a quote.
            </Text>
          </div>
          <div className="w-52">
            <Select
              size="small"
              value={status}
              onValueChange={(value) => {
                setStatus(value as CateringStatus | "all")
                setPage(0)
              }}
            >
              <Select.Trigger aria-label="Show">
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="all">All enquiries</Select.Item>
                {Object.entries(STATUS).map(([value, { text }]) => (
                  <Select.Item key={value} value={value}>
                    {text}
                  </Select.Item>
                ))}
              </Select.Content>
            </Select>
          </div>
        </div>
        {isError ? (
          <Text size="small" className="px-6 py-4">
            Could not load the enquiries. Refresh to try again.
          </Text>
        ) : isLoading ? (
          <Text size="small" className="text-ui-fg-subtle px-6 py-4">
            Loading...
          </Text>
        ) : enquiries.length === 0 ? (
          <Text size="small" className="text-ui-fg-subtle px-6 py-4">
            {status === "all" ? "No enquiries yet." : "No enquiries here."}
          </Text>
        ) : (
          <>
            <Table>
              <Table.Header>
                <Table.Row>
                  <Table.HeaderCell>Enquiry</Table.HeaderCell>
                  <Table.HeaderCell>Event</Table.HeaderCell>
                  <Table.HeaderCell>Date</Table.HeaderCell>
                  <Table.HeaderCell>Guests</Table.HeaderCell>
                  <Table.HeaderCell>Quote</Table.HeaderCell>
                  <Table.HeaderCell>Status</Table.HeaderCell>
                </Table.Row>
              </Table.Header>
              <Table.Body>
                {enquiries.map((enquiry) => (
                  <Table.Row
                    key={enquiry.id}
                    className="cursor-pointer"
                    onClick={() => navigate(`/catering/${enquiry.id}`)}
                  >
                    <Table.Cell>
                      <button
                        type="button"
                        className="text-ui-fg-interactive"
                        onClick={(event) => {
                          event.stopPropagation()
                          navigate(`/catering/${enquiry.id}`)
                        }}
                      >
                        #{enquiry.display_id} {enquiry.name}
                      </button>
                    </Table.Cell>
                    <Table.Cell>{eventTypeLabel(enquiry.event_type)}</Table.Cell>
                    <Table.Cell>{formatDay(enquiry.event_date)}</Table.Cell>
                    <Table.Cell>{enquiry.guests}</Table.Cell>
                    <Table.Cell>
                      {enquiry.quote_pence ? formatPence(enquiry.quote_pence) : "-"}
                    </Table.Cell>
                    <Table.Cell>
                      <Badge size="2xsmall" color={STATUS[enquiry.status].color}>
                        {STATUS[enquiry.status].text}
                      </Badge>
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table>
            <Table.Pagination
              count={count}
              pageSize={PAGE_SIZE}
              pageIndex={page}
              pageCount={pageCount}
              canPreviousPage={page > 0}
              canNextPage={page + 1 < pageCount}
              previousPage={() => setPage(page - 1)}
              nextPage={() => setPage(page + 1)}
            />
          </>
        )}
      </Container>

      <Container className="divide-y p-0">
        <div className="px-6 py-4">
          <Heading level="h2">Payment terms</Heading>
        </div>
        {terms && <Terms settings={terms.settings} />}
      </Container>
    </div>
  )
}

export const config = defineRouteConfig({
  label: "Catering",
  icon: Calendar,
})

export default CateringPage
