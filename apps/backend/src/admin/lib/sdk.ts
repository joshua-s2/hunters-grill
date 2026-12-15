import Medusa from "@medusajs/js-sdk"

// Same-origin requests with the admin's session cookie. In production the
// admin is only reachable over Tailscale, on the same host as the API.
export const sdk = new Medusa({
  baseUrl: import.meta.env.VITE_BACKEND_URL || "/",
  debug: import.meta.env.DEV,
  auth: { type: "session" },
})
