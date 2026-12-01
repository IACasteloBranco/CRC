# ADR-0002: Stack local da POC

- Estado: Aceita
- Data: 2026-11-30
- Fase relacionada: CRC-01

## Contexto

A POC precisa de autenticação, interface web, endpoints HTTP para webhooks, persistência durável e processamento assíncrono. O desenvolvimento inicial será local.

## Decisão

- Next.js App Router com TypeScript para a aplicação web e endpoints HTTP.
- PostgreSQL local via Docker Compose.
- Prisma ORM 7 para acesso ao banco e migrações.
- Better Auth para sessões e autenticação por e-mail e senha.
- Um worker separado, no mesmo repositório, processa eventos persistidos no PostgreSQL.
- O monitor usa polling. A POC não terá WebSocket.

## Consequências

- A aplicação e o banco podem ser desenvolvidos sem uma plataforma de hospedagem.
- O webhook real precisará de uma URL HTTPS pública durante a integração com a Meta.
- A tabela de eventos persistidos também fornece o trabalho pendente para o worker. Não será introduzido um broker separado na POC.
- Usuários internos serão provisionados de forma controlada. Não haverá cadastro público.
- A base CRC-01 usa Next.js 16 com TypeScript, Prisma ORM 7 e Better Auth; Docker Compose define PostgreSQL e Mailpit para desenvolvimento local.
- A migração, o seed, os testes de integração com PostgreSQL, o fluxo de autenticação e o build de produção passaram no ambiente local. A integração real com a Meta ainda não foi testada e pertence à CRC-02.

## Alternativas consideradas

- Banco diferente de PostgreSQL. Rejeitado porque o projeto definiu PostgreSQL local.
- Broker de mensagens separado. Adiado porque o volume da POC não justifica mais um serviço.
- WebSocket para atualização do monitor. Adiado; polling atende ao requisito inicial sem manter outra conexão de infraestrutura.

## Substitui

Nenhum.
