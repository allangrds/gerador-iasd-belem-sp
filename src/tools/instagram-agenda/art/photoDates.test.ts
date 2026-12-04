import { fakeContext, findRun } from '../../../test/fakeCanvas'
import { photoDatesArt } from './photoDates'
import { photoDatesFits } from './photoDates'

const data = {
  title: 'Novembro',
  events: [
    {
      date: '2026-11-14',
      hour: '17',
      minute: '',
      name: 'Sábado jovem',
      description: 'Encontro de jovens',
    },
  ],
  photos: [null, null] as [null, null],
  photoSide: 'right' as const,
}

describe('photoDatesArt', () => {
  it('places event text opposite the photo column', () => {
    const right = fakeContext()
    photoDatesArt.draw(right.ctx, data, [])
    const left = fakeContext()
    photoDatesArt.draw(left.ctx, { ...data, photoSide: 'left' }, [])

    expect(findRun(right.calls, 'SÁBADO JOVEM').x).toBeLessThan(540)
    expect(findRun(left.calls, 'SÁBADO JOVEM').x).toBeGreaterThan(
      findRun(right.calls, 'SÁBADO JOVEM').x
    )
    expect(findRun(right.calls, 'FOTO 1')).toBeDefined()
    expect(findRun(left.calls, 'FOTO 2')).toBeDefined()
  })

  it('draws uploaded photos in both slots', () => {
    const fake = fakeContext()
    const image = { naturalWidth: 800, naturalHeight: 600 } as HTMLImageElement
    photoDatesArt.draw(fake.ctx, data, [image, image])

    expect(
      fake.calls.filter((call) => call.method === 'drawImage')
    ).toHaveLength(2)
    expect(
      fake.calls.some(
        (call) => call.method === 'fillText' && call.args[0] === 'FOTO 1'
      )
    ).toBe(false)
  })

  it('uses at least the Datas font sizes and wraps the full description', () => {
    const fake = fakeContext()
    const description =
      'Uma descrição longa para garantir que todas as palavras apareçam em mais de uma linha na arte.'
    photoDatesArt.draw(
      fake.ctx,
      { ...data, events: [{ ...data.events[0], description }] },
      []
    )

    expect(
      Number(/([\d.]+)px/.exec(findRun(fake.calls, 'SÁBADO JOVEM').font)?.[1])
    ).toBeGreaterThanOrEqual(51.84)
    expect(
      Number(/([\d.]+)px/.exec(findRun(fake.calls, '14').font)?.[1])
    ).toBeGreaterThanOrEqual(62.64)
    expect(
      fake.calls
        .filter((call) => call.method === 'fillText')
        .map((call) => call.args[0])
        .join(' ')
    ).toContain('palavras apareçam')
    expect(
      fake.calls
        .filter((call) => call.method === 'fillText')
        .map((call) => call.args[0])
        .join(' ')
    ).toContain('na arte.')
  })

  it('reports overflow instead of silently dropping events', () => {
    const fake = fakeContext()
    const events = Array.from({ length: 8 }, (_, index) => ({
      ...data.events[0],
      name: `Evento ${index + 1}`,
    }))

    expect(photoDatesFits(fake.ctx, { ...data, events })).toBe(false)
    expect(photoDatesFits(fake.ctx, data)).toBe(true)
  })

  it('keeps every month name on one line', () => {
    for (const title of [
      'Janeiro',
      'Fevereiro',
      'Março',
      'Abril',
      'Maio',
      'Junho',
      'Julho',
      'Agosto',
      'Setembro',
      'Outubro',
      'Novembro',
      'Dezembro',
    ]) {
      const fake = fakeContext()
      photoDatesArt.draw(fake.ctx, { ...data, title }, [])
      const month = findRun(fake.calls, title.toLocaleUpperCase('pt-BR'))
      expect(Number(/([\d.]+)px/.exec(month.font)?.[1])).toBeLessThanOrEqual(84)
    }
  })
})
