import { BRAND } from "@lib/brand"
import { getBaseURL } from "@lib/util/env"
import { Metadata, Viewport } from "next"
import { Inter, Sora } from "next/font/google"
import "styles/globals.css"

// Headings. latin-ext covers Yoruba letters such as the "ṣ" in "Iṣu Ode".
const display = Sora({
  subsets: ["latin", "latin-ext"],
  variable: "--font-display",
})

const inter = Inter({
  subsets: ["latin", "latin-ext"],
  variable: "--font-inter",
})

export const metadata: Metadata = {
  metadataBase: new URL(getBaseURL()),
  title: {
    default: BRAND.searchName,
    template: `%s | ${BRAND.searchName}`,
  },
  description: BRAND.description,
  openGraph: { type: "website", siteName: BRAND.name, locale: "en_GB" },
}

export const viewport: Viewport = {
  themeColor: "#ffffff",
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    // Browser extensions add attributes to <html> before React loads. This only
    // ignores differences on this one tag, so real mismatches still show.
    <html
      suppressHydrationWarning
      lang="en-GB"
      className={`${display.variable} ${inter.variable}`}
      data-mode="light"
      data-scroll-behavior="smooth"
    >
      <head>
        <link rel="ucp" href="/.well-known/ucp" />
      </head>
      <body>
        <main className="relative">{props.children}</main>
      </body>
    </html>
  )
}
