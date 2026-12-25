import { Metadata } from "next"

import { ALLERGEN_NAMES } from "@lib/util/allergens"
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
    path: "/allergens",
    title: "Allergens",
    description:
      "How we show the 14 major allergens, and what to do if you have an allergy.",
  })
}

export default function AllergensPage() {
  return (
    <PolicyPage title="Allergens">
      <PolicyStatus />
      <p className="rounded-xl border border-brand-gold p-4">
        If you have an allergy or intolerance, read the allergen information on
        every product before you order. If anything is unclear, ask us first:{" "}
        <ContactLinks />.
      </p>

      <PolicySection title="Where to find it">
        <PolicyList>
          <li>
            Each product page lists the allergens it contains, any it may
            contain, and its ingredients.
          </li>
          <li>
            The slip in your parcel lists the allergens in each item again.
          </li>
          <li>
            If a product page says we haven&apos;t added allergen information
            yet, please don&apos;t order it for someone with an allergy until
            you&apos;ve asked us.
          </li>
        </PolicyList>
        <p>
          Recipes can change, so check each time, even for something you&apos;ve
          bought before.
        </p>
      </PolicySection>

      <PolicySection title="Our kitchen">
        <p>
          We make food containing different allergens in the same kitchen, so we
          can&apos;t promise that any product is completely free from traces of
          them.
        </p>
      </PolicySection>

      <PolicySection title="The 14 allergens we list">
        <ul className="grid list-disc grid-cols-1 gap-x-8 gap-y-2 pl-5 xsmall:grid-cols-2">
          {ALLERGEN_NAMES.map((name) => (
            <li key={name}>{name}</li>
          ))}
        </ul>
        <p>
          If you react to something that isn&apos;t on this list, check the
          ingredients or ask us.
        </p>
      </PolicySection>

      <PolicySection title="Event catering">
        <p>
          Tell us about your guests&apos; allergies when you ask for a quote,
          and again if anything changes before the event.
        </p>
      </PolicySection>

      <PolicySection title="If someone has a reaction">
        <p>
          In an emergency, call 999. Once they&apos;re safe, please tell us, so
          we can find out what happened.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
