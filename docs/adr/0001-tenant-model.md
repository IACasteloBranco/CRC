# ADR-0001: Modelo de tenant

- Estado: Aceita
- Data: 2026-11-30
- Fase relacionada: CRC-01

## Contexto

A primeira POC será usada pela equipe interna de uma empresa. A equipe precisa conectar várias contas de Instagram e WhatsApp Business. O produto poderá atender outras empresas no futuro.

## Decisão

Usar um tenant por empresa e incluir `tenant_id` em todos os dados que pertencem a um tenant. Associar usuários a tenants por `tenant_memberships`. A POC opera com um tenant interno, vários usuários e várias contas por canal. A interface não oferece gestão de várias empresas.

## Consequências

- Consultas e alterações devem validar a associação do usuário ao tenant no servidor.
- Conexões e eventos pertencem a exatamente um tenant.
- Testes usam um tenant fictício adicional para provar que o isolamento funciona.
- A interface multiempresa, convites e acesso para clientes ficam fora da POC.
- A fundação CRC-01 implementa `Tenant` e `TenantMembership`; ainda não há tabelas de conexões ou eventos.
- A resolução atual bloqueia usuários sem associação e não escolhe arbitrariamente entre várias associações. A seleção de tenant permanece pendente até existir uma interface multiempresa.
- Os testes unitário e de integração cobrem ausência de associação, associação única e associação ambígua. Os dois testes de integração passaram no PostgreSQL local.

## Alternativas consideradas

- Associar todos os dados diretamente a usuários. Rejeitada porque dificulta o compartilhamento futuro de um tenant entre usuários.
- Construir agora uma interface multiempresa. Rejeitada porque a POC atende apenas a equipe interna.

## Substitui

Nenhum.
