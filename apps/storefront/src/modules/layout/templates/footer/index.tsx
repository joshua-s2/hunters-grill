import { BRAND, COMPANY_DETAILS, whatsappLink } from "@lib/brand"
import { listShopCategories } from "@lib/data/catalogue"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Logo from "@modules/layout/components/logo"
import SocialLinks from "@modules/layout/components/social-links"

const linkClass = "transition-colors hover:text-brand-gold"

const INFO_LINKS = [
  { label: "Delivery", href: "/shipping" },
  { label: "Returns and refunds", href: "/returns" },
  { label: "Allergens", href: "/allergens" },
  { label: "Terms of service", href: "/terms" },
  { label: "Privacy policy", href: "/privacy" },
  { label: "Contact", href: "/contact" },
]

const Column = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div>
    <h2 className="eyebrow !mb-3">{title}</h2>
    <ul className="flex flex-col gap-y-2 text-sm">{children}</ul>
  </div>
)

export default async function Footer() {
  const categories = await listShopCategories()

  return (
    <>
      <div className="section-rule" aria-hidden="true" />
      <footer className="border-t border-ui-border-base text-ui-fg-subtle">
        <div className="content-container py-10">
          <div className="grid gap-10 xsmall:grid-cols-2 small:grid-cols-[1.6fr_1fr_1fr_1.3fr]">
            <div className="flex flex-col gap-y-4">
              <Logo className="h-24 -ml-2" />
              <p className="text-sm">
                Grilled to perfection, made with passion.
                <br />
                Authentic flavour. Unforgettable experiences.
              </p>
              <SocialLinks />
            </div>

            <Column title="Shop">
              {categories.map((category) => (
                <li key={category.id}>
                  <LocalizedClientLink
                    href={`/categories/${category.handle}`}
                    className={linkClass}
                    data-testid="category-link"
                  >
                    {category.name}
                  </LocalizedClientLink>
                </li>
              ))}
              <li>
                <LocalizedClientLink href="/catering" className={linkClass}>
                  Event catering
                </LocalizedClientLink>
              </li>
            </Column>

            <Column title="Information">
              {INFO_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <LocalizedClientLink href={href} className={linkClass}>
                    {label}
                  </LocalizedClientLink>
                </li>
              ))}
            </Column>

            <Column title="Get in touch">
              <li>
                <a href={whatsappLink()} className={linkClass}>
                  WhatsApp {BRAND.whatsappDisplay}
                </a>
              </li>
              <li>
                <a href={`mailto:${BRAND.email}`} className={linkClass}>
                  {BRAND.email}
                </a>
              </li>
              <li>
                <a href={BRAND.instagram} className={linkClass}>
                  {BRAND.instagramHandle}
                </a>
              </li>
            </Column>
          </div>
          <p className="mt-10 text-xs">
            © {new Date().getFullYear()} {BRAND.name}. All rights reserved.
          </p>
          <p className="mt-2 break-words text-xs">{COMPANY_DETAILS}</p>
        </div>
      </footer>
    </>
  )
}
