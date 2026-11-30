import { fakeContext, findRun, textRuns } from '../../../test/fakeCanvas'
import { ART_HEIGHT, ART_WIDTH, COLORS } from './canvas'
import type { Art, ThumbData } from './canvas'
import { eventBandArt, eventSpeakerArt, eventTalkArt } from './event'

const data: ThumbData = {
  title: 'Feira de saúde',
  preacher: 'Dra. Ana Lima',
  weekTheme: '',
  day: '',
  eventType: 'Workshop',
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

describe('eventTalkArt', () => {
  it('puts the photo on the right', () => {
    const { calls } = draw(eventTalkArt, {}, [photo])
    const image = calls.find((call) => call.method === 'drawImage')!

    expect(image.args).toEqual([photo, 587.2, 0, 720, 720])
  })

  it('stacks type, name and speaker, centered on the height', () => {
    const { calls } = draw(eventTalkArt, {}, [null])
    const type = findRun(calls, 'WORKSHOP')
    const title = findRun(calls, 'FEIRA DE SAÚDE')
    const speaker = findRun(calls, 'DRA. ANA LIMA')

    expect(type.fillStyle).toBe(COLORS.gold)
    expect(type.y).toBeLessThan(title.y)
    expect(title.y).toBeLessThan(speaker.y)
    expect(type.y).toBeLessThan(ART_HEIGHT / 2)
    expect(speaker.y).toBeGreaterThan(ART_HEIGHT / 2)
    expect(speaker.x).toBe(title.x)
  })

  it('leaves the speaker out when there is none', () => {
    expect(texts(draw(eventTalkArt, { preacher: '' }, [null]).calls)).toEqual([
      'WORKSHOP',
      'FEIRA DE SAÚDE',
    ])
  })
})

describe('eventBandArt', () => {
  it('uses the sermon art, with the speaker in the gold band', () => {
    const { calls } = draw(eventBandArt, {}, [photo, background])
    const images = calls.filter((call) => call.method === 'drawImage')
    const type = findRun(calls, 'WORKSHOP')
    const title = findRun(calls, 'FEIRA DE SAÚDE')
    const speaker = findRun(calls, 'DRA. ANA LIMA')

    expect(images[1].args).toEqual([background, 0, 0, ART_WIDTH, ART_HEIGHT])
    expect(type.fillStyle).toBe(COLORS.gold)
    expect(type.y).toBeLessThan(title.y)
    expect(speaker.x).toBe(50)
    expect(speaker.fillStyle).toBe(COLORS.black)
  })
})

describe('eventBandArt with a long word', () => {
  it('shrinks the name instead of breaking the word', () => {
    const { calls } = draw(eventBandArt, { title: 'Feira de empreendedorismo' })

    expect(texts(calls)).toContain('EMPREENDEDORISMO')
  })
})

describe('eventSpeakerArt', () => {
  it('puts the photo on the right half', () => {
    const { calls } = draw(eventSpeakerArt, {}, [photo])
    const image = calls.find((call) => call.method === 'drawImage')!

    expect(image.args).toEqual([photo, 600, 0, 720, 720])
  })

  it('writes type, name and "com" + the person in gold, all on the left half', () => {
    const { calls } = draw(eventSpeakerArt, {}, [null])
    const order = ['WORKSHOP', 'FEIRA DE', 'SAÚDE', 'COM', 'DRA. ANA LIMA'].map(
      (text) => findRun(calls, text)
    )

    expect(order.map((run) => run.y)).toEqual(
      [...order.map((run) => run.y)].sort((a, b) => a - b)
    )
    expect(order[4].fillStyle).toBe(COLORS.gold)

    for (const run of textRuns(calls)) {
      expect(run.end).toBeLessThan(ART_WIDTH / 2)
    }
  })

  it('leaves "com" out when there is no person', () => {
    expect(
      texts(draw(eventSpeakerArt, { preacher: '' }, [null]).calls)
    ).toEqual(['WORKSHOP', 'FEIRA DE', 'SAÚDE'])
  })
})
