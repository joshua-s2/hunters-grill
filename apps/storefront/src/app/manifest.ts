import { BRAND } from "@lib/brand"
import type { MetadataRoute } from "next"

/** The name, icon and colours used when someone adds the shop to their home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: BRAND.name,
    // Phones cut names longer than about 12 characters.
    short_name: "Hunters Grill",
    description: BRAND.description,
    lang: "en-GB",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0b",
    theme_color: "#0b0b0b",
    categories: ["food", "shopping"],
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        // Android crops this one to its own shape, so it has more space around it.
        src: "/brand/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
