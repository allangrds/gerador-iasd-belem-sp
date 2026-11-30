import { fakeContext } from '../test/fakeCanvas'
import { fitWithin, readImageUrl } from './image'

describe('fitWithin', () => {
  it('keeps images that already fit', () => {
    expect(fitWithin(1200, 800, 1600)).toEqual({ width: 1200, height: 800 })
  })

  it('shrinks the longest side to the limit keeping the proportion', () => {
    expect(fitWithin(4000, 3000, 1600)).toEqual({ width: 1600, height: 1200 })
    expect(fitWithin(1080, 2400, 1600)).toEqual({ width: 720, height: 1600 })
  })
})

describe('readImageUrl', () => {
  function stubImage(loads: boolean) {
    vi.stubGlobal(
      'Image',
      class {
        onload: (() => void) | null = null
        onerror: (() => void) | null = null
        crossOrigin = ''
        naturalWidth = 3200
        naturalHeight = 1600
        set src(_value: string) {
          setTimeout(() => (loads ? this.onload?.() : this.onerror?.()))
        }
      }
    )
  }

  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeContext().ctx as never
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('turns the linked image into a lighter data URL', async () => {
    stubImage(true)
    const toDataURL = vi
      .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
      .mockReturnValue('data:image/png;base64,AA')

    const photo = await readImageUrl('https://example.com/fotos/logo.png')

    expect(toDataURL).toHaveBeenCalledWith('image/png', 0.85)
    expect(photo).toEqual({
      src: 'data:image/png;base64,AA',
      name: 'logo.png',
      detail: '3200 × 1600',
    })
  })

  it('fails when the link cannot be loaded', async () => {
    stubImage(false)

    await expect(readImageUrl('https://example.com/pagina')).rejects.toThrow()
  })
})
