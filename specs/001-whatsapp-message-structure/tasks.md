---

description: "Task list for standardizing WhatsApp message models"
---

# Tasks: Estrutura das Mensagens WhatsApp

**Input**: Design documents from `specs/001-whatsapp-message-structure/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [quickstart.md](quickstart.md)

**Tests**: Incluídos porque o `AGENTS.md` do projeto exige TDD para mudanças de comportamento.

**Organization**: Tarefas agrupadas por história para implementação e validação independente.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparação do projeto.

Nenhuma tarefa de setup: o aplicativo e o módulo de mensagens já existem.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infraestrutura compartilhada que deve anteceder as histórias.

Nenhuma tarefa foundational: as histórias usam o catálogo e o gerador atuais, sem dependências compartilhadas novas.

---

## Phase 3: User Story 1 - Gerar mensagens com uma estrutura consistente (Priority: P1) 🎯 MVP

**Goal**: Todos os modelos geram mensagens com título, saudação, conteúdo, informações práticas quando aplicáveis, conclusão e assinatura institucional com canais oficiais.

**Independent Test**: Gerar uma mensagem de cada modelo e confirmar que os blocos comuns aparecem, os dados específicos do modelo continuam presentes e a opção de emojis não altera o conteúdo.

### Tests for User Story 1

> Escrever primeiro e confirmar que os testes falham antes de implementar.

- [X] T001 [P] [US1] Atualizar `src/tools/whatsapp-messages/buildMessage.test.ts` para verificar a estrutura e o encerramento institucional nos modelos declarativos e nos seis modelos legados.
- [X] T002 [P] [US1] Atualizar `src/tools/whatsapp-messages/Editor.test.tsx` para verificar que a prévia e o texto copiado refletem a estrutura gerada pelo modelo selecionado.

### Implementation for User Story 1

- [X] T003 [P] [US1] Reorganizar os textos de todos os modelos declarativos em `src/tools/whatsapp-messages/lineModels.ts` para incluir título, saudação, conteúdo contextual, informações aplicáveis e conclusão em tom acolhedor.
- [X] T004 [P] [US1] Ajustar os modelos legados e a composição da assinatura institucional com canais oficiais em `src/tools/whatsapp-messages/buildMessage.ts`, preservando os campos e a opção de emojis.

**Checkpoint**: Todos os modelos disponíveis podem ser gerados e revisados independentemente, com a estrutura editorial comum.

---

## Phase 4: User Story 2 - Adaptar a estrutura ao assunto da mensagem (Priority: P2)

**Goal**: Os modelos omitem informações não aplicáveis ou não preenchidas sem deixar lacunas, placeholders ou fatos inventados.

**Independent Test**: Gerar aviso e convite com campos opcionais vazios ou incompletos; confirmar que o texto continua natural e só apresenta dados fornecidos.

### Tests for User Story 2

> Escrever primeiro e confirmar que os testes falham antes de implementar.

- [X] T005 [US2] Acrescentar casos em `src/tools/whatsapp-messages/buildMessage.test.ts` para campos vazios, listas sem itens e informações incompletas em modelos declarativos e legados.

### Implementation for User Story 2

- [X] T006 [P] [US2] Ajustar `src/tools/whatsapp-messages/buildMessage.ts` para omitir linhas e blocos dependentes de campos vazios e remover placeholders do texto final sem alterar a prévia dos campos editáveis.
- [X] T007 [P] [US2] Revisar os textos de `src/tools/whatsapp-messages/lineModels.ts` para garantir que trechos dependentes de dados sejam condicionais e que nenhum texto presuma fatos não fornecidos.

**Checkpoint**: Mensagens com dados ausentes permanecem completas e naturais, sem valores inventados ou marcadores vazios.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Validar o fluxo completo e a cobertura da mudança.

- [X] T008 Executar os cenários documentados em `specs/001-whatsapp-message-structure/quickstart.md` e confirmar que os resultados esperados são atendidos.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Não requer trabalho; projeto e módulo já estão configurados.
- **Foundational (Phase 2)**: Não requer trabalho; não há infraestrutura compartilhada nova.
- **User Stories**: US1 precede US2 porque ambas alteram o gerador comum e US2 refina sua regra de omissão.
- **Polish (Phase 5)**: Depende da conclusão das duas histórias desejadas.

### User Story Dependencies

- **US1 (P1)**: Pode iniciar imediatamente. É o MVP e cobre a consistência de todos os modelos.
- **US2 (P2)**: Inicia após US1; adiciona o comportamento para campos ausentes e conteúdo dependente.

### Within Each User Story

- Escrever e verificar testes antes de alterar a implementação, conforme o TDD do projeto.
- Em US1, T001 e T002 podem ser trabalhadas em paralelo porque alteram arquivos de teste diferentes; T003 e T004 podem ser trabalhadas em paralelo depois que os testes falharem.
- Em US2, T005 precede T006 e T007. T006 e T007 alteram arquivos diferentes e podem ser paralelizadas após os testes falharem.

## Parallel Example: User Story 1

```text
Depois de confirmar a falha dos testes:
T003 — ajustar os textos dos modelos em src/tools/whatsapp-messages/lineModels.ts
T004 — ajustar os modelos legados em src/tools/whatsapp-messages/buildMessage.ts
```

## Implementation Strategy

### MVP First (User Story 1)

1. Escrever os testes de geração e editor de T001 e T002 e confirmar que falham pelo conteúdo atual.
2. Atualizar os modelos declarativos e legados com T003 e T004.
3. Validar a geração de todos os modelos e os fluxos de prévia e cópia.
4. Entregar US1 como incremento utilizável.

### Incremental Delivery

1. Concluir US1 para obter estrutura e assinatura consistentes em todos os modelos.
2. Concluir US2 para omitir campos ausentes e trechos dependentes.
3. Executar os cenários de [quickstart.md](quickstart.md) após ambas as histórias.

## Notes

- `[P]` identifica tarefas em arquivos diferentes, sem dependências pendentes.
- `[US1]` e `[US2]` ligam cada tarefa à história correspondente da especificação.
- Toda tarefa de implementação informa o caminho exato do arquivo.
- Não há contratos externos nem alterações em persistência previstas.
