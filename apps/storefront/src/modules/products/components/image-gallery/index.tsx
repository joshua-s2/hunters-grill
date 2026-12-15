import { HttpTypes } from "@medusajs/types"
import PhotoPlaceholder from "@modules/products/components/photo-placeholder"
import Image from "next/image"

type ImageGalleryProps = {
  images: HttpTypes.StoreProductImage[]
  productTitle: string
}

const frameClass =
  "relative aspect-square w-full overflow-hidden rounded-2xl border border-ui-border-base bg-brand-card"

const ImageGallery = ({ images, productTitle }: ImageGalleryProps) => {
  const photos = images.filter((image) => !!image.url)

  if (!photos.length) {
    return (
      <div className={frameClass}>
        <PhotoPlaceholder />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-y-4">
      {photos.map((image, index) => (
        <div key={image.id} className={frameClass} id={image.id}>
          <Image
            src={image.url}
            priority={index === 0}
            alt={
              photos.length > 1
                ? `${productTitle}, photo ${index + 1} of ${photos.length}`
                : productTitle
            }
            fill
            sizes="(max-width: 1024px) 100vw, 600px"
            className="object-cover"
          />
        </div>
      ))}
    </div>
  )
}

export default ImageGallery
