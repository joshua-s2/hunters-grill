import { Suspense } from "react"

import LocalizedClientLink from "@modules/common/components/localized-client-link"
import CartButton from "@modules/layout/components/cart-button"
import Logo from "@modules/layout/components/logo"
import Search from "@modules/layout/components/search"
import SideMenu from "@modules/layout/components/side-menu"
import { NAV_LINKS } from "@modules/layout/nav-links"

export default function Nav() {
  return (
    <>
      <p className="bg-gradient-to-r from-[#8a6414] via-brand-gold to-[#8a6414] px-3 py-2 text-center text-[10px] font-bold uppercase tracking-[0.03em] text-black xsmall:tracking-[0.1em] small:text-xs small:tracking-[0.22em]">
        Authentic African flavour &nbsp;·&nbsp; Made with passion
      </p>
      <header className="sticky inset-x-0 top-0 z-50 border-b border-ui-border-base bg-ui-bg-base/95 backdrop-blur">
        <nav
          className="content-container flex h-[72px] items-center gap-x-3 xsmall:gap-x-5"
          aria-label="Main"
        >
          <Logo className="h-12 xsmall:h-16" data-testid="nav-store-link" />

          <ul className="ml-auto hidden items-center gap-x-6 small:flex">
            {NAV_LINKS.map(({ label, href }) => (
              <li key={href}>
                <LocalizedClientLink
                  href={href}
                  className="text-sm font-semibold text-ui-fg-subtle transition-colors hover:text-brand-gold"
                >
                  {label}
                </LocalizedClientLink>
              </li>
            ))}
          </ul>

          <div className="ml-auto flex h-full items-center gap-x-2.5 text-sm xsmall:gap-x-4 font-semibold text-ui-fg-subtle small:ml-2 small:gap-x-5">
            <Search />
            <LocalizedClientLink
              className="hidden transition-colors hover:text-brand-gold small:block"
              href="/account"
              data-testid="nav-account-link"
            >
              Account
            </LocalizedClientLink>
            <Suspense
              fallback={
                <LocalizedClientLink
                  className="btn-gold !px-3.5 !py-2 xsmall:!px-5"
                  href="/cart"
                  data-testid="nav-cart-link"
                >
                  Basket
                </LocalizedClientLink>
              }
            >
              <CartButton />
            </Suspense>
            <SideMenu />
          </div>
        </nav>
      </header>
    </>
  )
}
