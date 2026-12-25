import { Metadata } from "next"

import { BRAND, COMPANY_DETAILS, whatsappLink } from "@lib/brand"
import SocialLinks from "@modules/layout/components/social-links"
import { PolicyPage } from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Contact",
  description: `How to contact ${BRAND.name}.`,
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
