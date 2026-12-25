import { Metadata } from "next"

import { buildPageMetadata } from "@lib/util/page-metadata"
import {
  ContactLinks,
  PolicyLink,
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
    path: "/returns",
    title: "Returns and refunds",
    description:
      "What to do if something is wrong with your order, and how to cancel.",
  })
}

export default function ReturnsPage() {
  return (
    <PolicyPage title="Returns and refunds">
      <PolicyStatus />
      <PolicySection title="If something is wrong">
        <p>
          If your order arrives damaged, defrosted, incomplete or not as
          described, we&apos;ll put it right with a refund or a replacement.
          You don&apos;t need to send the food back.
        </p>
        <p>
          Please contact us on the day it arrives if you can, because frozen
          food is hard to check later: <ContactLinks />. It helps to send:
        </p>
        <PolicyList>
          <li>your order number</li>
          <li>what&apos;s wrong, and which items</li>
          <li>photos of the food and the packaging</li>
        </PolicyList>
        <p>
          If food has defrosted or the packaging is open, please don&apos;t eat
          it or refreeze it. Keep it until you&apos;ve heard from us.
        </p>
      </PolicySection>

      <PolicySection title="If your order doesn't arrive">
        <p>
          Check the tracking link in your dispatch email first, then contact us
          and we&apos;ll chase it with DPD. If it&apos;s lost, or arrives too
          late to be safe to eat, we&apos;ll refund or replace it.
        </p>
        <p>
          If it couldn&apos;t be delivered because the address was wrong or
          nobody could take it in, contact us straight away. We&apos;ll try to
          help, but we may not be able to refund food that has spoiled for that
          reason.
        </p>
      </PolicySection>

      <PolicySection title="If you change your mind">
        <p>
          You can cancel for a full refund, including delivery, at any time
          before we send your order. Contact us as soon as possible, because
          many orders go out the same day.
        </p>
        <p>
          Once we&apos;ve sent it, you can&apos;t cancel or return it because
          you&apos;ve changed your mind. The usual 14-day right to cancel an
          online order doesn&apos;t apply to food that can spoil quickly.
        </p>
      </PolicySection>

      <PolicySection title="How refunds are paid">
        <p>
          We refund the way you paid, within 14 days of agreeing the refund and
          usually sooner. Your bank may take a few more days to show it.
          We&apos;ll email you when it&apos;s sent.
        </p>
      </PolicySection>

      <PolicySection title="Event catering">
        <p>
          Catering deposits have their own rules. See{" "}
          <PolicyLink href="/terms">our terms</PolicyLink> and your quote.
        </p>
      </PolicySection>

      <PolicySection title="Your legal rights">
        <p>
          By law, what we sell must be as described, fit for purpose and of
          satisfactory quality. Nothing on this page takes away your legal
          rights. For free advice, contact{" "}
          <a
            href="https://www.citizensadvice.org.uk/consumer/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-gold underline"
          >
            Citizens Advice
          </a>
          .
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
