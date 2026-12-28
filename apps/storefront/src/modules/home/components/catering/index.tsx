import { whatsappLink } from "@lib/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const POINTS = [
  "Tailored menus and serving options",
  "Flexible event catering enquiries",
  "Personalised quotation from our team",
]

const ENQUIRY = [
  "Hi, I'd like a catering quote.",
  "",
  "Event type:",
  "Date:",
  "Number of guests:",
  "Location (town or postcode):",
  "What I have in mind:",
].join("\n")

const Catering = () => (
  <section id="events" className="content-container grid gap-9 py-16 small:grid-cols-[1fr_1.1fr] small:items-center">
    <div>
      <p className="eyebrow">Let us cater for you</p>
      <h2 className="section-title mb-3">Your event. Our grill.</h2>
      <p className="mb-5 text-ui-fg-subtle">
        Tell us what you&apos;re planning. We&apos;ll review your requirements
        and come back with a tailored quotation.
      </p>
      <p className="mb-5 text-ui-fg-subtle">
        Weddings, birthdays, private parties, celebrations and corporate events.
        Share a few details and our team will help shape the right menu for your
        guests.
      </p>
      <ul className="list-disc space-y-1.5 pl-5 text-ui-fg-subtle marker:text-brand-gold">
        {POINTS.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
    </div>
    <div className="rounded-2xl border border-ui-border-base bg-white bg-[radial-gradient(420px_220px_at_100%_0%,rgba(246,178,27,0.18),transparent_70%)] p-7 shadow-[0_20px_50px_-28px_rgba(61,26,14,0.35)]">
      <h3 className="mb-2 font-display text-xl text-brand-gold">
        Get your quote
      </h3>
      <p className="mb-6 text-ui-fg-subtle">
        Send us the date, the number of guests and the location, and we&apos;ll
        come back with a personalised quotation.
      </p>
      <div className="flex flex-wrap gap-3">
        <LocalizedClientLink href="/catering" className="btn-gold">
          Get a quote
        </LocalizedClientLink>
        <a
          href={whatsappLink(ENQUIRY)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-outline"
        >
          Ask on WhatsApp
        </a>
      </div>
    </div>
  </section>
)

export default Catering
