import { downloadBlob } from '../../lib/download'
import { downloadLogo, renderLogoPng } from './export'

vi.mock('../../lib/download', () => ({ downloadBlob: vi.fn() }))
const art = {
  svg: '<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0h10v10z"/></svg>',
  width: 100,
  height: 50,
  lines: [],
}

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

it('downloads the self-contained SVG without rasterizing', async () => {
  await downloadLogo(art, 'svg', 'logo.svg')
  const [blob, name] = vi.mocked(downloadBlob).mock.calls.at(-1)!
  expect(blob.type).toBe('image/svg+xml')
  expect(name).toBe('logo.svg')
})

it('renders a transparent PNG at proportional dimensions and releases the SVG URL', async () => {
  const drawImage = vi.fn()
  const fillRect = vi.fn()
  const canvas = document.createElement('canvas')
  vi.spyOn(canvas, 'getContext').mockReturnValue({
    drawImage,
    fillRect,
  } as unknown as CanvasRenderingContext2D)
  vi.spyOn(canvas, 'toBlob').mockImplementation((callback) =>
    callback(new Blob(['png'], { type: 'image/png' }))
  )
  const create = document.createElement.bind(document)
  vi.spyOn(document, 'createElement').mockImplementation((tag) =>
    tag === 'canvas' ? canvas : create(tag)
  )
  const revoke = vi.fn()
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:logo',
    revokeObjectURL: revoke,
  })
  vi.stubGlobal(
    'Image',
    class {
      onload?: () => void
      set src(_value: string) {
        this.onload?.()
      }
    }
  )
  expect((await renderLogoPng(art)).type).toBe('image/png')
  expect(canvas.width).toBe(2200)
  expect(canvas.height).toBe(1100)
  expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2200, 1100)
  expect(fillRect).not.toHaveBeenCalled()
  expect(revoke).toHaveBeenCalledWith('blob:logo')
})

it('rejects a failed image and releases its URL', async () => {
  const revoke = vi.fn()
  vi.stubGlobal('URL', {
    createObjectURL: () => 'blob:logo',
    revokeObjectURL: revoke,
  })
  vi.stubGlobal(
    'Image',
    class {
      onerror?: () => void
      set src(_value: string) {
        this.onerror?.()
      }
    }
  )
  await expect(renderLogoPng(art)).rejects.toThrow('SVG could not load')
  expect(revoke).toHaveBeenCalledWith('blob:logo')
})
