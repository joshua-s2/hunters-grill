import { whatsappLink } from "@lib/brand"
import { getShopRules } from "@lib/data/shop-rules"
import { getAllergenInfo } from "@lib/util/allergens"
import { formatWeekdays } from "@lib/util/dispatch"
import { convertToLocale } from "@lib/util/money"
import { getRegionPolicies } from "@lib/util/store-policies"
import { HttpTypes } from "@medusajs/types"

const Section = ({
  title,
  isOpen,
  children,
}: {
  title: string
  isOpen?: boolean
  children: React.ReactNode
}) => (
  <details
    open={isOpen}
    className="group border-t border-ui-border-base last:border-b"
  >
    <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-semibold [&::-webkit-details-marker]:hidden">
      {title}
      <span
        aria-hidden="true"
        className="text-xl leading-none text-brand-gold transition-transform group-open:rotate-45"
      >
        +
      </span>
    </summary>
    <div className="space-y-2 pb-5 text-sm leading-6 text-ui-fg-subtle">
      {children}
    </div>
  </details>
)

export default async function ProductDetails({
  product,
  region,
}: {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
}) {
  const rules = await getShopRules()
  const policies = getRegionPolicies(region)
  const allergens = getAllergenInfo(product)

  const money = (amount: number) =>
    convertToLocale({ amount, currency_code: region.currency_code })

  return (
    <div>
      {/* Customers must be able to see allergens before they buy, so this
          section starts open and never implies a product is allergen-free. */}
      <Section title="Allergens" isOpen>
        {allergens ? (
          <>
            {allergens.contains.length ? (
              <p data-testid="allergens-contains">
                Contains:{" "}
                <strong className="text-ui-fg-base">
                  {allergens.contains.join(", ")}
                </strong>
              </p>
            ) : (
              <p data-testid="allergens-contains">
                Contains none of the 14 major allergens.
              </p>
            )}
            {allergens.mayContain.length > 0 && (
              <p data-testid="allergens-may-contain">
                May contain: {allergens.mayContain.join(", ")}. It&apos;s made in
                a kitchen that also handles these.
              </p>
            )}
            {allergens.ingredients && (
              <p data-testid="ingredients" className="whitespace-pre-line">
                <span className="font-semibold text-ui-fg-base">Ingredients: </span>
                {allergens.ingredients}
              </p>
            )}
            <p>Always check the label on the pack too.</p>
          </>
        ) : (
          <p data-testid="allergens-missing">
            We haven&apos;t published allergen information for this product yet.
            If you have an allergy or intolerance, please{" "}
            <a
              href={whatsappLink(
                `Hi, what allergens are in: ${product.title}?`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="text-brand-gold underline"
            >
              ask us before you order
            </a>
            .
          </p>
        )}
      </Section>
      <Section title="Delivery">
        {rules && (
          <p>
            We send frozen orders {formatWeekdays(rules.dispatch_weekdays)} with
            DPD, to {rules.delivery_area.replace(/^Mainland/, "mainland")}.
          </p>
        )}
        {policies && (
          <p>Delivery is a flat {money(policies.shippingRate)} per order.</p>
        )}
        {rules && (
          <p>
            The minimum order is {money(rules.min_order_amount)}, before any
            discounts and delivery.
          </p>
        )}
      </Section>
    </div>
  )
}
