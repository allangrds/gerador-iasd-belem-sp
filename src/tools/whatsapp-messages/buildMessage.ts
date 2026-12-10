import { messageModels } from './models'
import type { MessageData, MessageModel, MessageType } from './models'

const ADDRESS = 'Rua Martim Afonso, 152 · Belenzinho'

// One item per non-empty line, each starting with the given mark.
function items(text: string, mark: string) {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !PLACEHOLDER.test(line))
    .map((line) => mark + line)
}

const SLOT = /\{(\w+)(\|upper)?\}/g
const LIST_ITEM = /^- \{(\w+)\}$/
const LEADING_EMOJI = /^\p{Extended_Pictographic}\uFE0F?\s*/u
const PLACEHOLDER = /\[[^\]]+\]/

function isMissing(value: string) {
  return !value || PLACEHOLDER.test(value)
}

function fillTemplate(model: MessageModel, data: MessageData, emojis: boolean) {
  const value = (key: string) => {
    return data[key]?.trim() ?? ''
  }

  const lines = model.template!.split('\n').flatMap((line) => {
    const optional = line.startsWith('?')
    const source = optional ? line.slice(1) : line
    const keys = [...source.matchAll(SLOT)].map((match) => match[1])
    const listKey = LIST_ITEM.exec(source)?.[1]

    if (listKey) {
      return items(value(listKey), '- ')
    }

    if (keys.some((key) => isMissing(value(key)))) {
      return []
    }

    const filled = source.replace(SLOT, (_, key: string, upper?: string) => {
      const text = value(key)

      return upper ? text.toLocaleUpperCase('pt-BR') : text
    })

    return [emojis ? filled : filled.replace(LEADING_EMOJI, '')]
  })

  // A dropped optional line must not leave two blank lines behind.
  return lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function finishMessage(message: string, type: MessageType, emojis: boolean) {
  let lines = message.split('\n')

  lines = lines.filter((line) => {
    const content = line.replace(LEADING_EMOJI, '').trim()

    return (
      (content || !line.trim()) &&
      !PLACEHOLDER.test(content) &&
      !/(?:^|:\s*)(?:\*\*|__|_)$/.test(content) &&
      !/^com\s*$/i.test(content) &&
      !/^\s*(?:📅|🕘|📍|🎤|📖|💰|⏳|🗓|🕛|🕓|👥|🎙|📚|🎟|🍽|✅)\s*$/.test(
        content
      )
    )
  })

  lines = lines
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .split('\n')
    .filter((line, index, all) => line || (index > 0 && all[index - 1]))

  if (type === 'visitante') {
    lines.unshift('*Boas-vindas à IASD Belém*', '')
  } else {
    const firstLine = lines.find((line) => line.trim()) ?? ''

    if (!firstLine.includes('*') || firstLine.includes('**')) {
      lines.unshift('*Mensagem da Igreja Adventista do Belém*', '')
    }

    const titleIndex = lines.findIndex((line) => line.trim())
    const nextLine =
      lines.slice(titleIndex + 1).find((line) => line.trim())?.trim() ?? ''

    if (!nextLine.startsWith('Olá,')) {
      lines.splice(titleIndex + 1, 0, '', 'Olá, querida família do Belém!')
    }
  }

  const social = emojis
    ? [
        '📸 Instagram: @adventistas_belemsp',
        '▶️ YouTube: @adventistasbelemsp',
        '🌐 https://iasdbelemsp.com/',
      ]
    : [
        'Instagram: @adventistas_belemsp',
        'YouTube: @adventistasbelemsp',
        'https://iasdbelemsp.com/',
      ]

  const footer = [
    'Com carinho,',
    'Ministério da Comunicação',
    'Igreja Adventista do Sétimo Dia — Belém SP',
    '',
    ...social,
  ]

  return [...lines, '', ...footer].join('\n').replace(/\n{3,}/g, '\n\n')
}

// Returns plain text with the WhatsApp marks (*bold*, _italic_), ready to paste.
export function buildMessage(
  type: MessageType,
  data: MessageData,
  emojis: boolean
) {
  const model = messageModels.find((item) => item.type === type)

  if (model?.template) {
    return finishMessage(fillTemplate(model, data, emojis), type, emojis)
  }

  const icon = (emoji: string) => (emojis ? `${emoji} ` : '')
  const bullet = (emoji: string) => (emojis ? `${emoji} ` : '• ')

  const lines: Record<MessageType, () => string[]> = {
    culto: () => [
      `${icon('⛪')}*${data.titulo}*`,
      '',
      `${icon('📅')}*${data.data}*`,
      ...items(data.horarios, bullet('🕘')),
      '',
      `${icon('🎤')}Pregador: *${data.pregador}*`,
      `${icon('📖')}Tema: _${data.tema}_`,
      '',
      `${icon('📍')}${ADDRESS}`,
      '',
      ...(isMissing(data.link?.trim() ?? '')
        ? []
        : ['Não pode vir? Assista ao vivo:', data.link]),
    ],
    aovivo: () => [
      `${icon('🔴')}*ESTAMOS AO VIVO!*`,
      '',
      ...(isMissing(data.tema?.trim() ?? '') ? [] : [`_${data.tema}_`]),
      ...(isMissing(data.pregador?.trim() ?? '')
        ? []
        : [`com ${data.pregador}`]),
      '',
      ...(isMissing(data.link?.trim() ?? '')
        ? []
        : ['Assista e compartilhe:', data.link]),
    ],
    aviso: () => [
      `${icon('📢')}*${data.titulo}*`,
      '',
      ...data.texto.split('\n'),
      '',
      `_${data.assinatura}_`,
    ],
    evento: () => [
      `${icon('✨')}*${data.nome}*`,
      '',
      `${icon('📅')}${data.data}`,
      `${icon('📍')}${data.local}`,
      `${icon('💰')}${data.valor}`,
      '',
      `${icon('⏳')}*${data.prazo}*`,
      ...(isMissing(data.link?.trim() ?? '')
        ? []
        : [`Inscreva-se: ${data.link}`]),
    ],
    aniversario: () => [
      `${icon('🎂')}*Aniversariantes da semana*`,
      `_${data.semana}_`,
      '',
      ...items(data.lista, bullet('🎉')),
      '',
      'Que Deus abençoe cada um com saúde e alegria. Parabéns!',
    ],
    visitante: () => {
      const name = data.nome?.trim() ?? ''
      const greeting = isMissing(name)
        ? 'Olá!'
        : `Olá, ${name}!${emojis ? ' 😊' : ''}`

      return [
        greeting,
        '',
        'Foi uma alegria ter você com a gente na *IASD Belém*.',
        '',
        ...(items(data.horarios, '• ').length
          ? ['Esperamos te ver de novo! Nossos cultos:', ...items(data.horarios, '• ')]
          : []),
        '',
        `Qualquer coisa, é só chamar por aqui.${emojis ? ' 🙏' : ''}`,
      ]
    },
  }

  return finishMessage(lines[type]().join('\n'), type, emojis)
}
