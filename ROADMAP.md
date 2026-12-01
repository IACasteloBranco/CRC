# CRC roadmap

Roadmap da POC da CRC. Cada fase deve terminar com um resultado executável e evidência de aceite antes de avançar. Os IDs abaixo são referências internas do roadmap, não números de PR já criados.

## Estado atual

- [x] Repositório Git inicializado, `main` enviada e branch `crc-01-foundation` enviada.
- [x] `origin` configurado para `https://github.com/IACasteloBranco/CRC.git`.
- [x] Escopo funcional registrado em [`docs/CRC-Fase-1.md`](docs/CRC-Fase-1.md).
- [x] Pasta de ADRs e decisões iniciais registradas em [`docs/adr/`](docs/adr/README.md).
- [x] Fundação de aplicação, autenticação e tenant implementada na branch `crc-01-foundation`.
- [x] PostgreSQL local iniciado; migração, seed e testes locais verificados.
- [x] Instalação local com banco vazio verificada.
- [x] Commit `6bef07a` criado na branch `crc-01-foundation`.
- [ ] Enviar a implementação diretamente para `main`.

## Dependências entre fases

```text
CRC-01 Fundação local ──┬──> CRC-03 Conexões ──> CRC-04 Ingestão ──> CRC-05 Normalização
                        │                                                │
CRC-02 Prova Meta ──────┘                                                v
                                                               CRC-06 Event Monitor
                                                                        │
                                                                        v
                                                               CRC-07 Homologação
                                                                        │
                                                                        v
                                                               CRC-08 Piloto publicado
```

`CRC-02` pode ocorrer em paralelo com `CRC-01`. O resultado da prova da Meta precisa estar disponível antes de concluir `CRC-03`. As demais fases dependem da anterior indicada no diagrama.

## Fluxo obrigatório de cada fase

Trabalhe em uma fase por vez. Não comece a fase seguinte sem uma nova ordem explícita do usuário. Cada fase termina com testes aprovados, documentação atualizada e uma entrega no GitHub.

1. Defina o escopo e os critérios de aceite da tarefa da fase.
2. Implemente o código para atender esses critérios.
3. Escreva testes para o comportamento implementado e execute-os.
4. Se algum teste falhar, corrija o problema e execute os testes novamente. Repita até passarem.
5. Prepare um relatório com objetivo, comportamento entregue, arquivos alterados, testes e comandos executados, resultados, decisões novas ou alteradas e riscos em aberto.
6. Passe o relatório ao subagente responsável pela documentação para atualizar este roadmap, a especificação funcional e os ADRs afetados.
7. Revise a documentação atualizada junto com o código.
8. Faça commit na branch da fase, envie-a ao GitHub e abra um PR para `main` com o ID da fase no título.
9. Depois que o PR for integrado, marque a fase como concluída e registre o link do PR abaixo. Pare e aguarde a ordem para iniciar outra fase.

**Exceção da CRC-01:** o usuário instruiu o envio direto para `main`, sem PR. Essa instrução substitui os passos 8 e 9 somente nesta fase. O push direto ainda está pendente.

| Fase | Testes aprovados | Branch enviada | PR integrado | Documentação atualizada | Estado |
| --- | --- | --- | --- | --- | --- |
| CRC-01 | Unitários e integração aprovados | `crc-01-foundation` enviada | Sem PR por instrução do usuário; push direto pendente | Atualizada, revisão concluída | Implementação concluída; envio a `main` pendente |
| CRC-02 | — | — | — | — | Não iniciada |
| CRC-03 | — | — | — | — | Não iniciada |
| CRC-04 | — | — | — | — | Não iniciada |
| CRC-05 | — | — | — | — | Não iniciada |
| CRC-06 | — | — | — | — | Não iniciada |
| CRC-07 | — | — | — | — | Não iniciada |
| CRC-08 | — | — | — | — | Não iniciada |

Registre decisões que afetem outras fases, dados, segurança ou operação como ADR em [`docs/adr/`](docs/adr/README.md). Atualize ADRs existentes quando uma decisão mudar; não reescreva decisões aceitas sem registrar a substituição.

