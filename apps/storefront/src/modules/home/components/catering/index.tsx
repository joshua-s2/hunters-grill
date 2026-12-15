import { BRAND, whatsappLink } from "@lib/brand"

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
      <h2 className="section-title mb-3 uppercase">Your event. Our grill.</h2>
      <p className="mb-5 text-ui-fg-subtle">
        Tell us what you&apos;re planning. We&apos;ll review your requirements
        and come back with a tailored quotation.
      </p>
      <p className="mb-5 text-brand-cream">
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
    <div className="rounded-2xl border border-ui-border-base bg-[linear-gradient(160deg,#2a210a,#111)] p-7">
      <h3 className="mb-2 font-display text-xl uppercase text-brand-gold">
        Get your quote
      </h3>
      <p className="mb-6 text-ui-fg-subtle">
        Send us the date, the number of guests and the location, and we&apos;ll
        come back with a personalised quotation.
      </p>
      <div className="flex flex-wrap gap-3">
        <a
          href={whatsappLink(ENQUIRY)}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-gold"
        >
          Ask for a quote on WhatsApp
        </a>
        <a
          href={`mailto:${BRAND.email}?subject=${encodeURIComponent(
            "Event catering enquiry"
          )}&body=${encodeURIComponent(ENQUIRY)}`}
          className="btn-outline"
        >
          Ask by email
        </a>
      </div>
    </div>
  </section>
)

export default Catering
