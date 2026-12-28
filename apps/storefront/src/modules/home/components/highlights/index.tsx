const HIGHLIGHTS = [
  "Authentic African flavour",
  "Quality ingredients",
  "Delivered across mainland GB",
  "Events made memorable",
]

const Highlights = () => (
  <>
    <div className="border-b border-ui-border-base bg-brand-soot">
      <div className="content-container flex items-center justify-center gap-4 py-6">
        <span className="text-4xl" aria-hidden="true">
          ❄️
        </span>
        <div>
          <p className="font-display text-xl text-brand-gold">
            Made fresh. Frozen to lock in freshness.
          </p>
          <p className="text-ui-fg-subtle">
            Everything is made fresh, then frozen before it leaves our kitchen.
          </p>
        </div>
      </div>
    </div>
    <ul className="grid grid-cols-2 border-b border-ui-border-base bg-white small:grid-cols-4">
      {HIGHLIGHTS.map((text, i) => (
        <li
          key={text}
          className="border-b border-r border-ui-border-base px-5 py-6 text-xs font-semibold uppercase tracking-[0.12em] text-ui-fg-subtle small:border-b-0"
        >
          <span
            className="mb-1 block w-fit bg-gradient-to-r from-[#c63b17] to-[#ee7a1c] bg-clip-text font-display text-[28px] leading-tight text-transparent"
            aria-hidden="true"
          >
            0{i + 1}
          </span>
          {text}
        </li>
      ))}
    </ul>
    <div className="section-rule" aria-hidden="true" />
  </>
)

export default Highlights
