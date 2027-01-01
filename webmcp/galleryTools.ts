import { images } from '~/data/gallery'
import { siteMeta } from '~/data/siteMeta'

export interface GallerySwiperController {
  slideTo: (index: number) => void
  getActiveIndex: () => number
}

const validIndices = new Set(images.map((_image, index) => index))

function absolute(value: string) {
  return value.startsWith('/') ? `${siteMeta.url}${value}` : `${siteMeta.url}/${value}`
}

function isPhotoIndex(index: unknown): index is number {
  return typeof index === 'number' && validIndices.has(index)
}

function photoAt(index: number) {
  const image = images[index]
  if (!image) throw new Error('Gallery photo is missing')
  return {
    index,
    medium: absolute(image.medium),
    description: image.description,
  }
}

export function createGalleryTools(getSwiper: () => GallerySwiperController | null): WebMCP.ModelContextTool[] {
  return [
    {
      name: 'show_gallery_photo',
      description: 'Show a gallery photo by zero-based index and return the active photo.',
      inputSchema: {
        type: 'object',
        properties: {
          index: {
            type: 'integer',
            minimum: 0,
            maximum: images.length - 1,
            description: 'Zero-based index from list_gallery_photos.',
          },
        },
        required: ['index'],
      },
      annotations: { readOnlyHint: false, consequentialHint: false },
      execute: async (input: Record<string, unknown>) => {
        const { index } = input
        if (!isPhotoIndex(index)) {
          throw new Error(`index must be an integer between 0 and ${images.length - 1}`)
        }
        const swiper = getSwiper()
        if (!swiper) throw new Error('Gallery is not ready')
        swiper.slideTo(index)
        return {
          index,
          activeIndex: swiper.getActiveIndex(),
          photo: photoAt(index),
        }
      },
    },
  ]
}
