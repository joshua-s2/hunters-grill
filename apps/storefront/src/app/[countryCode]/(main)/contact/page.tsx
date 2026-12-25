import { Metadata } from "next"

import { BRAND, COMPANY_DETAILS, whatsappLink } from "@lib/brand"
import { buildPageMetadata } from "@lib/util/page-metadata"
import SocialLinks from "@modules/layout/components/social-links"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params

  return buildPageMetadata({
    countryCode,
    path: "/contact",
    title: "Contact",
    description: `Contact ${BRAND.name} by WhatsApp or email about an order, delivery or catering for your event.`,
  })
}

export default function ContactPage() {
  return (
    <PolicyPage title="Contact us">
      <p>
        Question about an order, a product or event catering? Message us, and
        include your order number if you have one.
      </p>
      <div className="flex flex-wrap gap-3">
        <a
          href={whatsappLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold"
        >
          WhatsApp {BRAND.whatsappDisplay}
        </a>
        <a href={`mailto:${BRAND.email}`} className="btn-outline">
          {BRAND.email}
        </a>
      </div>
      <SocialLinks />
      <p className="text-sm text-ui-fg-subtle">{COMPANY_DETAILS}</p>
    </PolicyPage>
  )
}
