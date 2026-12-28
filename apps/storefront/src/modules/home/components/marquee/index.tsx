const ITEMS = [
  "Beef suya",
  "BBQ chicken",
  "Smoked meats",
  "Party platters",
  "Event catering",
]

// Two identical halves, so sliding by 50% loops without a jump.
const Half = () => (
  <>
    {[...ITEMS, ...ITEMS, ...ITEMS].map((item, i) => (
      <span
        key={i}
        className="whitespace-nowrap px-6 py-3 text-xs font-semibold uppercase tracking-[0.24em] after:ml-12 after:text-brand-gold after:content-['✦']"
      >
        {item}
      </span>
    ))}
  </>
)

const Marquee = () => (
  <div
    className="overflow-hidden border-b border-ui-border-base bg-white text-ui-fg-subtle"
    aria-hidden="true"
  >
    <div className="flex w-max motion-safe:animate-marquee">
      <Half />
      <Half />
    </div>
  </div>
)

export default Marquee
