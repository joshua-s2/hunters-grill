import { BRAND } from "@lib/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

const Hero = () => (
  <section className="relative grid items-center overflow-hidden border-b border-ui-border-base bg-[radial-gradient(760px_440px_at_50%_108%,rgba(224,89,42,0.5),transparent_70%),radial-gradient(900px_500px_at_12%_0,rgba(212,165,55,0.2),transparent_70%)] py-16 small:min-h-[calc(100vh-110px)]">
    <div className="content-container relative z-[2] text-center">
      <div className="mx-auto mb-7 grid aspect-square w-[min(210px,52vw)] place-items-center rounded-full bg-[radial-gradient(circle_at_35%_28%,#fffaf0,#f3e4c0_72%,#e2c98f)] shadow-[inset_0_0_0_7px_#0b0b0b,inset_0_0_0_10px_#d4a537,0_30px_90px_rgba(212,165,55,0.28)]">
        <Image
          src="/brand/logo-colour.png"
          alt={BRAND.name}
          width={900}
          height={439}
          priority
          className="w-[76%]"
        />
      </div>
      <p className="eyebrow !mb-3.5">Bold flavour. Real African heritage.</p>
      <h1 className="mx-auto font-display text-[clamp(24px,8.4vw,36px)] xsmall:text-[clamp(30px,5vw,72px)] uppercase leading-[1.04]">
        <span className="bg-gradient-to-b from-brand-light via-brand-gold to-[#9a7418] bg-clip-text text-transparent">
          Authentic flavour.
        </span>
        <br />
        Unforgettable experiences.
      </h1>
      <p className="mx-auto mb-8 mt-5 max-w-[560px] text-lg text-ui-fg-subtle">
        Discover African-inspired grilled favourites and smoked meats, or let us
        bring the grill to your next event.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <LocalizedClientLink href="/store" className="btn-gold uppercase">
          Shop our products
        </LocalizedClientLink>
        <LocalizedClientLink href="/catering" className="btn-outline uppercase">
          Book event catering
        </LocalizedClientLink>
      </div>
    </div>
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,#ffb347_0_1.5px,transparent_2.5px),radial-gradient(circle,#ff7a2a_0_1px,transparent_2px)] bg-[length:150px_200px,95px_140px] bg-[position:20px_0,60px_40px] opacity-50 [mask-image:linear-gradient(transparent,#000_75%)] motion-safe:animate-embers"
    />
  </section>
)

export default Hero
