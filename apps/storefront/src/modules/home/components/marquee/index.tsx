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
        className="whitespace-nowrap px-6 py-3.5 text-sm font-bold uppercase tracking-[0.2em] after:ml-12 after:content-['🔥']"
      >
        {item}
      </span>
    ))}
  </>
)

const Marquee = () => (
  <div className="overflow-hidden bg-brand-gold text-black" aria-hidden="true">
    <div className="flex w-max motion-safe:animate-marquee">
      <Half />
      <Half />
    </div>
  </div>
)

export default Marquee
