import { VariantPrice } from "types/global"

const PreviewPrice = ({
  price,
  isFrom,
}: {
  price: VariantPrice
  isFrom?: boolean
}) => (
  <p className="flex items-baseline gap-x-2">
    <span className="text-xl font-bold text-brand-gold" data-testid="price">
      {isFrom && <span className="text-sm font-semibold">From </span>}
      {price.calculated_price}
    </span>
    {price.price_type === "sale" && (
      <s className="text-sm text-ui-fg-muted" data-testid="original-price">
        <span className="sr-only">Was </span>
        {price.original_price}
      </s>
    )}
  </p>
)

export default PreviewPrice
