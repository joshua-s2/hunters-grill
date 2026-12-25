import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminCustomer, DetailWidgetProps } from "@medusajs/framework/types"
import { Container, Heading, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { formatPence } from "../lib/catering"
import { sdk } from "../lib/sdk"

type YearSpend = { year: number; spent_pence: number; order_count: number }

/** What the customer spent each year, for a future reward. */
const CustomerSpendWidget = ({ data: customer }: DetailWidgetProps<AdminCustomer>) => {
  const { data, isLoading, isError } = useQuery({
    queryKey: ["customer-spend", customer.id],
    queryFn: () =>
      sdk.client.fetch<{ years: YearSpend[] }>(`/admin/customers/${customer.id}/spend`),
    enabled: customer.has_account,
  })

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Yearly spend</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Paid less refunds, including delivery
        </Text>
      </div>
      {!customer.has_account || isLoading || isError || !data?.years.length ? (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          {!customer.has_account
            ? "Guest orders don't count towards yearly spend."
            : isError
              ? "Could not load the yearly spend. Refresh to try again."
              : isLoading
                ? "Loading..."
                : "Nothing spent yet."}
        </Text>
      ) : (
        data.years.map(({ year, spent_pence, order_count }) => (
          <div key={year} className="flex items-center justify-between px-6 py-3">
            <Text size="small" weight="plus">
              {year}
            </Text>
            <Text size="small">
              {formatPence(spent_pence)} ({order_count} {order_count === 1 ? "order" : "orders"})
            </Text>
          </div>
        ))
      )}
    </Container>
  )
}

export const config = defineWidgetConfig({
  id: "customer-spend",
  zone: "customer.details.side.before",
})

export default CustomerSpendWidget
