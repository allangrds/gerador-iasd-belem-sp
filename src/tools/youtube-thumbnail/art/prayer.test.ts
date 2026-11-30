import {
  fakeContext,
  findRun,
  fontSizeOf,
  textRuns,
} from '../../../test/fakeCanvas'
import { ART_HEIGHT, ART_WIDTH, COLORS } from './canvas'
import type { Art, ThumbData } from './canvas'
import { prayerSealArt, prayerSplitArt, prayerThemeArt } from './prayer'

const data: ThumbData = {
  title: 'Quando o céu silencia',
  preacher: 'Pr. Thiago da Silva',
  weekTheme: 'Esperança viva',
  day: 'Dia 3',
  eventType: '',
  photo: null,
  photoPositionY: 50,
}
const background = {
  naturalWidth: 1280,
  naturalHeight: 720,
} as HTMLImageElement
const photo = { naturalWidth: 1000, naturalHeight: 1000 } as HTMLImageElement

function draw(
  art: Art,
  overrides: Partial<ThumbData> = {},
  images: (HTMLImageElement | null)[] = [null, background]
) {
  const fake = fakeContext()
  art.draw(fake.ctx, { ...data, ...overrides }, images)

  return fake
}

function texts(calls: ReturnType<typeof draw>['calls']) {
  return textRuns(calls).map((run) => run.text)
}

describe('prayerSealArt', () => {
  it('uses the sermon art: the photo in its window, the background over it', () => {
    const { calls } = draw(prayerSealArt, {}, [photo, background])
    const images = calls.filter((call) => call.method === 'drawImage')

    expect(images[0].args).toEqual([photo, 108, -306.5, 1172, 1172])
    expect(images[1].args).toEqual([background, 0, 0, ART_WIDTH, ART_HEIGHT])
  })

  it('puts the week seal at the top right, with the day in gold', () => {
    const { calls } = draw(prayerSealArt)
    const seal = findRun(calls, 'SEMANA DE ORAÇÃO')
    const day = findRun(calls, 'DIA 3')

    expect(seal.y).toBeLessThan(ART_HEIGHT * 0.15)
    expect(seal.fillStyle).toBe(COLORS.gold)
    expect(day.x).toBeGreaterThan(seal.end)
    expect(day.end).toBeLessThan(ART_WIDTH - 50)
    expect(day.fillStyle).toBe(COLORS.ink)
  })

  it('writes the theme in gold over the title, and the preacher in the band', () => {
    const { calls } = draw(prayerSealArt)
    const theme = findRun(calls, 'ESPERANÇA VIVA')
    const title = findRun(calls, 'QUANDO O CÉU')
    const preacher = findRun(calls, 'PR. THIAGO DA SILVA')

    expect(theme.fillStyle).toBe(COLORS.gold)
    expect(theme.y).toBeLessThan(title.y)
    expect(title.x).toBe(50)
    expect(fontSizeOf(title.font)).toBeCloseTo(102.4)
    expect(preacher.x).toBe(50)
    expect(preacher.fillStyle).toBe(COLORS.black)
  })

  it('leaves the day out of the seal when there is none', () => {
    const { calls } = draw(prayerSealArt, { day: '' })

    expect(texts(calls)).toContain('SEMANA DE ORAÇÃO')
    expect(texts(calls)).not.toContain('DIA 3')
  })
})

describe('prayerThemeArt', () => {
  it('covers the whole image with the photo', () => {
    const { calls } = draw(prayerThemeArt, {}, [photo])
    const image = calls.find((call) => call.method === 'drawImage')!

    expect(image.args).toEqual([photo, 0, -280, 1280, 1280])
  })

  it('shows the grid of crosses at the right, below the theme, when there is no image', () => {
    const { calls } = draw(prayerThemeArt, {}, [null])
    const crosses = calls.filter(
      (call) => call.method === 'fillRect' && call.fillStyle === COLORS.plus
    )

    expect(crosses.length).toBe(18)
    for (const { args } of crosses) {
      expect(args[0] as number).toBeGreaterThan(ART_WIDTH * 0.7)
      expect(args[1] as number).toBeGreaterThan(ART_HEIGHT * 0.39)
    }
  })

  it('makes the theme the big title, with the week name under it', () => {
    const { calls } = draw(prayerThemeArt, {}, [null])
    const theme = findRun(calls, 'ESPERANÇA')
    const week = findRun(calls, 'SEMANA DE ORAÇÃO')

    expect(fontSizeOf(theme.font)).toBeCloseTo(134.4)
    expect(week.y).toBeGreaterThan(theme.y)
    expect(week.fillStyle).toBe(COLORS.gold)
  })

  it('shrinks the theme instead of breaking a long word', () => {
    const { calls } = draw(prayerThemeArt, { weekTheme: 'Restauração' }, [null])
    const theme = findRun(calls, 'RESTAURAÇÃO')

    expect(fontSizeOf(theme.font)).toBeLessThan(134.4)
    expect(theme.end).toBeLessThanOrEqual(140.8 + ART_WIDTH * 0.62 + 0.01)
  })

  it('puts the day and its title at the bottom right', () => {
    const { calls } = draw(prayerThemeArt, {}, [null])
    const day = findRun(calls, 'DIA 3')
    const title = findRun(calls, 'QUANDO O CÉU')

    expect(day.fillStyle).toBe(COLORS.gold)
    expect(title.x).toBeGreaterThan(day.end)
    expect(title.end).toBeLessThanOrEqual(ART_WIDTH - 51.2 + 0.01)
    expect(day.y).toBeGreaterThan(ART_HEIGHT * 0.84)
  })

  it('shows the preacher only when there is one', () => {
    expect(texts(draw(prayerThemeArt, {}, [null]).calls)).toContain(
      'COM PR. THIAGO DA SILVA'
    )
    expect(
      texts(draw(prayerThemeArt, { preacher: '' }, [null]).calls).join(' ')
    ).not.toContain('COM')
  })
})

describe('prayerSplitArt', () => {
  it('puts the photo on the right half', () => {
    const { calls } = draw(prayerSplitArt, {}, [photo])
    const image = calls.find((call) => call.method === 'drawImage')!

    expect(image.args).toEqual([photo, 600, 0, 720, 720])
  })

  it('keeps all the text on the left half', () => {
    const { calls } = draw(prayerSplitArt, {}, [null])

    for (const run of textRuns(calls)) {
      expect(run.end).toBeLessThan(ART_WIDTH / 2)
    }
  })

  it('stacks week, theme, day, title and preacher from top to bottom', () => {
    const { calls } = draw(prayerSplitArt, {}, [null])
    const order = [
      'SEMANA DE ORAÇÃO',
      'ESPERANÇA VIVA',
      'DIA 3',
      'SILENCIA',
      'PR. THIAGO DA SILVA',
    ].map((text) => findRun(calls, text).y)

    expect([...order].sort((a, b) => a - b)).toEqual(order)
    expect(order[4]).toBeLessThan(ART_HEIGHT * 0.92)
  })

  it('draws the day in a gold seal', () => {
    const { calls } = draw(prayerSplitArt, {}, [null])

    expect(findRun(calls, 'DIA 3').fillStyle).toBe(COLORS.ink)
    expect(
      calls.some(
        (call) => call.method === 'fillRect' && call.fillStyle === COLORS.gold
      )
    ).toBe(true)
  })
})
