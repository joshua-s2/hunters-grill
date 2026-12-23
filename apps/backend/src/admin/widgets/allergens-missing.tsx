import { defineWidgetConfig } from "@medusajs/admin-sdk"
import { ExclamationCircle } from "@medusajs/icons"
import { Container, Text } from "@medusajs/ui"
import { useQuery } from "@tanstack/react-query"
import { Link } from "react-router-dom"
import { sdk } from "../lib/sdk"

type Missing = {
  products: { id: string; title: string; status: string }[]
  count: number
}

/** On the product list: which products still have no allergen information. */
const AllergensMissingWidget = () => {
  const { data } = useQuery({
    queryKey: ["allergens-missing"],
    queryFn: () => sdk.client.fetch<Missing>("/admin/allergens/missing"),
  })

  if (!data?.count) {
    return null
  }

  return (
    <Container className="flex items-start gap-x-3 px-6 py-4">
      <ExclamationCircle className="text-ui-fg-error mt-0.5 shrink-0" />
      <div className="flex flex-col gap-y-1">
        <Text size="small" weight="plus">
          {data.count === 1
            ? "1 product has no allergen information"
            : `${data.count} products have no allergen information`}
        </Text>
        <Text size="small" className="text-ui-fg-subtle">
          Customers must see allergens before they buy. Open each product and add them under
          "Allergens and ingredients":{" "}
          {data.products.map((product, i) => (
            <span key={product.id}>
              {i > 0 && ", "}
              <Link to={`/products/${product.id}`} className="text-ui-fg-interactive">
                {product.title}
              </Link>
            </span>
          ))}
        </Text>
      </div>
    </Container>
  )
}

export const config = defineWidgetConfig({
  id: "allergens-missing",
  zone: "product.list",
})

export default AllergensMissingWidget
