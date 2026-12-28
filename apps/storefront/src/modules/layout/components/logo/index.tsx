import { BRAND } from "@lib/brand"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import Image from "next/image"

const Logo = ({
  className,
  "data-testid": dataTestid,
}: {
  className?: string
  "data-testid"?: string
}) => (
  <LocalizedClientLink
    href="/"
    className="inline-flex shrink-0"
    data-testid={dataTestid}
  >
    <Image
      src="/brand/logo-colour.png"
      alt={`${BRAND.name} home`}
      width={900}
      height={439}
      priority
      className={clx("w-auto", className ?? "h-16")}
    />
  </LocalizedClientLink>
)

export default Logo