## Fases

### CRC-01. Fundação local

**Status:** Implementação e validação local concluídas; push direto para `main` pendente<br>
**Dependências:** Nenhuma<br>
**Entrega GitHub:** Direto para `main`, sem PR, por instrução do usuário

**Entrega:** Aplicação local executável, PostgreSQL, autenticação interna e isolamento por tenant.

- [x] Criar aplicação Next.js com TypeScript.
- [x] Adicionar PostgreSQL local via Docker Compose e Prisma ORM 7.
- [x] Criar migração para usuários de autenticação, `tenants` e `tenant_memberships`; entidades de negócio tenant-scoped entram nas fases que as criarem.
- [x] Criar seed idempotente para o tenant interno e o primeiro usuário administrativo.
- [x] Configurar Better Auth para login interno e recuperação de senha.
- [x] Desativar cadastro público; provisionar usuários da POC pelo seed controlado.
- [x] Documentar os passos de início local no README.
- [x] Criar login, recuperação de senha, redefinição de senha e página protegida `/inicio`.
- [x] Resolver acesso sem associação, com uma associação e com múltiplas associações sem escolher tenant arbitrariamente.
- [x] Subir PostgreSQL, aplicar migração e seed e verificar o fluxo local com banco vazio.
- [x] Executar `npm run test:db` com PostgreSQL ativo.
- [x] Validar login, recuperação de senha, redefinição e acesso ao tenant local.
- [ ] Enviar o commit da fase diretamente para `main`, sem PR.

**Verificações executadas:** `docker compose up -d postgres mailpit` iniciou os serviços e ambos ficaram saudáveis. `npm run db:migrate -- --name crc_foundation` aplicou a migração `20261130183000_crc_foundation`; uma segunda execução informou que o schema estava sincronizado. `npm run db:seed` passou duas vezes. `npm run test:db` passou com 2 testes. `npm test` passou com 4 testes. Também passaram `npm run db:generate`, `npm exec prisma validate`, `npm run typecheck`, `npm run lint`, `npm audit --omit=dev` (0 vulnerabilidades) e `npm run build`.

O teste HTTP confirmou que o login funciona com o usuário provisionado, `/inicio` mostra o tenant após autenticação e não entrega conteúdo privado sem sessão. A resposta sem sessão transmite uma tela de carregamento e o marcador de redirecionamento do Next.js. O Mailpit recebeu o e-mail de recuperação; o link abriu `/redefinir-senha`, a redefinição passou e o login continuou funcionando. A aplicação Meta e os webhooks reais ainda não foram configurados; essa validação pertence à CRC-02.

**Concluir quando:** uma instalação limpa sobe a aplicação e o banco; um usuário interno entra; requisições sem sessão são bloqueadas; consultas usam a associação do usuário ao tenant.

**Verificação:** iniciar do zero seguindo o README; autenticar; tentar ler dados sem sessão e com um tenant sem associação. Os resultados locais estão registrados nesta seção.

### CRC-02. Prova de integração com a Meta

**Status:** Não iniciada<br>
**Dependências:** Nenhuma; pode rodar em paralelo com CRC-01<br>
**PR de referência:** CRC-02

**Entrega:** Prova técnica que documenta o caminho de autorização e os eventos disponíveis para contas próprias de Instagram e WhatsApp Business.

- [ ] Configurar uma aplicação de desenvolvimento da Meta.
- [ ] Validar autorização de uma conta de Instagram profissional.
- [ ] Validar autorização de um número WhatsApp Business.
- [ ] Confirmar como cada conta e assinatura de webhook são identificadas.
- [ ] Registrar permissões, limitações, passos manuais e dependências de aprovação.
- [ ] Confirmar a viabilidade de conectar várias contas por canal.

**Concluir quando:** um evento de mensagem de cada canal chega a um endpoint HTTPS de teste e pode ser associado à conta correta, ou uma limitação concreta fica registrada com seu impacto.

