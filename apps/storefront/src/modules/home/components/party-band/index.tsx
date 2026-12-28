import { getProductPrice } from "@lib/util/get-product-price"
import { getPackSizes } from "@lib/util/pack-size"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const PARTY_CATEGORY = "party-platters"

const PartyBand = ({ platters }: { platters: HttpTypes.StoreProduct[] }) => {
  if (!platters.length) {
    return null
  }

  return (
    <section className="border-y border-ui-border-base bg-brand-soot bg-[radial-gradient(700px_360px_at_90%_50%,rgba(238,122,28,0.16),transparent_70%)] py-20">
      <div className="content-container grid items-center gap-11 small:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="eyebrow">Feasts for the freezer</p>
          <h2 className="font-display text-[clamp(30px,3.8vw,48px)] leading-[1.04] text-brand-gold">
            Planning a party?
            <br />
            Stock the freezer.
          </h2>
          <p className="mb-7 mt-5 max-w-[520px] text-[17px] text-ui-fg-subtle">
            Our grill party platters are made to feed the whole crowd. Order
            ahead and keep them in the freezer until you need them.
          </p>
          <LocalizedClientLink
            href={`/categories/${PARTY_CATEGORY}`}
            className="btn-gold"
          >
            Order party platters
          </LocalizedClientLink>
        </div>
        <ul className="grid gap-3.5">
          {platters.map((product) => (
            <li key={product.id}>
              <LocalizedClientLink
                href={`/products/${product.handle}`}
                className="flex items-center justify-between gap-4 rounded-2xl border border-ui-border-base bg-white px-5 py-4 shadow-[0_10px_30px_-18px_rgba(61,26,14,0.35)] transition-colors hover:border-brand-gold"
              >
                <span>
                  <span className="block font-display text-[26px] leading-tight text-brand-light">
                    {getPackSizes(product)}
                  </span>
                  {product.title}
                </span>
                <span className="text-2xl font-bold text-brand-gold">
                  {getProductPrice({ product }).cheapestPrice?.calculated_price}
                </span>
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export default PartyBand
