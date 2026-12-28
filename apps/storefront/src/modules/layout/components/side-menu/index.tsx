"use client"

import { Dialog, DialogPanel, DialogTitle } from "@headlessui/react"
import useToggleState from "@lib/hooks/use-toggle-state"
import { BarsThree, XMark } from "@medusajs/icons"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import SocialLinks from "@modules/layout/components/social-links"
import { NAV_LINKS } from "@modules/layout/nav-links"

const MENU_LINKS = [...NAV_LINKS, { label: "Account", href: "/account" }]

/** Phone and tablet menu. Wider screens show the links in the header. */
const SideMenu = () => {
  const { state: isOpen, open, close } = useToggleState()

  return (
    <div className="flex small:hidden">
      <button
        type="button"
        onClick={open}
        aria-label="Open menu"
        className="-mr-2 p-2 text-ui-fg-base"
        data-testid="nav-menu-button"
      >
        <BarsThree />
      </button>

      <Dialog open={isOpen} onClose={close} className="relative z-[75]">
        <div className="fixed inset-0 bg-ui-bg-overlay" aria-hidden="true" />
        <DialogPanel
          className="fixed inset-y-0 right-0 flex w-[min(360px,100%)] flex-col border-l border-ui-border-base bg-white p-6 shadow-[0_0_60px_-20px_rgba(61,26,14,0.4)]"
          data-testid="nav-menu-popup"
        >
          <div className="flex items-center justify-between">
            <DialogTitle className="eyebrow !mb-0">Menu</DialogTitle>
            <button
              type="button"
              onClick={close}
              aria-label="Close menu"
              className="-mr-2 p-2"
              data-testid="close-menu-button"
            >
              <XMark />
            </button>
          </div>
          <ul className="mt-8 flex flex-col gap-y-5">
            {MENU_LINKS.map(({ label, href }) => (
              <li key={href}>
                <LocalizedClientLink
                  href={href}
                  onClick={close}
                  className="font-display text-2xl hover:text-brand-gold"
                >
                  {label}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <SocialLinks />
          </div>
        </DialogPanel>
      </Dialog>
    </div>
  )
}

export default SideMenu
