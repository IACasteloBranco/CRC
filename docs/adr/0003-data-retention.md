# ADR-0003: Retenção de dados da POC

- Estado: Aceita
- Data: 2026-11-30
- Fase relacionada: CRC-07

## Contexto

O monitor precisa mostrar eventos recentes e permitir depuração. Payloads e mensagens podem conter dados pessoais, então a retenção deve ter prazo definido.

## Decisão

- Excluir payloads originais após 7 dias.
- Excluir eventos normalizados após 30 dias.
- Excluir logs técnicos após 30 dias.
- Não gravar conteúdo de mensagem, payloads ou credenciais nos logs técnicos.

## Consequências

- A aplicação precisa executar e monitorar rotinas de exclusão.
- Após sete dias, o payload original deixa de estar disponível para consulta e reprocessamento.
- Eventos normalizados ficam disponíveis por mais tempo que os payloads brutos.
- O prazo de 30 dias é o padrão inicial da POC e deve ser revisto se a finalidade ou o uso mudar.

## Alternativas consideradas

- Manter payloads sem prazo de expiração. Rejeitada porque aumenta a retenção de conteúdo sem necessidade para a POC.
- Usar o mesmo prazo para payloads, eventos e logs. Rejeitada porque cada tipo de dado atende a uma necessidade operacional diferente.

## Substitui

Nenhum.
