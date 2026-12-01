# CRC: Fase 1

## Conexão, ingestão e monitoramento de canais

| Campo | Definição |
| --- | --- |
| Versão | 1.2 |
| Componente | CRC Ingestion Service |
| Natureza | Prova de conceito interna |
| Status | Escopo funcional fechado; CRC-01 validada localmente; push direto para `main` pendente, sem PR por instrução do usuário |
| Banco | PostgreSQL local |
| Origem Git | `https://github.com/IACasteloBranco/CRC.git` |

## 1. Objetivo

Receber mensagens privadas de várias contas próprias de Instagram profissional e WhatsApp Business, normalizar os dados e exibi-los em um Event Monitor.

A POC atende inicialmente uma empresa, representada por um tenant. Vários usuários internos podem entrar nesse tenant. Cada tenant pode ter várias contas conectadas, inclusive várias contas do mesmo canal.

O sistema só recebe mensagens nesta fase. Não envia respostas, classifica leads nem depende da Jeev ou do Base44.

## 2. Decisões de escopo

| Decisão | Definição |
| --- | --- |
| Uso inicial | Interno pela equipe da empresa |
| Tenants na operação da POC | Um tenant interno |
| Preparação para escala | `tenant_id` obrigatório nas entidades e dados pertencentes a um tenant |
| Usuários | Vários usuários associados a um tenant por meio de associação de membros |
| Canais | Instagram profissional e WhatsApp Business |
| Contas | Várias contas por tenant e por canal |
| Direção | Somente mensagens recebidas |
| Integração | APIs oficiais da Meta, a validar durante a implementação |
| Atualização | Webhooks contínuos |
| Retenção do payload original | 7 dias |
| Retenção recomendada dos eventos normalizados | 30 dias |
| Retenção recomendada dos logs técnicos | 30 dias, sem payload, mensagem ou credencial |
| Telas principais | 3 |
| Jeev e Base44 | Fora do escopo |

Não haverá cadastro ou seletor de empresas nesta POC. A conexão de uma conta associa essa conta ao tenant interno ativo. O modelo não inclui convites ou gestão avançada de empresas clientes.

## 3. Stack local recomendada

| Parte | Escolha |
| --- | --- |
| Aplicação web e endpoints HTTP | Next.js App Router com TypeScript |
| Banco local | PostgreSQL via Docker Compose |
| Acesso ao banco e migrações | Prisma ORM 7 |
| Autenticação | Better Auth com e-mail e senha |
| Processamento assíncrono | Processo worker em TypeScript, usando registros pendentes no PostgreSQL |
| Atualização do monitor | Polling curto, sem WebSocket na POC |

A aplicação web, o endpoint de webhook e o worker ficam no mesmo repositório. O worker processa eventos persistidos no banco. O webhook só confirma o recebimento depois de gravar o evento de forma durável. Assim, uma falha no normalizador não descarta o evento.

O usuário inicial será criado por seed ou configuração administrativa. O cadastro público fica desativado na POC. A recuperação de senha local pode usar um SMTP de desenvolvimento, como Mailpit.

O PostgreSQL local é suficiente para desenvolver a aplicação e executar testes de integração. Para receber webhooks reais, o endpoint precisará estar acessível pela Meta por uma URL HTTPS. Essa conexão será validada numa etapa própria e não bloqueia a fundação local.

