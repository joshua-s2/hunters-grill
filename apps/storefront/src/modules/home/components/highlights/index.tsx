const HIGHLIGHTS = [
  "Authentic African flavour",
  "Quality ingredients",
  "Delivered across mainland GB",
  "Events made memorable",
]

const Highlights = () => (
  <>
    <div className="border-b border-brand-gold bg-gradient-to-r from-[#1b1406] via-brand-tint to-[#1b1406]">
      <div className="content-container flex items-center justify-center gap-4 py-6">
        <span className="text-4xl" aria-hidden="true">
          ❄️
        </span>
        <div>
          <p className="font-display text-xl uppercase text-brand-gold">
            Made fresh. Frozen to lock in freshness.
          </p>
          <p className="text-brand-cream">
            Everything is made fresh, then frozen before it leaves our kitchen.
          </p>
        </div>
      </div>
    </div>
    <ul className="grid grid-cols-2 border-b border-ui-border-base bg-brand-soot small:grid-cols-4">
      {HIGHLIGHTS.map((text, i) => (
        <li
          key={text}
          className="border-b border-r border-ui-border-base px-5 py-6 text-[13px] font-bold uppercase tracking-[0.12em] small:border-b-0"
        >
          <span
            className="mb-1 block font-display text-[28px] font-normal leading-tight tracking-normal text-brand-gold"
            aria-hidden="true"
          >
            0{i + 1}
          </span>
          {text}
        </li>
      ))}
    </ul>
    <div className="zigzag" aria-hidden="true" />
  </>
)

export default Highlights
