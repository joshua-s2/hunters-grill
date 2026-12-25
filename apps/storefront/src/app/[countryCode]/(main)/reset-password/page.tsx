import { Metadata } from "next"

import ResetPassword from "@modules/account/components/reset-password"

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false },
  // The address holds the reset token, so don't pass it on to other sites.
  referrer: "no-referrer",
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>
}) {
  const { token } = await searchParams

  return (
    <div className="content-container flex justify-center py-12">
      <ResetPassword token={typeof token === "string" ? token : undefined} />
    </div>
  )
}
