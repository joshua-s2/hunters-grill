import { formatDispatchDate } from "@lib/util/dispatch"
import { formatDate } from "@lib/util/format-date"
import { getOrderStatus, getPaymentStatus } from "@lib/util/order-status"
import { HttpTypes } from "@medusajs/types"
import { Text } from "@modules/common/components/ui"

type OrderDetailsProps = {
  order: HttpTypes.StoreOrder
  showStatus?: boolean
  /** YYYY-MM-DD */
  dispatchDate?: string | null
}

const OrderDetails = ({
  order,
  showStatus,
  dispatchDate,
}: OrderDetailsProps) => {
  return (
    <div>
      <Text>
        We have sent the order confirmation details to{" "}
        <span
          className="text-ui-fg-medium-plus font-semibold"
          data-testid="order-email"
        >
          {order.email}
        </span>
        .
      </Text>
      <Text className="mt-2">
        Order date:{" "}
        <span data-testid="order-date">
          {formatDate(order.created_at)}
        </span>
      </Text>
      {dispatchDate && order.status !== "canceled" && (
        <Text className="mt-2">
          Leaves our kitchen on:{" "}
          <span className="font-semibold" data-testid="order-dispatch-date">
            {formatDispatchDate(dispatchDate)}
          </span>
        </Text>
      )}
      <Text className="mt-2 text-ui-fg-interactive">
        Order number: <span data-testid="order-id">{order.display_id}</span>
      </Text>

      <div className="flex items-center text-compact-small gap-x-4 mt-4">
        {showStatus && (
          <>
            <Text>
              Order status:{" "}
              <span className="text-ui-fg-subtle " data-testid="order-status">
                {getOrderStatus(order)}
              </span>
            </Text>
            <Text>
              Payment status:{" "}
              <span
                className="text-ui-fg-subtle "
                data-testid="order-payment-status"
              >
                {getPaymentStatus(order)}
              </span>
            </Text>
          </>
        )}
      </div>
    </div>
  )
}

export default OrderDetails