**Verificação:** executar o fluxo com contas controladas e anexar exemplos sanitizados de autorização e webhook. Não incluir tokens ou dados pessoais nos artefatos do PR.

### CRC-03. Conexões de canais

**Status:** Não iniciada<br>
**Dependências:** CRC-01 e resultado viável de CRC-02<br>
**PR de referência:** CRC-03

**Entrega:** Tela de contas conectadas, com várias contas independentes por canal e tenant.

- [ ] Implementar autorização oficial da Meta no backend.
- [ ] Identificar a conta autorizada e salvar sua conexão no tenant ativo.
- [ ] Proteger tokens no backend e impedir sua exposição em respostas ou logs.
- [ ] Configurar assinaturas de webhook para cada conexão.
- [ ] Exibir conta, canal, estado e última atividade.
- [ ] Implementar adicionar, desconectar e reconectar uma conta sem alterar as demais.
- [ ] Exibir falhas de autorização com uma ação de reconexão.

**Concluir quando:** pelo menos duas contas de cada canal podem coexistir, se as permissões permitirem; cada conexão tem estado independente; o usuário não precisa copiar tokens ou IDs técnicos.

**Verificação:** conectar e desconectar contas distintas; conferir persistência e isolamento pelo tenant; revisar respostas HTTP e logs para confirmar que não expõem credenciais.

### CRC-04. Gateway de ingestão

**Status:** Não iniciada<br>
**Dependências:** CRC-03<br>
**PR de referência:** CRC-04

**Entrega:** Endpoints de webhook que validam, persistem e identificam eventos antes de confirmar recebimento.

- [ ] Implementar endpoints HTTPS para os webhooks dos dois canais.
- [ ] Validar assinatura e origem da requisição.
- [ ] Associar evento à conexão e ao `tenant_id` corretos.
- [ ] Persistir o payload original antes de confirmar o webhook.
- [ ] Deduplicar reentregas sem criar interações duplicadas.
- [ ] Marcar eventos fora do escopo como ignorados.
- [ ] Registrar atividade da conta e horário de recebimento.

**Concluir quando:** webhook válido é persistido antes da confirmação; webhook inválido é rejeitado; reentrega não duplica o evento; falha posterior não apaga o payload; evento desconhecido não trava a ingestão.

**Verificação:** executar cenários de assinatura válida e inválida, reentrega, falha do banco e evento desconhecido. Guardar IDs e estados observados no PR.

### CRC-05. Normalização e worker

**Status:** Não iniciada<br>
**Dependências:** CRC-04<br>
**PR de referência:** CRC-05

**Entrega:** Worker em TypeScript que converte eventos recebidos para `InteractionEvent` v1.0.

- [ ] Implementar processamento assíncrono a partir dos eventos persistidos no PostgreSQL.
- [ ] Usar estados `recebido`, `processando`, `processado`, `erro` e `ignorado`.
- [ ] Normalizar mensagens de texto e metadados de mídia disponíveis.
- [ ] Padronizar canal, conta, tenant, direção e timestamps.
- [ ] Implementar deduplicação por conexão e identificador externo da mensagem.
- [ ] Permitir reprocessar falhas sem duplicar resultados.
- [ ] Não usar IA, baixar mídia permanentemente ou enviar mensagens.

**Concluir quando:** mensagens equivalentes do Instagram e WhatsApp seguem o mesmo contrato; uma falha pode ser reprocessada; reentrega não produz uma segunda interação.

**Verificação:** processar exemplos sanitizados dos dois canais, conteúdo com mídia, payload inválido, evento fora do escopo e reprocessamento após falha.

### CRC-06. Event Monitor

**Status:** Não iniciada<br>
**Dependências:** CRC-04 e CRC-05<br>
**PR de referência:** CRC-06

**Entrega:** Tela de operação com totais, stream atualizado e detalhes dos eventos.

