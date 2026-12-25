import { button, layout, paragraph, textFooter } from "./layout"
import type { EmailContext, PasswordResetEmailData, RenderedEmail } from "./types"

/** Sent when a customer asks for a new password on the sign-in page. */
export const passwordReset = (
  data: PasswordResetEmailData,
  { storefrontUrl }: EmailContext
): RenderedEmail => {
  const url = `${storefrontUrl}/gb/reset-password?token=${encodeURIComponent(data.token)}`
  const opening =
    "Someone, hopefully you, asked to reset the password for your account."
  const expiry = "The link works once and lasts 15 minutes."
  const ignore =
    "If you didn't ask for this, you can ignore this email. Your password won't change."

  return {
    subject: "Reset your password",
    html: layout({
      storefrontUrl,
      title: "Choose a new password",
      preview: expiry,
      body: [
        paragraph("Hello,"),
        paragraph(opening),
        button(url, "Choose a new password"),
        paragraph(`<strong>${expiry}</strong>`),
        paragraph(ignore),
      ].join("\n"),
    }),
    text: [
      "Hello,",
      "",
      opening,
      "",
      `Choose a new password: ${url}`,
      "",
      expiry,
      "",
      ignore,
      "",
      textFooter,
    ].join("\n"),
  }
}
