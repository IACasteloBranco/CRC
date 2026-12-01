# CRC

CRC é a Central de Relacionamento com o Cliente. A fase atual implementa a fundação local, o tenant interno e o acesso dos usuários.

## Requisitos

- Node.js 24 ou superior.
- Docker Desktop com o serviço iniciado.
- npm.

## Iniciar localmente

1. Copie `.env.example` para `.env`.
2. Gere um segredo para `BETTER_AUTH_SECRET` com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.
3. Defina `INITIAL_ADMIN_EMAIL` e `INITIAL_ADMIN_PASSWORD` no `.env`. Use uma senha com pelo menos oito caracteres.
4. Inicie o PostgreSQL e o Mailpit com `docker compose up -d postgres mailpit`.
5. Instale os pacotes com `npm install`.
6. Gere o cliente e aplique a primeira migração com `npm run db:generate` e `npm run db:migrate -- --name crc_foundation`.
7. Crie o tenant e o primeiro usuário com `npm run db:seed`.
8. Inicie a aplicação com `npm run dev` e abra `http://localhost:3000`.

O seed é idempotente. Ele cria o tenant interno e associa o usuário informado como administrador. O cadastro público permanece desativado.

O Mailpit recebe mensagens locais de recuperação de senha. Consulte a caixa de entrada em `http://localhost:8025`.

## Verificações

```sh
npm run test
npm run typecheck
npm run lint
npm run build
```

Os testes de integração usam o PostgreSQL local. Inicie os serviços antes de executá-los.
