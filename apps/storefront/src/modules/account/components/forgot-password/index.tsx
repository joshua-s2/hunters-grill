import { requestPasswordReset } from "@lib/data/customer"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import ErrorMessage from "@modules/checkout/components/error-message"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import Input from "@modules/common/components/input"
import { useActionState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
}

const ForgotPassword = ({ setCurrentView }: Props) => {
  const [message, formAction] = useActionState(requestPasswordReset, null)

  return (
    <div
      className="max-w-sm w-full flex flex-col items-center"
      data-testid="forgot-password-page"
    >
      <h1 className="text-large-semi uppercase mb-6">Reset your password</h1>
      {message?.state === "success" ? (
        <p
          role="status"
          className="text-center text-base-regular text-ui-fg-base"
          data-testid="forgot-password-sent"
        >
          If there&apos;s an account with that email, we&apos;ve sent a link to
          choose a new password. It lasts 15 minutes. Check your junk folder if
          you can&apos;t see it.
        </p>
      ) : (
        <>
          <p className="text-center text-base-regular text-ui-fg-base mb-8">
            Enter your email and we&apos;ll send you a link to choose a new one.
          </p>
          <form className="w-full" action={formAction}>
            <Input
              label="Email"
              name="email"
              type="email"
              title="Enter a valid email address."
              autoComplete="email"
              required
              data-testid="email-input"
            />
            <ErrorMessage
              error={message?.state === "error" ? message.error : null}
              data-testid="forgot-password-error"
            />
            <SubmitButton
              data-testid="send-reset-link-button"
              className="w-full mt-6"
            >
              Email me a link
            </SubmitButton>
          </form>
        </>
      )}
      <button
        type="button"
        onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
        className="mt-6 text-small-regular underline"
      >
        Back to sign in
      </button>
    </div>
  )
}

export default ForgotPassword
