import LocalizedClientLink from "@modules/common/components/localized-client-link"

const ExperienceBand = () => (
  <section className="bg-brand-ink bg-[radial-gradient(720px_380px_at_50%_125%,rgba(232,89,12,0.5),transparent_70%),radial-gradient(520px_300px_at_12%_0%,rgba(246,178,27,0.16),transparent_70%)] py-24 text-center">
    <div className="content-container">
      <p className="eyebrow !text-brand-saffron">
        The Hunters&apos; Grill experience
      </p>
      <h2 className="bg-gradient-to-b from-white to-[#f6c66b] bg-clip-text font-display text-[clamp(38px,8vw,88px)] leading-none text-transparent">
        Good food.
        <br />
        Great company.
      </h2>
      <p className="mx-auto mb-7 mt-5 max-w-[620px] text-lg text-white/70">
        From family celebrations to corporate gatherings, we bring bold
        flavours, generous hospitality and a memorable grill experience to every
        occasion.
      </p>
      <LocalizedClientLink
        href="/catering"
        className="btn-gold !bg-brand-saffron !bg-none !text-brand-ink !shadow-[0_10px_30px_-10px_rgba(246,178,27,0.6)] hover:!bg-white"
      >
        Discover event catering
      </LocalizedClientLink>
    </div>
  </section>
)

export default ExperienceBand