Prisma ORM 7 é a versão escolhida por estar estável na documentação consultada; a versão 8 aparece como release candidate. Referências: [Next.js Route Handlers](https://nextjs.org/docs/app/getting-started/route-handlers), [Prisma ORM com PostgreSQL](https://www.prisma.io/docs/orm/v7/core-concepts/supported-databases/postgresql), [Better Auth com e-mail e senha](https://better-auth.com/docs/authentication/email-password).

## 4. Telas e fluxos

### Tela 1: autenticação

- Login por e-mail e senha.
- Recuperação de senha.
- Logout e gerenciamento de sessão.
- Sem cadastro público de usuário.

### Tela 2: contas conectadas

- Listar contas de Instagram e números de WhatsApp vinculados ao tenant.
- Filtrar por canal, conta e status.
- Adicionar, reconectar e desconectar cada conta separadamente.
- Exibir nome ou identificador amigável, canal, status e última atividade.
- Exibir o motivo da falha quando uma conta precisar de reconexão.
- Não exibir tokens, chaves ou identificadores secretos.

O fluxo de adição seleciona Instagram ou WhatsApp, autoriza pelo fluxo oficial da Meta, identifica a conta escolhida, configura os eventos e confirma a conexão. O usuário não copia tokens nem IDs técnicos.

### Tela 3: Event Monitor

- Mostrar totais de recebidos, processados, pendentes, ignorados e com erro.
- Mostrar distribuição por canal e por conta.
- Atualizar a lista sem recarregar a página.
- Filtrar por conta, canal, período e status.
- Abrir o payload original durante os sete dias de retenção.
- Abrir o evento normalizado durante os 30 dias de retenção.
- Exibir detalhes técnicos de falha sem expor credenciais.

## 5. Requisitos funcionais

### Usuários e tenants

- Permitir login, logout e recuperação de senha para usuários internos.
- Associar usuários ao tenant por uma tabela de associação.
- Criar o tenant inicial por seed ou configuração de instalação.
- Validar no servidor que cada consulta e alteração pertence a um tenant autorizado.
- Incluir `tenant_id` nos registros pertencentes a um tenant.

### Conexões

- Conectar contas profissionais de Instagram e números de WhatsApp Business.
- Permitir várias contas do mesmo canal no mesmo tenant.
- Identificar a conta autorizada e associá-la ao tenant.
- Guardar credenciais apenas no backend e protegê-las.
- Configurar assinaturas de eventos sem exigir IDs técnicos do usuário.
- Mostrar estado conectado, pendente, reconectar, erro ou desconectado.
- Permitir reconectar e desconectar uma conta individual.

### Ingestão e normalização

- Expor endpoints HTTPS para webhooks.
- Validar a autenticidade de cada webhook.
- Gravar o payload original antes de confirmar o recebimento.
- Identificar canal, conta e tenant de origem.
- Processar o evento de forma assíncrona e permitir reprocessamento.
- Deduplicar mensagens por conexão e identificador externo da mensagem.
- Normalizar mensagens sem depender de IA.
- Preservar metadados e referências de mídia fornecidos pela API.
- Não interromper o serviço quando chegar um evento desconhecido ou fora do escopo.
- Excluir payloads após sete dias.

### Monitoramento

- Exibir totais consistentes e stream atualizado automaticamente.
- Filtrar por conta, canal, período e status.
- Consultar payload bruto e evento normalizado dentro de seus prazos de retenção.
- Exibir o estado e os detalhes da última falha de processamento.
- Mostrar a última atividade de cada conta conectada.

## 6. Mensagens incluídas e excluídas

| Tipo | Instagram | WhatsApp Business |
| --- | --- | --- |
| Texto recebido | Incluído | Incluído |
| Imagem recebida | Incluída | Incluída |
| Áudio recebido | Quando a API fornecer o evento | Incluído quando fornecido pela API |
| Vídeo recebido | Quando a API fornecer o evento | Incluído quando fornecido pela API |
| Documento recebido | Quando a API fornecer o evento | Incluído quando fornecido pela API |
| Resposta a story via Direct | Incluída | Não aplicável |
| Mensagem enviada pela empresa | Excluída | Excluída |
| Status de entrega e leitura | Excluído | Excluído |
| Comentário público | Excluído | Não aplicável |
| Curtida ou reação | Excluída | Excluída |

O sistema não baixa mídia permanentemente, não transcreve áudio e não usa OCR nesta fase. Para mídia, guarda apenas o tipo e as referências disponíveis. Os tipos e campos efetivamente recebidos serão confirmados na integração com a Meta.

## 7. Modelo de dados

| Entidade | Responsabilidade |
| --- | --- |
| `tenants` | Empresa que possui os dados e as conexões |
| `users` | Usuários autenticados |
| `tenant_memberships` | Associação e papel do usuário no tenant |
| `channel_connections` | Contas autorizadas e estado de cada conexão |
| `raw_events` | Payload original temporário, com estado de processamento |
| `interaction_events` | Mensagens normalizadas para consumo futuro |

`channel_connections`, `raw_events` e `interaction_events` devem conter `tenant_id`. As chaves e consultas devem manter os registros relacionados no mesmo tenant. Na POC haverá um tenant operacional. Testes podem criar um segundo tenant fictício para comprovar o isolamento, sem expor gestão multiempresa na interface.

Cada conexão tem um canal e um identificador externo da conta. Uma empresa pode conectar várias contas de Instagram, várias contas de WhatsApp ou ambas. Desconectar uma conta não desconecta as outras.

## 8. Contrato de evento normalizado

O serviço produz mensagens independentes do formato original do canal.

```json
{
  "schema_version": "1.0",
  "id": "evt_001",
  "tenant_id": "ten_001",
  "connection_id": "conn_001",
  "channel": "instagram",
  "event_type": "message.received",
  "external_message_id": "mid_123",
  "direction": "inbound",
  "contact": {
    "external_id": "user_123",
    "name": null
  },
  "message": {
    "type": "text",
    "content": "Gostaria de conhecer os serviços.",
    "attachments": []
  },
  "occurred_at": "2026-11-30T17:00:00Z",
  "received_at": "2026-11-30T17:00:01Z",
  "normalized_at": "2026-11-30T17:00:02Z"
}
```

O contrato não inclui classificação comercial, avaliação de interesse, pontuação de lead ou interpretação de IA.

## 9. Estados e regras

### Estados da conexão

| Estado | Significado |
| --- | --- |
| Conectado | Autorização válida e eventos configurados |
| Pendente | Fluxo de autorização ainda não terminou |
| Reconectar | Autorização expirou, foi revogada ou deixou de ser válida |
| Erro | Falha técnica identificada |
| Desconectado | Usuário desativou a conexão |

A ausência de mensagens não caracteriza erro.

### Estados do evento

| Estado | Significado |
| --- | --- |
| Recebido | Autenticado e persistido, aguardando processamento |
| Processando | Worker está normalizando o evento |
| Processado | Evento normalizado e salvo |
| Erro | Processamento falhou e pode ser reexecutado |
| Ignorado | Evento válido, mas fora do escopo da POC |

Eventos ignorados não ficam pendentes. Um erro do worker não apaga o payload persistido. Reprocessar a mesma mensagem não cria uma segunda interação normalizada.

### Regras de negócio

- Um tenant pode ter vários usuários e várias conexões.
- Cada conexão pertence a um único tenant.
- Cada evento pertence ao tenant e à conexão de origem.
- Um usuário só acessa tenants aos quais está associado.
- Apenas mensagens recebidas geram `interaction_events` nesta fase.
- A CRC não envia mensagens aos clientes.
- A indisponibilidade do normalizador não impede a persistência do webhook.
- Eventos desconhecidos ou excluídos do escopo são marcados como ignorados.
- A normalização não depende de IA.

## 10. Requisitos não funcionais

- Use HTTPS nos endpoints externos.
- Valide autenticação e autorização no servidor.
- Proteja credenciais da Meta e nunca as inclua nos logs.
- Confirme o webhook somente após persistência durável.
- Use deduplicação e reprocessamento idempotente.
- Exclua payloads brutos após sete dias.
- Exclua eventos normalizados após 30 dias, como padrão inicial.
- Exclua logs técnicos após 30 dias. Não grave payloads, conteúdo de mensagem ou tokens nesses logs.
- Atualize o monitor sem recarga manual.
- Use cinco segundos como meta inicial entre a chegada ao webhook e a exibição no monitor, em condições normais. Validar essa meta na homologação.

Antes de processar conversas reais além da validação controlada, registrar a política interna de tratamento e acesso aos dados.

## 11. Critérios de aceite

A POC será homologada com contas próprias reais, após a equipe conseguir:

### Autenticação e tenant

- Entrar com dois usuários internos associados ao mesmo tenant.
- Encerrar a sessão e recuperar uma senha.
- Bloquear acesso sem autenticação.
- Provar com um tenant fictício de teste que um usuário não lê dados de outro tenant.

### Contas

- Conectar duas contas de Instagram e dois números de WhatsApp, quando as permissões permitirem.
- Exibir cada conta como uma conexão independente.
- Receber eventos simultâneos de contas distintas e atribuí-los à conexão correta.
- Reconectar e desconectar uma conta sem alterar as demais.
- Identificar uma autorização inválida ou revogada.

### Eventos

- Receber mensagens reais dos dois canais.
- Persistir o payload original antes de confirmar o webhook.
- Rejeitar webhook com assinatura inválida.
- Normalizar mensagens dos dois canais no mesmo contrato.
- Preservar referências de mídia fornecidas pela API.
- Evitar duplicação e reprocessar uma falha simulada.
- Marcar eventos fora do escopo como ignorados.

### Monitor e retenção

- Exibir totais, filtros por conta, canal, período e estado, payload bruto, evento normalizado e falhas.
- Atualizar o stream sem recarga manual.
- Excluir payloads com mais de sete dias.
- Excluir dados normalizados e logs conforme os prazos definidos.
- Não enviar mensagens aos clientes.

### Homologação inicial

| Medida | Meta inicial |
| --- | --- |
| Duração contínua | 7 dias |
| Mensagens válidas de teste | Pelo menos 100 |
| Perda em testes controlados | 0 |
| Interações duplicadas | 0 |
| Acesso cruzado entre tenants | 0 |
| Reprocessamento de falha simulada | Obrigatório |
| Mensagens enviadas pela CRC | 0 |

Esses números medem a homologação da POC. Não definem limites de operação do produto.

## 12. Fora do escopo

- Cadastro e administração de várias empresas pela interface.
- Convites ou gestão avançada de colaboradores.
- Acesso de clientes externos.
- Avaliação ou classificação de leads.
- Integração com Jeev ou Base44.
- Gestão de atendimento, pipeline ou responsáveis.
- Lembretes, automações e agentes.
- Envio de mensagens.
- Importação de histórico anterior à conexão.
- Identificação do mesmo cliente entre canais.
- Download permanente, transcrição de áudio ou OCR.
- Outros canais além do Instagram e WhatsApp Business.

## 13. Ordem de implementação

1. **Fundação local:** repositório, aplicação Next.js, PostgreSQL, migrações, tenant inicial e autenticação.
2. **Contas:** modelo de conexões e interface para listar estados. Iniciar a validação técnica dos fluxos oficiais da Meta nesta etapa.
3. **Gateway de ingestão:** endpoint, validação do webhook, persistência durável e deduplicação.
4. **Normalização:** worker, estados, reprocessamento e contrato `InteractionEvent`.
5. **Event Monitor:** totais, filtros, atualização periódica e detalhes do evento.
6. **Homologação:** várias contas por canal, isolamento por tenant, retenção, falhas e metas de latência.

## 14. Pendências externas e recomendações

| Ponto | Tratamento |
| --- | --- |
| Permissões e configuração da aplicação Meta | Validar durante a etapa de contas; não bloqueia a fundação local |
| URL HTTPS pública para webhooks | Configurar quando iniciar os testes reais de webhook |
| Disponibilidade de cada tipo de mensagem | Confirmar com eventos reais da API durante a homologação |
| Política de acesso e tratamento de conversas | Registrar antes de ampliar a validação com dados reais |
| Infraestrutura de produção | Fora da decisão local; escolher depois que a POC passar pela homologação |

## 15. Estado da implementação CRC-01

A fundação local já contém a aplicação Next.js, a configuração de PostgreSQL em Docker Compose, o schema e a migração do Prisma, a autenticação interna, as telas de login e recuperação de senha, o seed do tenant e administrador e a rota protegida `/inicio`. O modelo associa usuários e tenants por `tenant_memberships`. A resolução do tenant distingue usuário sem associação, usuário com uma associação e usuário com várias associações.

O cadastro público está desativado. O envio de recuperação de senha usa o Mailpit local. O tenant inicial e o primeiro administrador são definidos pelas variáveis `INITIAL_ADMIN_*`.

O PostgreSQL e o Mailpit foram iniciados pelo Docker Compose. A migração `20261130183000_crc_foundation` foi aplicada e uma execução posterior confirmou que o schema estava sincronizado. O seed passou duas vezes. `npm run test:db` passou com dois testes e `npm test` passou com quatro. Também passaram geração e validação do schema Prisma, TypeScript, lint, auditoria de dependências sem vulnerabilidades e build de produção.

O fluxo local foi percorrido com um banco vazio. O usuário provisionado entrou, a página `/inicio` mostrou o tenant interno e a página não entregou conteúdo privado sem sessão. A solicitação de recuperação gerou e-mail no Mailpit. O link abriu a tela de redefinição, a alteração de senha passou e o login funcionou novamente. A CRC-01 ainda aguarda commit, push e PR no GitHub. A aplicação Meta e os webhooks reais serão validados na CRC-02.

Ainda não existem tabelas de conexão, eventos brutos ou eventos normalizados. Essas entidades serão criadas nas fases de conexões, ingestão e normalização, com `tenant_id` obrigatório. A fase atual prepara a associação de tenant sem antecipar esses modelos.

## Resultado esperado

Uma aplicação local que atende vários usuários do tenant interno, conecta várias contas de Instagram e WhatsApp, recebe mensagens continuamente e as exibe em um contrato unificado. A base de dados já separa registros por `tenant_id`, mas a POC não implementa administração de clientes externos.
