import { readFileSync } from 'node:fs'
import { parse } from 'opentype.js'
import { buildLogo, buildFileName, PALETTE } from './logo'

const font = parse(
  readFileSync('src/tools/logo-generator/assets/advent-sans.otf').buffer.slice(
    0
  )
)

describe('logo composition', () => {
  it.each(['lateral', 'centered'] as const)(
    'exports self-contained paths for %s',
    (model) => {
      const art = buildLogo(
        { name: 'Belém', model, color: PALETTE[0].hex },
        font
      )
      expect(art.svg).toContain('<path')
      expect(art.svg).toContain('fill="#12100b"')
      expect(art.svg).not.toMatch(/<text|<image|<style|<script|url\(/)
      expect(art.lines).toEqual(['BELÉM'])
      expect(art.width).toBeGreaterThan(0)
      expect(art.height).toBeGreaterThan(0)
    }
  )

  it('removes the identifier and its space for blank names', () => {
    const options = { model: 'centered' as const, color: '#ffffff' }
    const empty = buildLogo({ ...options, name: '  ' }, font)
    expect(empty.lines).toEqual([])
    expect(empty.height).toBeLessThan(
      buildLogo({ ...options, name: 'Belém' }, font).height
    )
  })

  it('keeps long names and individual words inside the viewBox', () => {
    for (const name of [
      'Igreja Adventista do Bairro Jardim das Flores em São Paulo',
      'W'.repeat(100),
    ]) {
      const art = buildLogo({ name, model: 'centered', color: '#ffffff' }, font)
      expect(art.lines.length).toBeLessThanOrEqual(2)
      expect(art.width).toBeGreaterThan(
        font.getAdvanceWidth(art.lines.at(-1)!, 57.88)
      )
      expect(art.svg).toContain('fill="#ffffff"')
    }
  })

  it('builds descriptive filenames and a blank-name fallback', () => {
    expect(buildFileName('Belém', 'lateral', 'Preto', 'svg')).toBe(
      'belem-logo-iasd-lateral-preto.svg'
    )
    expect(buildFileName('', 'centered', 'Branco', 'png')).toBe(
      'igreja-adventista-logo-iasd-centralizado-branco.png'
    )
  })
})
