export type Tool = {
  id: string
  name: string
  description: string
  size: string
  status: 'available' | 'soon'
  path?: string
  aspectRatio?: string
}

export const tools: Tool[] = [
  {
    id: 'image-generator',
    name: 'Gerador de imagens',
    description:
      'Avisos para Instagram e WhatsApp: configure os eventos e baixe as imagens nos formatos de post, stories ou status.',
    size: 'JPG · ZIP · 3 formatos',
    status: 'available',
    path: '/gerador-de-imagens',
    aspectRatio: '4 / 5',
  },
  {
    id: 'youtube-thumbnail',
    name: 'Thumbnail para YouTube',
    description:
      'Capa das transmissões dos cultos: foto do pregador, título da mensagem e nome, no layout oficial preto e dourado.',
    size: '1280 × 720 · JPG',
    status: 'available',
    path: '/thumbnail-youtube',
  },
  {
    id: 'bulletin',
    name: 'Boletim em PDF',
    description:
      'Junte páginas prontas (capa, agenda, eventos, avisos, dízimos e redes) na ordem que quiser e baixe o boletim.',
    size: 'PDF · 1080 × 1920',
    status: 'available',
    path: '/boletim',
  },
  {
    id: 'instagram-agenda',
    name: 'Agenda para Instagram',
    description:
      'Carrossel com capa, imagens de datas e imagem final. Baixe todas as imagens de uma vez.',
    size: '.zip · JPG 4:5',
    status: 'available',
    path: '/agenda-instagram',
  },
  {
    id: 'whatsapp-messages',
    name: 'Mensagens para WhatsApp',
    description:
      'Convites, avisos e boas-vindas prontos para copiar, com negrito e itálico do WhatsApp.',
    size: 'Texto · copiar e colar',
    status: 'available',
    path: '/mensagens-whatsapp',
  },
  {
    id: 'logo-generator',
    name: 'Gerador de logotipo',
    description:
      'Logotipo da igreja nos modelos lateral e centralizado, com nome e cor à sua escolha.',
    size: 'PNG transparente · SVG',
    status: 'available',
    path: '/gerador-de-logotipo',
  },
  {
    id: 'instagram-story',
    name: 'Story de avisos',
    description: 'Avisos da semana e convites no formato vertical dos stories.',
    size: '1080 × 1920',
    status: 'soon',
    aspectRatio: '9 / 16',
  },
]
