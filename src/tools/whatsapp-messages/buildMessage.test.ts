import { buildMessage } from './buildMessage'
import { messageDefaults, messageModels } from './models'

describe('buildMessage', () => {
  it('writes a service invitation with the common structure and emojis', () => {
    const text = buildMessage('culto', messageDefaults('culto'), true)

    expect(text).toContain('⛪ *Culto de sábado*')
    expect(text).toContain('Olá, querida família do Belém!')
    expect(text).toContain('📅 *Sábado, 15 de novembro*')
    expect(text).toContain('🎤 Pregador: *Pr. Thiago da Silva*')
    expect(text).toContain('Com carinho,\nMinistério da Comunicação')
    expect(text).toContain('📸 Instagram: @adventistas_belemsp')
    expect(text).toContain('▶️ YouTube: @adventistasbelemsp')
    expect(text).toContain('🌐 https://iasdbelemsp.com/')
    expect(text).not.toContain('[canal]')
  })

  it('uses bullets instead of emojis when they are off', () => {
    const text = buildMessage('culto', messageDefaults('culto'), false)

    expect(text).toContain('*Culto de sábado*\n')
    expect(text).toContain('• 9h · Escola Sabatina')
    expect(text).not.toMatch(/⛪|🕘/)
  })

  it('skips empty lines in lists', () => {
    const text = buildMessage(
      'aniversario',
      { semana: 'Semana', lista: '17/11 · Maria\n\n  \n19/11 · João' },
      false
    )

    expect(text).toContain('• 17/11 · Maria\n• 19/11 · João')
  })

  it('keeps the paragraphs of a notice', () => {
    const text = buildMessage(
      'aviso',
      { titulo: 'Aviso', texto: 'Um\n\nDois', assinatura: 'Secretaria' },
      false
    )

    expect(text).toContain('*Aviso*\n\nOlá, querida família do Belém!')
    expect(text).toContain('Um\n\nDois\n\n_Secretaria_')
    expect(text).toContain('Com carinho,\nMinistério da Comunicação')
    expect(text).toContain('Instagram: @adventistas_belemsp')
    expect(text).not.toContain('📸')
  })

  it('welcomes a visitor', () => {
    const text = buildMessage(
      'visitante',
      { nome: 'Carla', horarios: 'Sábado, 11h' },
      true
    )

    expect(text).toContain('*Boas-vindas à IASD Belém*\n\nOlá, Carla! 😊')
    expect(text).toContain('• Sábado, 11h')
  })

  it('has every model of the church line, plus the original ones', () => {
    expect(messageModels.map((model) => model.name)).toEqual([
      'Culto de sábado',
      'Culto de quarta-feira',
      'Inscrição para retiro',
      'Inscrição para retiro de casais',
      'Inscrição para retiro jovem',
      'Pedido de alimentos para a ASA',
      'Missão Urbana da ASA',
      'Recomendação de livro da biblioteca',
      'Semana de oração temática',
      'Culto de sábado temático',
      'Domingo da feijoada vegana',
      'Domingo da social junina',
      'Faça parte de um ministério',
      'Oferte',
      'Dízimo',
      'Classe bíblica — módulo 1',
      'Clube do livro',
      'Convite para o culto',
      'Estamos ao vivo',
      'Aviso',
      'Evento com inscrição',
      'Aniversariantes',
      'Boas-vindas',
    ])
  })

  it('fills the line template and omits missing fields without losing supplied content', () => {
    const data = {
      ...messageDefaults('culto-sabado'),
      assunto: 'esperança',
      data: 'Sábado, 21 de novembro',
    }

    const text = buildMessage('culto-sabado', data, true)

    expect(text).toContain('*Neste sábado, venha adorar com a gente*')
    expect(text).toContain('Olá, querida família do Belém!')
    expect(text).toContain('📅 Sábado, 21 de novembro')
    expect(text).toContain('📍 Rua Martim Afonso, 152 · Belenzinho, São Paulo')
    expect(text).not.toContain('[nome de quem apresentará a mensagem]')
    expect(text).not.toContain('[horário do culto]')
  })

  it('drops the leading emojis of the template when they are off', () => {
    const text = buildMessage(
      'culto-sabado',
      messageDefaults('culto-sabado'),
      false
    )

    expect(text).not.toContain('[horário do culto]')
    expect(text).not.toMatch(/📅|🕘|📍/)
  })

  it('writes one list item per line', () => {
    const text = buildMessage(
      'asa-alimentos',
      { alimentos: 'Arroz, 10 kg\n\nFeijão, 5 kg' },
      true
    )

    expect(text).toContain('- Arroz, 10 kg\n- Feijão, 5 kg')
  })

  it('shows optional lines only when they are filled', () => {
    const empty = buildMessage('feijoada', messageDefaults('feijoada'), true)
    const filled = buildMessage(
      'feijoada',
      { ...messageDefaults('feijoada'), destinacao: 'a reforma da cozinha' },
      true
    )

    expect(empty).not.toContain('Destinação')
    expect(empty).toContain('envie *FEIJOADA* por mensagem.')
    expect(filled).toContain(
      '\n\nDestinação da arrecadação: a reforma da cozinha.'
    )
  })

  it('writes the ministry keyword in capitals', () => {
    const text = buildMessage(
      'ministerio',
      { ...messageDefaults('ministerio'), ministerio: 'Ministério da Música' },
      true
    )

    expect(
      text.startsWith('*Tem espaço para você no Ministério da Música*')
    ).toBe(true)
    expect(text).toContain('Envie *MINISTÉRIO DA MÚSICA* por mensagem.')
  })

  it('uses the common structure for every WhatsApp model', () => {
    for (const model of messageModels) {
      const text = buildMessage(model.type, messageDefaults(model.type), true)
      const title = text.split('\n')[0]

      expect(title, model.name).toContain('*')
      expect(text, model.name).toContain('Olá,')
      expect(text, model.name).toContain('Com carinho,\nMinistério da Comunicação')
      expect(text, model.name).toContain('Instagram: @adventistas_belemsp')
      expect(text, model.name).not.toMatch(/\[[^\]]+\]/)
    }
  })

  it('omits an empty event list and leaves no placeholder lines', () => {
    const text = buildMessage(
      'asa-alimentos',
      { alimentos: '', ponto: '', data: '', horarios: '' },
      true
    )

    expect(text).not.toContain('[')
    expect(text).not.toContain('Entrega:')
    expect(text).not.toContain('Precisamos de:')
    expect(text).toContain('Com carinho,')
  })

  it('omits blank event details without leaving labels or an empty invitation link', () => {
    const text = buildMessage(
      'evento',
      { nome: 'Encontro', data: '', local: '', valor: '', prazo: '', link: '' },
      true
    )

    expect(text).toContain('*Encontro*')
    expect(text).not.toContain('📅')
    expect(text).not.toContain('📍')
    expect(text).not.toContain('💰')
    expect(text).not.toContain('Inscreva-se:')
    expect(text).not.toContain('[')
  })
})
