import { Metadata } from "next"

import { whatsappLink } from "@lib/brand"
import { buildPageMetadata } from "@lib/util/page-metadata"
import EnquiryForm from "@modules/catering/components/enquiry-form"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params

  return buildPageMetadata({
    countryCode,
    path: "/catering",
    title: "African BBQ event catering",
    description:
      "African-inspired grill catering for weddings, birthdays, parties and corporate events. Tell us about your event and get a quote.",
  })
}

export default function CateringPage() {
  return (
    <div className="content-container max-w-3xl py-12">
      <p className="eyebrow">Let us cater for you</p>
      <h1 className="section-title mb-4">Event catering</h1>
      <p className="mb-8 text-ui-fg-subtle">
        Tell us about your event and we&apos;ll email you a quote. Prefer to
        chat?{" "}
        <a
          href={whatsappLink("Hi, I'd like to ask about event catering.")}
          target="_blank"
          rel="noopener noreferrer"
          className="text-brand-gold underline"
        >
          Message us on WhatsApp
        </a>
        .
      </p>
      <div className="rounded-2xl border border-ui-border-base bg-brand-card p-5 xsmall:p-8">
        <EnquiryForm />
      </div>
    </div>
  )
}
