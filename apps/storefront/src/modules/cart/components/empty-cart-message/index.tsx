import { Heading, Text } from "@modules/common/components/ui"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

const EmptyCartMessage = () => {
  return (
    <div className="py-48 px-2 flex flex-col justify-center items-start" data-testid="empty-cart-message">
      <Heading
        level="h1"
        className="flex flex-row text-3xl-regular gap-x-2 items-baseline"
      >
        Your basket
      </Heading>
      <Text className="text-base-regular mt-4 mb-6 max-w-[32rem]">
        Your basket is waiting for something delicious.
      </Text>
      <div>
        <LocalizedClientLink href="/store" className="btn-gold">
          Shop now
        </LocalizedClientLink>
      </div>
    </div>
  )
}

export default EmptyCartMessage
