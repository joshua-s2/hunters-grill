import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Button, Container, Heading, Text, toast } from "@medusajs/ui"
import { useMutation } from "@tanstack/react-query"
import { printHtml } from "../lib/print-html"
import { sdk } from "../lib/sdk"

/** Prints the slip that goes in the box with the order. */
const PackingSlipWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const print = useMutation({
    mutationFn: () =>
      sdk.client.fetch<{ html: string }>(`/admin/orders/${order.id}/packing-slip`),
    onSuccess: ({ html }) => printHtml(html),
    onError: (error: Error) => {
      toast.error(error.message || "Could not load the packing slip")
    },
  })

  return (
    <Container className="flex items-center justify-between gap-x-3 px-6 py-4">
      <div>
        <Heading level="h2">Packing slip</Heading>
        <Text size="small" className="text-ui-fg-subtle">
          Items, allergens and delivery address
        </Text>
      </div>
      <Button
        size="small"
        variant="secondary"
        className="shrink-0"
        isLoading={print.isPending}
        onClick={() => print.mutate()}
      >
        Print
      </Button>
    </Container>
  )
}

export const config = defineWidgetConfig({
  id: "packing-slip",
  zone: "order.details.side",
})

export default PackingSlipWidget
