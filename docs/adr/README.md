# Architecture decision records

Esta pasta registra decisões técnicas que afetam mais de uma fase, o modelo de dados, a segurança ou a operação da CRC.

## Como registrar uma decisão

1. Copie [`0000-template.md`](0000-template.md) para o próximo número e um nome curto, por exemplo `0004-webhook-processing.md`.
2. Marque a decisão como `Proposta`, `Aceita`, `Rejeitada` ou `Substituída`.
3. Descreva o contexto, a decisão, as consequências e as alternativas consideradas.
4. Atualize o ADR quando a decisão mudar. Preserve o registro anterior e indique qual ADR o substituiu.
5. Inclua as alterações de ADR no mesmo PR da fase que motivou a decisão.

## Índice

| ADR | Decisão | Estado |
| --- | --- | --- |
| [0001](0001-tenant-model.md) | Um tenant operacional, preparado para isolamento por `tenant_id` | Aceita |
| [0002](0002-local-stack.md) | Stack local da POC | Aceita |
| [0003](0003-data-retention.md) | Prazos de retenção da POC | Aceita |
