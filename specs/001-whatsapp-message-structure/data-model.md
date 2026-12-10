# Data Model: Estrutura das Mensagens WhatsApp

## Modelo de mensagem

Representa um tipo de comunicação selecionável no editor.

| Campo | Tipo conceitual | Regras relevantes |
|---|---|---|
| tipo | Identificador | Único no catálogo; seleciona os campos e o conteúdo do modelo |
| nome | Texto | Identifica o modelo para a pessoa usuária |
| descrição | Texto | Resume a finalidade do modelo |
| campos | Lista de campo de mensagem | Contém somente dados apropriados à finalidade |
| modelo textual | Texto estruturado, opcional | Organiza os blocos editoriais e referencia campos do modelo |

## Campo de mensagem

Representa uma informação que a pessoa pode preencher para gerar uma mensagem.

| Campo | Tipo conceitual | Regras relevantes |
|---|---|---|
| chave | Identificador | Relaciona o campo ao conteúdo textual |
| rótulo | Texto | Nome compreensível no editor |
| valor inicial | Texto | Pode fornecer conteúdo inicial editável |
| instrução | Texto opcional | Explica o conteúdo esperado quando necessário |
| marcador de preenchimento | Texto opcional | Orienta o preenchimento na interface; não deve virar fato na mensagem final se não informado |

## Dados da mensagem

Conjunto de valores preenchidos para uma instância de um modelo.

- Cada valor pertence a um campo do modelo selecionado.
- Campos podem estar vazios ou ausentes; a geração deve omitir seus dados e as partes dependentes deles.
- O conteúdo de um modelo não pode presumir nomes, datas, horários, locais, valores ou contatos que não estejam disponíveis nos dados.

## Mensagem gerada

Texto final pronto para revisão e cópia no WhatsApp.

- Mantém blocos editoriais comuns: título, saudação, conteúdo, dados práticos aplicáveis, conclusão e assinatura institucional.
- Blocos particulares (por exemplo, inscrição, transmissão ou lista de nomes) permanecem condicionais à finalidade e aos dados do modelo.
- Conserva a formatação reconhecida pelo WhatsApp, incluindo negrito e itálico, e a opção existente de incluir emojis.
- Não contém campos vazios, placeholders desconhecidos nem fatos que não tenham sido fornecidos.

## Relações

```text
Modelo de mensagem 1 ─── N Campos de mensagem
Modelo de mensagem 1 ─── N Conjuntos de dados preenchidos
Conjunto de dados 1 ─── 1 Mensagem gerada
```

## Estados

Não há ciclo de vida persistido específico. O editor mantém o modelo selecionado, valores editados e preferências de apresentação localmente; a mensagem é recalculada para exibição e cópia.
