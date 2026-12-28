import { BRAND, whatsappLink } from "@lib/brand"

const LINKS = [
  {
    label: "WhatsApp",
    href: whatsappLink(),
    icon: (
      <>
        <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.5z" />
        <path d="M9 8.5c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-1.8-1.2-2.2-2.2l.8-1-1-2z" />
      </>
    ),
  },
  {
    label: "Instagram",
    href: BRAND.instagram,
    icon: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r=".6" />
      </>
    ),
  },
  {
    label: "TikTok",
    href: BRAND.tiktok,
    icon: (
      <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.4 2.6 2 4.2 5 4.5" />
    ),
  },
]

const SocialLinks = () => (
  <ul className="flex gap-3">
    {LINKS.map(({ label, href, icon }) => (
      <li key={label}>
        <a
          href={href}
          aria-label={label}
          target="_blank"
          rel="noopener noreferrer"
          className="grid h-11 w-11 place-items-center rounded-full border-[1.5px] border-brand-gold text-brand-gold transition-colors hover:bg-brand-gold hover:text-brand-on-gold"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-[22px] w-[22px] fill-none stroke-current stroke-[1.8]"
            aria-hidden="true"
          >
            {icon}
          </svg>
        </a>
      </li>
    ))}
  </ul>
)

export default SocialLinks
