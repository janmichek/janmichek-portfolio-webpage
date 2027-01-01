import { describe, expect, it, vi } from 'vitest'
import { siteMeta } from '~/data/siteMeta'
import { createGalleryTools } from '~/webmcp/galleryTools'

function createSwiper() {
  return {
    slideTo: vi.fn(),
    getActiveIndex: vi.fn(() => 1),
  }
}

describe('gallery WebMCP tools', () => {
  it('shows a photo by zero-based index', async () => {
    const swiper = createSwiper()
    const [tool] = createGalleryTools(() => swiper)
    if (!tool) throw new Error('missing tool')
    const result = await tool.execute({ index: 1 }, { signal: new AbortController().signal })

    expect(swiper.slideTo).toHaveBeenCalledWith(1)
    expect(result).toMatchObject({
      index: 1,
      activeIndex: 1,
      photo: {
        index: 1,
        medium: `${siteMeta.url}/k7.webp`,
      },
    })
  })

  it('rejects invalid indices', async () => {
    const [tool] = createGalleryTools(() => createSwiper())
    if (!tool) throw new Error('missing tool')
    await expect(tool.execute({ index: -1 }, { signal: new AbortController().signal })).rejects.toThrow()
    await expect(tool.execute({ index: 99 }, { signal: new AbortController().signal })).rejects.toThrow()
    await expect(tool.execute({ index: 1.5 }, { signal: new AbortController().signal })).rejects.toThrow()
  })

  it('fails clearly when the swiper is not ready', async () => {
    const [tool] = createGalleryTools(() => null)
    if (!tool) throw new Error('missing tool')
    await expect(tool.execute({ index: 0 }, { signal: new AbortController().signal })).rejects.toThrow('Gallery is not ready')
  })
})
