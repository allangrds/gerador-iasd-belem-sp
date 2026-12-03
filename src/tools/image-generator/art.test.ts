import { fakeContext, textRuns } from '../../test/fakeCanvas'
import { createArtwork } from './art'
vi.mock('../../lib/image', () => ({
  loadImage: vi
    .fn()
    .mockResolvedValue({ naturalWidth: 1122, naturalHeight: 1402 }),
}))

it('paints every format at export dimensions, repeating the header without church branding', async () => {
  Object.defineProperty(document, 'fonts', {
    configurable: true,
    value: { load: vi.fn().mockResolvedValue([]) },
  })
  const fake = fakeContext()
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(fake.ctx)
  const notices = Array.from({ length: 12 }, (_, i) => ({
    id: String(i),
    date: '2026-12-05',
    time: '18:00',
    name: 'Cantata de Natal',
  }))
  for (const height of [1080, 1350, 1920]) {
    const art = await createArtwork(notices, height, '2026-12')
    expect(art.pages.length).toBeGreaterThan(1)
    for (let i = 0; i < art.pages.length; i++) {
      fake.calls.length = 0
      const canvas = document.createElement('canvas')
      art.paint(canvas, i, 1080)
      expect([canvas.width, canvas.height]).toEqual([1080, height])
      const text = textRuns(fake.calls)
        .map((run) => run.text)
        .join(' ')
      expect(text).toContain('AVISOS')
      expect(text).toContain('PRÓXIMOS DIAS')
      expect(text).toContain('DEZEMBRO | 2026')
      expect(text).toContain('CANTATA DE NATAL')
      const center = fake.calls.find((call) => call.method === 'moveTo')!
      const tip = fake.calls.find((call) => call.method === 'lineTo')!
      expect(Number(tip.args[0]) - Number(center.args[0])).toBeCloseTo(34 * 0.7)
      expect(Number(tip.args[1])).toBe(Number(center.args[1]))
      const runs = textRuns(fake.calls)
      const nameIndex = runs.findIndex((run) => run.text === 'CANTATA DE NATAL')
      expect(runs[nameIndex].y - runs[nameIndex - 1].y).toBe(70)
      expect(text).not.toMatch(/IGREJA|BELÉM/)
      art.paint(canvas, i, 540)
      expect([canvas.width, canvas.height]).toEqual([540, height / 2])
    }
  }
})
