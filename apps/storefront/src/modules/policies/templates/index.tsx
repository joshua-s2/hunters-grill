import { BRAND, whatsappLink } from "@lib/brand"
import { POLICIES } from "@lib/policies"
import { convertToLocale } from "@lib/util/money"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export const formatShippingRate = (rate: number, currencyCode: string) =>
  rate === 0 ? "Free" : convertToLocale({ amount: rate, currency_code: currencyCode })

export const PolicyPage = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div className="content-container py-12 max-w-3xl" data-testid="policy-page">
    <h1 className="section-title mb-8">{title}</h1>
    <div className="flex flex-col gap-6 text-base-regular text-ui-fg-base">
      {children}
    </div>
  </div>
)

/** The notice at the top of a policy, and the date it was last changed. */
export const PolicyStatus = () => (
  <div className="text-sm text-ui-fg-subtle">
    {!POLICIES.approved && (
      <p className="mb-2 rounded-xl border border-ui-border-strong p-4" data-testid="policy-draft">
        Draft: this wording hasn&apos;t been approved yet and may change before
        the shop opens.
      </p>
    )}
    <p>Last updated {POLICIES.updated}</p>
  </div>
)

export const PolicySection = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <section className="flex flex-col gap-3">
    <h2 className="font-display text-xl text-brand-gold">{title}</h2>
    {children}
  </section>
)

export const PolicyList = ({ children }: { children: React.ReactNode }) => (
  <ul className="flex list-disc flex-col gap-2 pl-5">{children}</ul>
)

export const PolicyLink = ({
  href,
  children,
}: {
  href: string
  children: React.ReactNode
}) => (
  <LocalizedClientLink href={href} className="text-brand-gold underline">
    {children}
  </LocalizedClientLink>
)

/** "WhatsApp us on ... or email ..." */
export const ContactLinks = () => (
  <>
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      className="text-brand-gold underline"
    >
      WhatsApp us on {BRAND.whatsappDisplay}
    </a>{" "}
    or email{" "}
    <a href={`mailto:${BRAND.email}`} className="break-all text-brand-gold underline">
      {BRAND.email}
    </a>
  </>
)
