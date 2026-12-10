# Implementation Plan: Estrutura das Mensagens WhatsApp

**Branch**: `[001-whatsapp-message-structure]` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/001-whatsapp-message-structure/spec.md`

## Summary

Padronizar o conteúdo produzido por todos os modelos de WhatsApp com título, saudação, texto contextual, informações práticas quando aplicáveis, conclusão e assinatura institucional. O projeto já possui modelos declarativos em `lineModels.ts` e modelos legados montados em `buildMessage.ts`; o plano é alinhar a saída dos dois grupos e manter os campos específicos de cada modelo.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19, Node.js 22.12+

**Primary Dependencies**: React, Vite, React Router; sem dependência nova prevista

**Storage**: Preferências e dados dos modelos salvos no armazenamento local do navegador

**Testing**: Vitest e Testing Library, com testes existentes em `src/tools/whatsapp-messages/`

**Target Platform**: Aplicação web responsiva executada em navegadores modernos

**Project Type**: Aplicação web frontend de projeto único

**Performance Goals**: A geração e atualização da prévia permanecem imediatas durante a edição

**Constraints**: Preservar a cópia de texto pronto para WhatsApp, a opção de emojis e os campos editáveis; nenhuma informação ausente deve ser inventada ou exibida como marcador vazio

**Scale/Scope**: Todos os modelos disponíveis em `messageModels`, incluindo os modelos de linha e os modelos ainda construídos em `buildMessage.ts`

## Constitution Check

O arquivo `.specify/memory/constitution.md` contém somente os campos de exemplo do template, sem princípios ou regras de governança preenchidos. Não há gates de constituição aplicáveis; os requisitos de simplicidade, mudanças cirúrgicas e TDD estão definidos no `AGENTS.md` do projeto e devem orientar a implementação.

**Gate inicial**: PASS — nenhuma regra de constituição concreta bloqueia o planejamento.

## Project Structure

### Documentation (this feature)

```text
specs/001-whatsapp-message-structure/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/         # Não aplicável: não há interface externa nesta feature
```

### Source Code (repository root)

```text
src/tools/whatsapp-messages/
├── models.ts                 # Catálogo e campos dos modelos
├── lineModels.ts             # Modelos declarativos com conteúdo textual
├── buildMessage.ts           # Renderização final dos textos
├── Editor.tsx                # Edição, prévia e cópia
├── buildMessage.test.ts      # Testes da saída para todos os modelos
├── Editor.test.tsx           # Testes da interação do editor
└── formatWhatsApp.test.ts    # Segmentação da formatação do WhatsApp
```

**Structure Decision**: Manter a feature no módulo existente `src/tools/whatsapp-messages/`. A implementação deve reutilizar o catálogo, os campos e o mecanismo de renderização existentes, evitando criar um subsistema ou contrato público novo.

## Constitution Check (Post-Design)

**Gate pós-design**: PASS — o design mantém o módulo existente, não adiciona dependências ou camadas e prevê testes focados nos comportamentos alterados. Nenhum artefato de contrato externo é necessário.

## Complexity Tracking

Não há violações a justificar.
