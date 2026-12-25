import LocalizedClientLink from "@modules/common/components/localized-client-link"

const ExperienceBand = () => (
  <section className="border-b border-ui-border-base bg-[linear-gradient(rgba(0,0,0,0.55),rgba(0,0,0,0.8)),repeating-linear-gradient(45deg,#2a1c06_0_14px,#1a1204_14px_28px)] py-24 text-center">
    <div className="content-container">
      <p className="eyebrow">The Hunters&apos; Grill experience</p>
      <h2 className="font-display text-[clamp(38px,8vw,88px)] uppercase leading-none text-brand-gold">
        Good food.
        <br />
        Great company.
      </h2>
      <p className="mx-auto mb-7 mt-5 max-w-[620px] text-lg text-brand-cream">
        From family celebrations to corporate gatherings, we bring bold
        flavours, generous hospitality and a memorable grill experience to every
        occasion.
      </p>
      <LocalizedClientLink href="/catering" className="btn-gold uppercase">
        Discover event catering
      </LocalizedClientLink>
    </div>
  </section>
)

export default ExperienceBand
