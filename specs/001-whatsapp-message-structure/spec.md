# Feature Specification: Estrutura das Mensagens WhatsApp

**Feature Branch**: `[001-whatsapp-message-structure]`

**Created**: 2026-12-09

**Status**: Draft

**Input**: User description: "Eu quero que TODAS as mensagens dos modelos do whatsapp sigam uma estrutura parecida com o texto abaixo" followed by an example invitation for a church youth worship service.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Gerar mensagens com uma estrutura consistente (Priority: P1)

Como pessoa que cria mensagens pelos modelos de WhatsApp, quero que todos os modelos organizem o conteúdo em uma estrutura editorial comum, para que as mensagens sejam acolhedoras, completas e reconhecíveis como comunicações da igreja.

**Why this priority**: A consistência entre todos os modelos é o objetivo central do pedido e deve funcionar independentemente do tipo de comunicação.

**Independent Test**: Gerar uma mensagem a partir de cada modelo disponível e comparar o resultado com os blocos comuns definidos para o formato.

**Acceptance Scenarios**:

1. **Given** qualquer modelo de mensagem de WhatsApp disponível, **When** a pessoa gera uma mensagem, **Then** o texto apresenta um título em destaque, saudação e conteúdo principal em tom acolhedor.
2. **Given** uma mensagem cujo assunto envolve uma atividade ou evento, **When** a pessoa gera o texto, **Then** os dados aplicáveis de data, horário e local aparecem em bloco fácil de localizar.
3. **Given** uma mensagem gerada, **When** a pessoa revisa seu encerramento, **Then** encontra uma conclusão apropriada, assinatura institucional e os canais oficiais de comunicação.

### User Story 2 - Adaptar a estrutura ao assunto da mensagem (Priority: P2)

Como pessoa que cria mensagens de diferentes tipos, quero que cada modelo adapte os blocos ao assunto e às informações disponíveis, para que a estrutura comum não produza conteúdo irrelevante ou inventado.

**Why this priority**: Os modelos podem tratar de assuntos além de convites a eventos; a adaptação mantém a mensagem útil sem perder consistência.

**Independent Test**: Gerar mensagens de evento, aviso e conteúdo sem data ou local, e confirmar que os blocos aplicáveis são usados sem criar informações ausentes.

**Acceptance Scenarios**:

1. **Given** um modelo de aviso sem evento, **When** a mensagem é gerada, **Then** data, horário e local não são apresentados como campos vazios nem inventados.
2. **Given** um modelo com informações incompletas de evento, **When** a mensagem é gerada, **Then** somente as informações fornecidas aparecem e o texto continua compreensível.

### Edge Cases

- O modelo não possui dados de data, horário ou local: omitir os dados ausentes sem deixar marcadores ou espaços vazios.
- O modelo não possui nomes de convidados ou ministérios: manter a mensagem natural sem inventar pessoas ou organizações.
- A mensagem tem limite de espaço ou conteúdo breve: preservar a informação principal e os blocos institucionais essenciais, evitando repetição.
- O assunto não é um convite: usar chamada ou conclusão apropriada ao assunto em vez de forçar linguagem de convite.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Todos os modelos de mensagens para WhatsApp MUST seguir uma estrutura editorial comum, com título, saudação, conteúdo principal e encerramento.
- **FR-002**: As mensagens MUST usar linguagem acolhedora e apropriada à comunicação da Igreja Adventista do Sétimo Dia — Belém SP.
- **FR-003**: Quando aplicáveis e fornecidas, informações práticas como data, horário e local MUST aparecer de forma destacada e fácil de localizar.
- **FR-004**: As mensagens MUST incluir uma conclusão coerente com seu objetivo, como convite, orientação ou incentivo à participação.
- **FR-005**: As mensagens MUST terminar com assinatura institucional e canais oficiais de comunicação conforme o padrão fornecido no exemplo.
- **FR-006**: Os modelos MUST omitir informações não aplicáveis ou não fornecidas, sem inventar nomes, datas, horários, locais ou outros fatos.
- **FR-007**: A estrutura MUST permitir adaptações ao assunto de cada modelo sem exigir que toda mensagem contenha informações específicas de eventos.
- **FR-008**: A formatação MUST manter separação visual entre título, saudação, parágrafos, informações práticas e assinatura para facilitar leitura no WhatsApp.

### Key Entities *(include if feature involves data)*

- **Modelo de mensagem WhatsApp**: Um formato selecionável que orienta a criação de uma mensagem para uma finalidade de comunicação.
- **Mensagem**: O texto resultante, composto por conteúdo contextual, informações fornecidas e blocos editoriais comuns.
- **Informações de comunicação**: Dados contextuais como assunto, data, horário, local, participantes, ministério e chamada para ação, quando aplicáveis.
- **Canais institucionais**: Identificação da igreja e seus perfis ou endereços oficiais usados no encerramento.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 100% dos modelos disponíveis para WhatsApp produzem mensagens com título, saudação, conteúdo principal e encerramento identificáveis.
- **SC-002**: Em 100% das mensagens de evento com dados fornecidos, data, horário e local aplicáveis podem ser encontrados rapidamente e sem ambiguidade.
- **SC-003**: Em uma revisão de mensagens geradas, 0 informações factuais ausentes dos dados de entrada são inventadas.
- **SC-004**: Pelo menos 9 de 10 pessoas revisoras conseguem reconhecer a finalidade da mensagem e localizar suas informações principais na primeira leitura.

## Assumptions

- A mudança se aplica a todos os modelos existentes destinados a gerar mensagens para WhatsApp.
- O exemplo define o tom e a organização desejados; seu texto específico, detalhes do evento e datas não devem ser copiados para outras mensagens.
- O padrão de assinatura e canais oficiais é o informado no exemplo; a mensagem deve adaptar ou omitir blocos quando um canal não estiver disponível no contexto do modelo.
- Cada modelo já fornece ou permite informar o conteúdo específico necessário à sua finalidade.
