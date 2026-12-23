import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Container, Heading, Text } from "@medusajs/ui"

/**
 * The customer's note to the kitchen, left in the basket. Shown only when there
 * is one. (Mirrors getOrderNote in src/lib/order-note.ts, which the admin can't
 * import because it pulls in server code.)
 */
const OrderNoteWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const note = order.metadata?.order_note
  if (typeof note !== "string" || !note.trim()) {
    return null
  }

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Note from the customer</Heading>
      </div>
      <div className="px-6 py-4">
        <Text size="small" className="whitespace-pre-line break-words">
          {note.trim()}
        </Text>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  zone: "order.details",
  id: "order-note",
})

export default OrderNoteWidget
