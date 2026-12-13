# Gerador para IASD Belém

Ferramentas para a equipe de mídia da Igreja Adventista do Belém SP criar as artes da igreja no layout oficial, direto no navegador.

![CI](https://github.com/allangrds/gerador-de-imagem-igreja/workflows/CI/badge.svg?branch=main)

---

## Ferramentas

- **Gerador de logotipo** (`/gerador-de-logotipo`): nome inicial “Belém”, modelos lateral e centralizado e 12 cores. Baixe PNG transparente de 2.200 px de largura ou SVG com identificador em curvas. A prévia permite fundo claro ou escuro; os campos não são salvos. Baseado nos vetores e na Advent Sans do [gerador oficial](https://logo.adventistas.org/).

- **Thumbnail para YouTube** (`/thumbnail-youtube`): título da mensagem, nome do pregador e foto, com prévia ao vivo e download em JPG 1280 × 720.
- **Boletim em PDF** (`/boletim`): páginas prontas (capa, calendário, evento, imagem, comunicado, fotos, dízimos com PIX copia e cola, grupo do WhatsApp e página final), na ordem que você escolher. O PDF tem texto selecionável e links clicáveis. A montagem completa, com a ordem das páginas, configurações e imagens, fica salva neste dispositivo.
- **Agenda para Instagram** (`/agenda-instagram`): carrossel 4:5 com capa, imagens de datas (até 4 eventos cada) e imagem final, baixado como um `.zip` de JPGs 1080 × 1350 numerados na ordem.
- **Mensagens para WhatsApp** (`/mensagens-whatsapp`): convite para o culto, ao vivo, aviso, evento com inscrição, aniversariantes e boas-vindas. Mostra a prévia como no WhatsApp, copia o texto com *negrito* e _itálico_ e abre direto no app. Os campos ficam salvos no aparelho.

Novas ferramentas entram em `src/tools/registry.ts` e ganham uma rota em `src/App.tsx`.

## Sumário

- [Requisitos](#requisitos)
- [Instalação](#instalação)
- [Uso](#uso)
- [Testes e lint](#testes-e-lint)
- [Build e deploy](#build-e-deploy)

## Requisitos

- Node 22 (veja `.nvmrc`)
- npm 10

## Instalação

```bash
npm install
```

## Uso

```bash
npm run dev
```

O site abre em http://localhost:3000.

## Testes e lint

```bash
npm test
npm run lint
npm run typecheck
```

## Build e deploy

```bash
npm run build
```

O resultado fica em `dist/`. O site é estático e funciona no Netlify ou na Vercel:

- **Comando de build:** `npm run build`
- **Pasta publicada:** `dist`

As rotas são do lado do cliente. `public/_redirects` (Netlify) e `vercel.json` (Vercel) mandam qualquer caminho para o `index.html`.

## Stack

Vite, React 19, TypeScript, React Router e CSS Modules. O JPG é desenhado num `<canvas>` (`src/tools/youtube-thumbnail/exportImage.ts`), com as mesmas medidas da prévia. O boletim usa `@react-pdf/renderer`, carregado só na hora do download; a Gill Sans entra no PDF em TTF porque o fontkit não recorta os acentos do WOFF2. As fontes (Cabin, Lato e Gill Sans) são servidas pelo próprio site, então a arte sai igual em qualquer computador.

### Rascunhos locais

Gerador de imagens, thumbnail do YouTube, boletim, agenda do Instagram e mensagens para WhatsApp usam IndexedDB para recuperar a edição no mesmo navegador e domínio. Há um rascunho por ferramenta, com salvamento automático e indicador de estado. Fotos enviadas também são recuperadas; fotos por URL continuam dependendo do endereço externo.

Na primeira abertura de cada ferramenta, os dados antigos do localStorage são migrados e suas chaves são removidas somente depois da gravação confirmada. Nenhum formulário grava novos rascunhos no localStorage. Se o armazenamento falhar, a edição continua em memória com aviso e opção de tentar novamente.

Os rascunhos não sincronizam entre dispositivos e podem ser removidos ao limpar os dados do navegador. Em duas abas editando a mesma ferramenta, prevalece a última gravação. Não há backend ou configuração adicional na Vercel.
