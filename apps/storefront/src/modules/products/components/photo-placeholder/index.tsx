import Image from "next/image"

/** Stands in for a product photo until one is uploaded in Medusa Admin. */
const PhotoPlaceholder = () => (
  <div className="ember-glow absolute inset-0 grid place-items-center">
    <Image
      src="/brand/logo-colour.png"
      alt=""
      width={900}
      height={439}
      className="w-3/4 opacity-25 grayscale-[30%]"
    />
  </div>
)

export default PhotoPlaceholder
