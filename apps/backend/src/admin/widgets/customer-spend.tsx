import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminCustomer, DetailWidgetProps } from "@medusajs/framework/types"
import { Container, Heading, Switch, Text, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { formatPence } from "../lib/catering"
import { sdk } from "../lib/sdk"

type YearSpend = { year: number; spent_pence: number; order_count: number }

/** What the customer spent each year, for a future reward. */
const CustomerSpendWidget = ({ data: customer }: DetailWidgetProps<AdminCustomer>) => {
  const queryClient = useQueryClient()
  const prompt = usePrompt()
  const { data, isLoading, isError } = useQuery({
    queryKey: ["customer-spend", customer.id],
    queryFn: () =>
      sdk.client.fetch<{ years: YearSpend[]; tracked: boolean }>(`/admin/customers/${customer.id}/spend`),
    enabled: customer.has_account,
  })

  const save = useMutation({
    mutationFn: (tracked: boolean) =>
      sdk.client.fetch(`/admin/customers/${customer.id}/spend`, {
        method: "POST",
        body: { tracked },
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customer-spend"] }),
    onError: (error: Error) => {
      toast.error(error.message || "Could not change this setting")
    },
  })

  const change = async (tracked: boolean) => {
    const ok =
      tracked ||
      (await prompt({
        title: "Stop adding up this customer's spending?",
        description:
          "Do this when a customer asks. Their yearly totals are deleted and they won't count towards a reward. Their orders aren't affected.",
        confirmText: "Stop",
        cancelText: "Cancel",
      }))
    if (ok) {
      save.mutate(tracked)
    }
  }

  return (
    <Container className="divide-y p-0">
      <div className="flex items-center justify-between gap-x-3 px-6 py-4">
        <div>
          <Heading level="h2">Yearly spend</Heading>
          <Text size="small" className="text-ui-fg-subtle">
            Paid less refunds, including delivery
          </Text>
        </div>
        {customer.has_account && data && (
          <Switch
            aria-label="Add up this customer's spending"
            checked={data.tracked}
            disabled={save.isPending}
            onCheckedChange={change}
          />
        )}
      </div>
      {!customer.has_account || isLoading || isError || !data?.years.length ? (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          {!customer.has_account
            ? "Guest orders don't count towards yearly spend."
            : isError
              ? "Could not load the yearly spend. Refresh to try again."
              : isLoading
                ? "Loading..."
                : data && !data.tracked
                  ? "Switched off at the customer's request."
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
