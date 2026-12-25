import { Metadata } from "next"

import { BRAND, COMPANY_DETAILS } from "@lib/brand"
import { buildPageMetadata } from "@lib/util/page-metadata"
import {
  ContactLinks,
  PolicyList,
  PolicyPage,
  PolicySection,
  PolicyStatus,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params

  return buildPageMetadata({
    countryCode,
    path: "/privacy",
    title: "Privacy policy",
    description: `What ${BRAND.name} does with your personal details, and your rights.`,
  })
}

const REASONS = [
  {
    what: "Taking, making and delivering your order, or catering your event",
    why: "We need to, to keep our contract with you.",
  },
  {
    what: "Answering your questions, and sending order, delivery and password emails",
    why: "Our contract with you, or our legitimate interest in helping you.",
  },
  {
    what: "Running your account and keeping your order history",
    why: "Our contract with you.",
  },
  {
    what: "Keeping sales and tax records",
    why: "The law requires it.",
  },
  {
    what: "Preventing fraud and keeping the site secure",
    why: "Our legitimate interest in protecting you and the business.",
  },
  {
    what: "Adding up what each account holder spends in a year, so we can offer a reward in future",
    why: "Our legitimate interest in rewarding regular customers. You can ask us to stop.",
  },
]

const COMPANIES = [
  ["Stripe", "takes payments and checks for fraud"],
  ["DPD", "delivers your order, using your name, address, phone number and email"],
  ["Resend", "sends our emails"],
  ["Hetzner", "hosts the website and its database, in Germany"],
  ["Cloudflare", "protects the website and makes it faster"],
  ["Google", "provides our email inbox"],
  ["WhatsApp", "carries your messages, if you choose to contact us that way"],
]

// Keep in step with src/lib/data/cookies.ts and src/proxy.ts.
const COOKIES = [
  ["_medusa_cart_id", "Remembers your basket", "7 days"],
  ["_medusa_jwt", "Keeps you signed in", "7 days"],
  [
    "_medusa_pending_customer",
    "Holds your details while you confirm your email for a new account",
    "1 day",
  ],
  ["_medusa_cache_id", "Keeps the prices and stock you see up to date", "1 day"],
  [
    "Stripe cookies, such as __stripe_mid",
    "Set at checkout to take your payment safely and prevent fraud",
    "as long as Stripe sets",
  ],
]

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy policy">
      <PolicyStatus />
      <p>
        This explains what we do with your personal details when you use this
        website, buy from us or book event catering. We don&apos;t sell your
        details, and we don&apos;t send marketing emails.
      </p>

      <PolicySection title="Who is responsible">
        <p>{COMPANY_DETAILS}</p>
        <p>
          For anything about your details, <ContactLinks />.
        </p>
      </PolicySection>

      <PolicySection title="What we collect">
        <PolicyList>
          <li>
            <strong>When you order:</strong> your name, email, phone number,
            delivery and billing addresses, what you bought, and any note you
            leave.
          </li>
          <li>
            <strong>When you pay:</strong> whether the payment worked and how
            you paid. Stripe collects your card or bank details. We never see
            your full card number.
          </li>
          <li>
            <strong>If you make an account:</strong> your name, email, phone
            number, saved addresses and order history. Your password is stored
            scrambled, so we can&apos;t read it.
          </li>
          <li>
            <strong>If you ask about catering:</strong> your contact details and
            what you tell us about the event.
          </li>
          <li>
            <strong>If you contact us:</strong> your messages and any photos you
            send.
          </li>
          <li>
            <strong>When you visit:</strong> your IP address and basic browser
            details, used to run and protect the site.
          </li>
        </PolicyList>
        <p>
          If you tell us about an allergy or another health matter, we use it
          only to make your food safely, and only because you chose to tell us.
          Please don&apos;t include more than we need.
        </p>
        <p>
          Without your contact, address and payment details, we can&apos;t take
          your order. An account is optional.
        </p>
      </PolicySection>

      <PolicySection title="Why we use it">
        <dl className="flex flex-col gap-4">
          {REASONS.map(({ what, why }) => (
            <div key={what}>
              <dt className="font-semibold">{what}</dt>
              <dd className="text-ui-fg-subtle">{why}</dd>
            </div>
          ))}
        </dl>
        <p>We don&apos;t use your details to make automatic decisions about you.</p>
      </PolicySection>

      <PolicySection title="Who we share it with">
        <p>We share only what each company needs to do its job:</p>
        <PolicyList>
          {COMPANIES.map(([name, job]) => (
            <li key={name}>
              <strong>{name}</strong> {job}
            </li>
          ))}
        </PolicyList>
        <p>
          We may also share details with our accountant, or with the authorities
          if the law requires it. Some of these companies use computers outside
          the UK, including in the United States. When they do, your details are
          protected by UK-approved agreements or by laws the UK recognises as
          giving enough protection.
        </p>
      </PolicySection>

      <PolicySection title="How long we keep it">
        <PolicyList>
          <li>
            <strong>Orders and catering bookings:</strong> six years after the
            end of the financial year they were made in, for tax records.
          </li>
          <li>
            <strong>Your account:</strong> until you ask us to close it. We
            still keep the order records above.
          </li>
          <li>
            <strong>Catering enquiries that don&apos;t become a booking, and
            messages:</strong> only as long as we need them to help you or deal
            with a complaint.
          </li>
        </PolicyList>
      </PolicySection>

      <PolicySection title="Cookies">
        <p>
          We use only the cookies the site needs to work, so we don&apos;t ask
          for consent. We don&apos;t use advertising or analytics cookies.
        </p>
        <dl className="flex flex-col gap-4">
          {COOKIES.map(([name, purpose, lasts]) => (
            <div key={name}>
              <dt className="break-all font-semibold">{name}</dt>
              <dd className="text-ui-fg-subtle">
                {purpose}. Lasts: {lasts.charAt(0).toLowerCase() + lasts.slice(1)}.
              </dd>
            </div>
          ))}
        </dl>
      </PolicySection>

      <PolicySection title="Your rights">
        <p>You can ask us to:</p>
        <PolicyList>
          <li>give you a copy of your details</li>
          <li>correct them</li>
          <li>delete them, unless the law says we must keep them</li>
          <li>stop or limit how we use them</li>
          <li>send them to you or another company in a usable file</li>
        </PolicyList>
        <p>
          It&apos;s free, and we&apos;ll reply within one month. If you gave us
          permission for something, you can take it back at any time.
        </p>
      </PolicySection>

      <PolicySection title="Complaints">
        <p>
          If you&apos;re unhappy with how we&apos;ve used your details, tell us
          in any way you like. We&apos;ll confirm we&apos;ve received your
          complaint within 30 days, look into it, and tell you the outcome.
        </p>
        <p>
          You can also complain to the UK&apos;s data protection regulator at{" "}
          <a
            href="https://ico.org.uk/make-a-complaint/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-gold underline"
          >
            ico.org.uk/make-a-complaint
          </a>{" "}
          or on 0303 123 1113.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
