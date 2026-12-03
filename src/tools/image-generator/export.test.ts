import { unzipSync } from 'fflate'
import { exportImages } from './export'
import { downloadBlob } from '../../lib/download'
vi.mock('../../lib/download', () => ({ downloadBlob: vi.fn() }))
it('exports numbered JPGs in order and preserves full output dimensions', async () => {
  const sizes: number[][] = []
  const paint = vi.fn(
    (canvas: HTMLCanvasElement, index: number, width: number) => {
      canvas.width = width
      canvas.height = 1350
      sizes.push([index, width, canvas.height])
    }
  )
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(
    function (callback) {
      callback(new Blob(['jpg']))
    }
  )
  await exportImages({ pages: [[], []], paint }, 'whatsapp', '2026-12')
  const [blob, name] = vi.mocked(downloadBlob).mock.calls[0]
  const bytes = await new Promise<Uint8Array>((resolve) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer))
    reader.readAsArrayBuffer(blob)
  })
  expect(Object.keys(unzipSync(bytes))).toEqual([
    '01-avisos.jpg',
    '02-avisos.jpg',
  ])
  expect(name).toBe('avisos-whatsapp-2026-12.zip')
  expect(sizes).toEqual([
    [0, 1080, 1350],
    [1, 1080, 1350],
  ])
})
