"use client"

import { resetPassword } from "@lib/data/customer"
import { MIN_PASSWORD_LENGTH } from "@lib/util/password"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { useActionState } from "react"

/** Where the link in the reset email lands. */
const ResetPassword = ({ token }: { token?: string }) => {
  const [message, formAction] = useActionState(resetPassword, null)

  return (
    <div
      className="max-w-sm w-full flex flex-col items-center"
      data-testid="reset-password-page"
    >
      <h1 className="text-large-semi uppercase mb-6">Choose a new password</h1>
      {message?.state === "success" ? (
        <>
          <p
            role="status"
            className="text-center text-base-regular text-ui-fg-base mb-6"
            data-testid="reset-password-success"
          >
            Your password has been changed. You can now sign in with it.
          </p>
          <LocalizedClientLink href="/account" className="btn-gold">
            Go to sign in
          </LocalizedClientLink>
        </>
      ) : !token ? (
        <>
          <p className="text-center text-base-regular text-ui-fg-base mb-6">
            This link is incomplete. Open it again from the email, or ask for a
            new one from the sign-in page.
          </p>
          <LocalizedClientLink href="/account" className="btn-gold">
            Go to sign in
          </LocalizedClientLink>
        </>
      ) : (
        <>
          <form className="w-full" action={formAction}>
            <input type="hidden" name="token" value={token} />
            <div className="flex flex-col w-full gap-y-2">
              <Input
                label="New password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                required
                data-testid="new-password-input"
              />
              <Input
                label="New password again"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                minLength={MIN_PASSWORD_LENGTH}
                required
                data-testid="confirm-password-input"
              />
            </div>
            <p className="mt-2 text-small-regular text-ui-fg-subtle">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
            <ErrorMessage
              error={message?.state === "error" ? message.error : null}
              data-testid="reset-password-error"
            />
            <SubmitButton
              data-testid="save-password-button"
              className="w-full mt-6"
            >
              Save new password
            </SubmitButton>
          </form>
          <LocalizedClientLink
            href="/account"
            className="mt-6 text-small-regular underline"
          >
            Back to sign in
          </LocalizedClientLink>
        </>
      )}
    </div>
  )
}

export default ResetPassword
