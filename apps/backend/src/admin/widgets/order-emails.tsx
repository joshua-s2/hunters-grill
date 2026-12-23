import { defineWidgetConfig } from "@medusajs/admin-sdk"
import type { AdminOrder, DetailWidgetProps } from "@medusajs/framework/types"
import { Badge, Button, Container, Heading, Text, toast, usePrompt } from "@medusajs/ui"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { sdk } from "../lib/sdk"

type OrderEmail = {
  id: string
  to: string
  template: string | null
  label: string | null
  status: "pending" | "success" | "failure"
  resent: boolean
  created_at: string
}

const STATUS: Record<OrderEmail["status"], { text: string; color: "green" | "orange" | "red" }> = {
  success: { text: "Sent", color: "green" },
  pending: { text: "Sending", color: "orange" },
  failure: { text: "Failed", color: "red" },
}

const formatWhen = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/London",
  })

/** The emails the customer has been sent about this order, with a resend button. */
const OrderEmailsWidget = ({ data: order }: DetailWidgetProps<AdminOrder>) => {
  const queryClient = useQueryClient()
  const prompt = usePrompt()
  const queryKey = ["order-emails", order.id]

  const { data, isLoading, isError } = useQuery({
    queryKey,
    queryFn: () =>
      sdk.client.fetch<{ emails: OrderEmail[] }>(`/admin/orders/${order.id}/emails`),
  })

  const resend = useMutation({
    mutationFn: (email: OrderEmail) =>
      sdk.client.fetch<{ email: { to: string; status: string } }>(
        `/admin/orders/${order.id}/emails/${email.id}/resend`,
        { method: "POST" }
      ),
    onSuccess: ({ email }) => {
      if (email.status === "failure") {
        toast.error(`The email to ${email.to} could not be sent. Try again later.`)
      } else {
        toast.success(`Email sent again to ${email.to}`)
      }
    },
    onError: (error: Error) => {
      toast.error(error.message || "Could not send the email")
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey }),
  })

  const confirmResend = async (email: OrderEmail) => {
    const ok = await prompt({
      title: `Send "${email.label}" again?`,
      description: `It goes to ${order.email}, exactly as it was first sent.`,
      confirmText: "Send again",
      cancelText: "Cancel",
    })
    if (ok) {
      resend.mutate(email)
    }
  }

  const emails = data?.emails ?? []

  return (
    <Container className="divide-y p-0">
      <div className="px-6 py-4">
        <Heading level="h2">Customer emails</Heading>
      </div>
      {isLoading && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          Loading...
        </Text>
      )}
      {isError && (
        <Text size="small" className="px-6 py-4">
          Could not load the emails. Refresh to try again.
        </Text>
      )}
      {!isLoading && !isError && emails.length === 0 && (
        <Text size="small" className="text-ui-fg-subtle px-6 py-4">
          No emails have been sent for this order.
        </Text>
      )}
      {emails.map((email) => (
        <div key={email.id} className="flex items-center justify-between gap-x-3 px-6 py-3">
          <div className="min-w-0">
            <Text size="small" weight="plus" leading="compact">
              {email.label}
              {email.resent ? " (sent again)" : ""}
            </Text>
            <Text size="small" leading="compact" className="text-ui-fg-subtle truncate">
              {formatWhen(email.created_at)} · {email.to}
            </Text>
          </div>
          <div className="flex shrink-0 items-center gap-x-2">
            <Badge size="2xsmall" color={STATUS[email.status]?.color ?? "grey"}>
              {STATUS[email.status]?.text ?? email.status}
            </Badge>
            <Button
              size="small"
              variant="secondary"
              disabled={resend.isPending}
              onClick={() => confirmResend(email)}
            >
              Resend
            </Button>
          </div>
        </div>
      ))}
    </Container>
  )
}

export const config = defineWidgetConfig({
  id: "order-emails",
  zone: "order.details.side",
})

export default OrderEmailsWidget
