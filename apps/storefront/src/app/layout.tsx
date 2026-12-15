import { BRAND } from "@lib/brand"
import { getBaseURL } from "@lib/util/env"
import { Metadata } from "next"
import { Alfa_Slab_One, Inter } from "next/font/google"
import "styles/globals.css"

// latin-ext covers Yoruba letters such as the "ṣ" in "Iṣu Ode".
const display = Alfa_Slab_One({
  weight: "400",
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
    default: BRAND.name,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html
      lang="en-GB"
      className={`dark ${display.variable} ${inter.variable}`}
      data-mode="dark"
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
