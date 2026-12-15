import { whatsappLink } from "@lib/brand"
import { clx } from "@modules/common/components/ui"

/** For products without a price: opens WhatsApp with the product named. */
const EnquireButton = ({
  productTitle,
  className,
  children = "Enquire",
}: {
  productTitle: string
  className?: string
  children?: React.ReactNode
}) => (
  <a
    href={whatsappLink(`Hi, I'd like to enquire about: ${productTitle}`)}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`Enquire about ${productTitle} on WhatsApp`}
    className={clx("btn-outline", className)}
    data-testid="enquire-button"
  >
    {children}
  </a>
)

export default EnquireButton
