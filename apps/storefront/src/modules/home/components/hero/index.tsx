import { BRAND } from "@lib/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Image from "next/image"

const Hero = () => (
  <section className="relative grid items-center overflow-hidden border-b border-ui-border-base bg-[radial-gradient(620px_420px_at_82%_8%,rgba(238,122,28,0.16),transparent_70%),radial-gradient(620px_420px_at_14%_18%,rgba(246,178,27,0.2),transparent_70%),radial-gradient(800px_360px_at_50%_115%,rgba(212,64,26,0.12),transparent_70%)] py-16 small:min-h-[calc(100vh-110px)]">
    <div className="content-container relative z-[2] text-center">
      <div className="mx-auto mb-7 grid aspect-square w-[min(132px,36vw)] place-items-center rounded-[30px] bg-white shadow-[0_0_0_1px_#eee4d6,0_24px_60px_-20px_rgba(198,59,23,0.4)]">
        <Image
          src="/brand/logo-colour.png"
          alt={BRAND.name}
          width={900}
          height={439}
          priority
          className="w-[84%]"
        />
      </div>
      <p className="eyebrow !mb-6 inline-flex items-center gap-2 rounded-full border border-ui-border-base bg-white/70 px-4 py-1.5 !tracking-[0.12em] backdrop-blur before:h-1.5 before:w-1.5 before:rounded-full before:bg-brand-saffron before:content-['']">
        Bold flavour. Real African heritage.
      </p>
      <h1 className="mx-auto font-display text-[clamp(30px,9vw,40px)] leading-[1.02] xsmall:text-[clamp(34px,5vw,72px)]">
        <span className="bg-gradient-to-b from-[#c63b17] via-[#e8590c] to-[#f2a01e] bg-clip-text text-transparent">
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
        <LocalizedClientLink href="/store" className="btn-gold">
          Shop our products
        </LocalizedClientLink>
        <LocalizedClientLink href="/catering" className="btn-outline">
          Book event catering
        </LocalizedClientLink>
      </div>
    </div>
    {/* Faint grid that fades out towards the edges */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(61,26,14,0.07)_1px,transparent_1px),linear-gradient(90deg,rgba(61,26,14,0.07)_1px,transparent_1px)] bg-[length:56px_56px] bg-center [mask-image:radial-gradient(ellipse_at_50%_40%,#000_20%,transparent_70%)]"
    />
  </section>
)

export default Hero
