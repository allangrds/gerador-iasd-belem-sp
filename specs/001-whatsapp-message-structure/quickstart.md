# Quickstart: Validar a estrutura das mensagens WhatsApp

## Pré-requisitos

- Node.js na versão indicada por `.nvmrc` (compatível com `>=22.12.0`)
- Dependências do projeto instaladas

## Cenários de validação

1. Execute `npm test -- --run src/tools/whatsapp-messages/buildMessage.test.ts` e confirme que as mensagens geradas mantêm os blocos editoriais previstos para cada modelo.
2. Execute `npm test -- --run src/tools/whatsapp-messages/Editor.test.tsx` e confirme que seleção, edição, prévia e cópia continuam funcionando.
3. No editor, percorra todos os modelos e verifique título, saudação, conteúdo principal, conclusão e assinatura; confirme que blocos de evento aparecem apenas quando aplicáveis.
4. Esvazie os campos opcionais de pelo menos um convite e um aviso; confirme que o texto final não mostra campos vazios ou fatos inventados.
5. Repita a revisão com emojis ligados e desligados e confirme que a formatação e o conteúdo permanecem legíveis.

## Resultado esperado

Todos os modelos produzem mensagens acolhedoras e reconhecíveis como comunicações institucionais; os dados práticos estão fáceis de localizar quando fornecidos e não há informação fictícia na mensagem final.
