import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"

/** Links rather than in-page filters, so each category has its own address. */
const CategoryTabs = ({
  categories,
  activeHandle,
}: {
  categories: HttpTypes.StoreProductCategory[]
  /** Omit when every product is shown. */
  activeHandle?: string
}) => {
  const tabs = [
    { label: "All products", href: "/store", isActive: !activeHandle },
    ...categories.map((category) => ({
      label: category.name,
      href: `/categories/${category.handle}`,
      isActive: category.handle === activeHandle,
    })),
  ]

  return (
    <nav aria-label="Product categories" className="mb-6">
      <ul className="flex flex-wrap gap-2">
        {tabs.map(({ label, href, isActive }) => (
          <li key={href}>
            <LocalizedClientLink
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={clx(
                "block rounded-full border px-[18px] py-2 text-sm font-semibold transition-colors",
                isActive
                  ? "border-brand-gold bg-brand-gold text-brand-on-gold"
                  : "border-ui-border-base hover:border-brand-gold hover:text-brand-gold"
              )}
            >
              {label}
            </LocalizedClientLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export default CategoryTabs
