# Research: Estrutura das Mensagens WhatsApp

## Decisões

### Reutilizar o módulo de mensagens existente

- **Decision**: Realizar a padronização dentro de `src/tools/whatsapp-messages/`, usando o catálogo de `models.ts`/`lineModels.ts` e a saída montada em `buildMessage.ts`.
- **Rationale**: O projeto já concentra no módulo a edição, geração, prévia, persistência e cópia das mensagens. Isso cobre o requisito sem criar uma nova camada.
- **Alternatives considered**: Criar um novo módulo ou serviço para mensagens; rejeitado por duplicar a responsabilidade já atendida pelo módulo.

### Unificar a estrutura sem uniformizar o conteúdo específico

- **Decision**: Manter os textos e campos próprios de cada finalidade, organizando-os com os mesmos blocos editoriais quando aplicáveis.
- **Rationale**: Os modelos existentes incluem convites, transmissão ao vivo, avisos, eventos, aniversariantes, boas-vindas e dezenas de temas ministeriais. Forçar todos a usar os mesmos detalhes de evento deixaria mensagens inadequadas.
- **Alternatives considered**: Copiar literalmente o convite de Culto Jovem para todos os modelos; rejeitado porque o exemplo serve como referência de tom e organização, não como conteúdo factual universal.

### Preservar formato colável e controles atuais

- **Decision**: Preservar a saída em texto simples com marcação do WhatsApp, alternância de emojis e prévia/cópia existentes.
- **Rationale**: Esses comportamentos fazem parte do fluxo atual de criação e não estão dentro do pedido de mudança editorial.
- **Alternatives considered**: Alterar a forma de copiar ou persistir mensagens; sem necessidade identificada nesta feature.

### Omitir informação não fornecida

- **Decision**: A saída final não deve apresentar dados desconhecidos como conteúdo preenchido nem deixar campos vazios aparentes.
- **Rationale**: A especificação exige não inventar fatos e manter a mensagem natural com informação incompleta. O comportamento de placeholders atual precisa ser levado em conta durante a implementação.
- **Alternatives considered**: Manter sempre placeholders no texto final; rejeitado porque pode ser confundido com informação real ao copiar a mensagem.

## Contexto técnico identificado

- O editor utiliza React e mantém catálogo editável em `models.ts`.
- `lineModels.ts` fornece um grande conjunto de modelos declarativos com campos e texto.
- `buildMessage.ts` ainda possui ramos específicos para seis modelos sem `template`.
- A prévia é construída a partir de `buildMessage`; salvar e copiar partem do texto produzido por esse mesmo caminho.
- Não há API pública nem integração externa específica desta feature, portanto não se propõe contrato em `contracts/`.

## Questões pendentes

Nenhuma questão técnica impede o planejamento. Os canais oficiais e a assinatura devem seguir as informações já presentes nos modelos e no padrão institucional; não devem ser adicionados dados de contato não configurados no projeto.