- [ ] Exibir recebidos, processados, pendentes, ignorados e erros.
- [ ] Filtrar por conta, canal, período e estado.
- [ ] Atualizar a lista sem recarga manual, usando polling.
- [ ] Abrir payload original dentro da retenção de sete dias.
- [ ] Abrir evento normalizado dentro da retenção de 30 dias.
- [ ] Exibir falhas e última atividade de cada conta.
- [ ] Ocultar tokens, segredos e dados não necessários à operação.

**Concluir quando:** os totais correspondem aos eventos persistidos; os filtros isolam a conta e o canal corretos; um evento novo aparece sem recarregar a página.

**Verificação:** gerar eventos de várias contas e conferir filtros, estados, detalhes e atualização do stream no navegador.

### CRC-07. Retenção e homologação

**Status:** Não iniciada<br>
**Dependências:** CRC-03, CRC-04, CRC-05 e CRC-06<br>
**PR de referência:** CRC-07

**Entrega:** POC validada com contas próprias reais e rotinas automáticas de retenção.

- [ ] Excluir payloads originais após sete dias.
- [ ] Excluir eventos normalizados após 30 dias.
- [ ] Excluir logs técnicos após 30 dias; não registrar mensagens, payloads ou credenciais.
- [ ] Validar acesso de dois usuários internos no mesmo tenant.
- [ ] Usar um tenant fictício de teste para verificar bloqueio de acesso cruzado.
- [ ] Homologar pelo menos duas contas de Instagram e dois números de WhatsApp, se disponíveis.
- [ ] Rodar validação contínua por sete dias com pelo menos 100 mensagens controladas.
- [ ] Confirmar zero perda controlada, zero duplicação e zero envio de mensagens.
- [ ] Medir chegada ao monitor e comparar com a meta inicial de cinco segundos.

**Concluir quando:** a retenção executa automaticamente; os critérios de acesso, duplicação, reprocessamento e não envio passam; limitações da Meta ficam registradas; os resultados de duração e volume ficam anexados.

**Verificação:** acompanhar os sete dias com contagem de eventos recebidos e exibidos, falhas, duplicatas e tempos de chegada. Homologar falha simulada e reprocessamento.

### CRC-08. Piloto publicado

**Status:** Não iniciada<br>
**Dependências:** CRC-07 e decisão de infraestrutura<br>
**PR de referência:** CRC-08

**Entrega:** Aplicação publicada para uso interno controlado.

- [ ] Escolher hospedagem e ambiente PostgreSQL de produção.
- [ ] Configurar domínio HTTPS e URL estável para webhooks.
- [ ] Configurar segredos fora do código e do Git.
- [ ] Configurar backups e ensaiar restauração.
- [ ] Configurar logs técnicos, alertas de falha e acompanhamento da retenção.
- [ ] Fazer deploy e repetir os cenários críticos com contas próprias.
- [ ] Documentar rollback e responsáveis pela operação.

**Concluir quando:** a equipe acessa a aplicação publicada; os webhooks de produção chegam; backup, restauração, logs e retenção foram verificados; existe um procedimento de rollback.

**Verificação:** percorrer um evento real de cada canal até o monitor; restaurar um backup em ambiente controlado; confirmar que segredos não aparecem no repositório nem nos logs.

## Itens fora deste roadmap

- Cadastro e autoatendimento para empresas clientes.
- Gestão de várias empresas na interface.
- Convites e papéis avançados.
- Avaliação de leads, IA ou automações.
- Resposta ou envio de mensagens.
- Jeev, Base44 e canais além de Instagram e WhatsApp Business.

## Decisões que podem bloquear fases

| Decisão ou risco | Fase afetada | Tratamento |
| --- | --- | --- |
| Permissões ou limitações da Meta | CRC-02 e CRC-03 | Fazer a prova antes de fechar o fluxo de conexão |
| Disponibilidade de várias contas por canal | CRC-02 e CRC-03 | Registrar a limitação e adaptar a homologação sem remover suporte multi-conta do modelo |
| Hospedagem de produção | CRC-08 | Adiar escolha até a POC local passar pela homologação |
| Política de dados reais | CRC-07 e CRC-08 | Registrar acesso e tratamento antes do piloto |
