# StockFlow

**Sistema web de controle de estoque desenvolvido com React, TypeScript, Node.js, Express e PostgreSQL.**

O StockFlow é uma aplicação fullstack criada para gerenciar produtos e movimentações de estoque de forma organizada e segura.

O projeto permite cadastrar produtos, registrar entradas e saídas, consultar o histórico de movimentações e acompanhar indicadores de estoque por meio de um dashboard.

Foi desenvolvido com foco na consolidação de conceitos de desenvolvimento fullstack, APIs REST, autenticação, persistência de dados, regras de negócio e testes automatizados.

## Funcionalidades

### Autenticação e usuários

- Cadastro de usuários.
- Login com autenticação JWT.
- Proteção de rotas que exigem autenticação.
- Consulta dos dados do usuário autenticado.
- Isolamento dos dados por usuário.

### Gestão de produtos

- Cadastro de produtos com nome, SKU e estoque mínimo.
- Listagem e consulta de produtos.
- Edição de informações dos produtos.
- Inativação de produtos.
- Validação de SKU único por usuário.
- Bloqueio de alterações indevidas na quantidade de estoque.

### Movimentações de estoque

- Registro de entradas (`IN`).
- Registro de saídas (`OUT`).
- Validação de estoque disponível antes de uma saída.
- Histórico das movimentações por produto.
- Bloqueio de movimentações em produtos inativos.
- Atualização do estoque por meio de transações PostgreSQL.
- Rollback em caso de falha.
- Controle de concorrência para evitar inconsistências em movimentações simultâneas.

### Dashboard

- Quantidade de produtos ativos.
- Quantidade de produtos inativos.
- Quantidade de produtos com estoque baixo.
- Total de unidades em estoque dos produtos ativos.
- Listagem de produtos que atingiram o estoque mínimo.

## Tecnologias utilizadas

| Camada         | Tecnologias                                        |
| -------------- | -------------------------------------------------- |
| Frontend       | React, TypeScript, Vite, React Router, CSS Modules |
| Backend        | Node.js, Express, TypeScript                       |
| Banco de dados | PostgreSQL                                         |
| Ambiente       | Docker e Docker Compose                            |
| Autenticação   | JWT e bcrypt                                       |
| Validação      | Zod                                                |
| Testes         | Node.js Test Runner e Supertest                    |
| Integração     | API REST e Fetch API                               |

## Arquitetura

O projeto está dividido em frontend e backend, com o PostgreSQL executado localmente em um container Docker.

```text
stockflow/
├── backend/
│   ├── sql/
│   │   ├── 001_create_tables.sql
│   │   └── 002_test_integrity.sql
│   └── src/
│       ├── config/
│       ├── controller/
│       ├── errors/
│       ├── middlewares/
│       ├── schemas/
│       ├── services/
│       ├── tests/
│       ├── app.ts
│       └── server.ts
├── frontend/
│   └── src/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       ├── pages/
│       ├── services/
│       └── types/
├── .env.example
├── .gitignore
└── docker-compose.yml
```

### Backend

- **Controllers:** recebem as requisições HTTP e encaminham as operações.
- **Services:** concentram as regras de negócio e o acesso aos dados.
- **Schemas:** validam os dados recebidos pela API.
- **Middlewares:** executam verificações de autenticação, limitação de requisições e tratamento de erros.
- **Config:** centraliza a conexão com o PostgreSQL.

### Frontend

- **Pages:** representam as páginas da aplicação.
- **Components:** agrupam elementos reutilizáveis da interface.
- **Services:** realizam a comunicação com a API.
- **Contexts e hooks:** organizam o estado de autenticação e seu compartilhamento.

## Segurança e integridade dos dados

O StockFlow implementa mecanismos de proteção e consistência, incluindo:

- Armazenamento de senhas de usuários com hash bcrypt.
- Autenticação baseada em JWT.
- Restrição de operações ao usuário autenticado.
- Validação de dados com Zod.
- Consultas SQL parametrizadas.
- Restrição da porta do PostgreSQL ao localhost no ambiente Docker.
- Configuração explícita da origem permitida pelo CORS.
- Variáveis de ambiente para credenciais e configurações sensíveis.
- Transações PostgreSQL para movimentações de estoque.
- Bloqueio de registros com `SELECT FOR UPDATE` para controlar operações concorrentes.
- Restrições de integridade no banco de dados.

O CORS complementa a configuração da API, mas não substitui a autenticação e a autorização.

## Como executar o projeto localmente

### Pré-requisitos

É necessário possuir:

- Node.js e npm.
- Docker com Docker Compose.
- Git.

Os comandos abaixo usam PowerShell, mas o projeto pode ser executado em outros ambientes com comandos equivalentes.

### 1. Clonar o repositório

```bash
git clone URL_DO_REPOSITORIO
cd stockflow
```

Substitua `URL_DO_REPOSITORIO` pelo endereço do repositório no GitHub.

### 2. Configurar as variáveis de ambiente

Na raiz do projeto, copie o arquivo de exemplo:

```powershell
Copy-Item .env.example .env
```

Abra o `.env` gerado e configure uma senha forte para o PostgreSQL:

```dotenv
POSTGRES_PASSWORD=SUA_SENHA_FORTE
```

Em seguida, configure o backend:

```powershell
Copy-Item .\backend\.env.example .\backend\.env
```

No arquivo `backend/.env`, configure:

```dotenv
PORT=3000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://stockflow:SUA_SENHA_FORTE@localhost:5433/stockflow
JWT_SECRET=SUA_CHAVE_JWT_FORTE
```

A senha da `DATABASE_URL` deve ser igual à definida em `POSTGRES_PASSWORD` no arquivo `.env` da raiz.

Para gerar uma chave JWT aleatória, você pode utilizar:

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Configure também o frontend:

```powershell
Copy-Item .\frontend\.env.example .\frontend\.env
```

O arquivo `frontend/.env` deverá conter:

```dotenv
VITE_API_URL=http://localhost:3000
```

**Importante:** os arquivos `.env` contêm configurações locais e não devem ser publicados no Git.

### 3. Iniciar o PostgreSQL

Na raiz do projeto, execute:

```powershell
docker compose up -d postgres
```

Verifique o container:

```powershell
docker compose ps
```

Aguarde até que o PostgreSQL esteja saudável (`healthy`).

A configuração local utiliza a porta `5433` do computador, associada à porta `5432` do container.

### 4. Criar as tabelas do banco

Em uma instalação nova, o PostgreSQL ainda não possui as tabelas da aplicação.

Copie o script de criação:

```powershell
docker cp .\backend\sql\001_create_tables.sql stockflow-postgres:/tmp/001_create_tables.sql
```

Execute-o dentro do container:

```powershell
docker compose exec -T postgres psql -U stockflow -d stockflow -v ON_ERROR_STOP=1 -f /tmp/001_create_tables.sql
```

Esse script cria as tabelas `users`, `products` e `stock_movements`, além das restrições e dos índices necessários.

**Execute esse procedimento apenas na inicialização de um banco vazio.** O script não foi preparado para recriar tabelas já existentes.

O arquivo `002_test_integrity.sql` é destinado a verificações de integridade e não faz parte da inicialização normal.

### 5. Instalar e iniciar o backend

Abra um terminal e execute:

```powershell
cd backend
npm ci
npm run dev
```

A API ficará disponível em:

```text
http://localhost:3000
```

Para verificar a conexão com o banco:

```text
http://localhost:3000/health/db
```

### 6. Instalar e iniciar o frontend

Abra outro terminal, a partir da raiz do projeto:

```powershell
cd frontend
npm ci
npm run dev
```

Acesse o endereço local informado pelo Vite, normalmente:

```text
http://localhost:5173
```

Com o frontend, o backend e o PostgreSQL em funcionamento, a aplicação estará disponível para utilização.

## Testes automatizados

O backend possui **38 testes automatizados**, abrangendo autenticação, gerenciamento de produtos, movimentações e integridade do estoque.

Entre os cenários testados estão:

- Cadastro e login de usuários.
- Tokens válidos, inválidos e ausentes.
- Limitação de tentativas de login.
- Validação de dados e tratamento de erros.
- Isolamento dos produtos por usuário.
- Restrições de edição e inativação.
- Entradas e saídas de estoque.
- Bloqueio por estoque insuficiente.
- Histórico de movimentações.
- Rollback quando ocorre falha na gravação.
- Controle de movimentações concorrentes.

### Preparar o banco de testes

Os testes de integração utilizam um banco separado, chamado `stockflow_test`.

Com o PostgreSQL em execução, crie esse banco:

```powershell
docker compose exec -T postgres psql -U stockflow -d postgres -c "CREATE DATABASE stockflow_test;"
```

Copie o script de criação das tabelas, caso ainda não esteja no container:

```powershell
docker cp .\backend\sql\001_create_tables.sql stockflow-postgres:/tmp/001_create_tables.sql
```

Execute o script no banco de testes:

```powershell
docker compose exec -T postgres psql -U stockflow -d stockflow_test -v ON_ERROR_STOP=1 -f /tmp/001_create_tables.sql
```

Crie o arquivo `backend/.env.test` a partir do exemplo:

```powershell
Copy-Item .\backend\.env.example .\backend\.env.test
```

Configure as variáveis, utilizando sua própria senha e chave JWT:

```dotenv
NODE_ENV=test
PORT=3000
FRONTEND_URL=http://localhost:5173
DATABASE_URL=postgresql://stockflow:SUA_SENHA_FORTE@localhost:5433/stockflow_test
JWT_SECRET=SUA_CHAVE_JWT_FORTE
```

O banco de testes deve permanecer separado do banco principal, pois os testes criam e modificam registros durante sua execução.

### Executar os testes

Na pasta `backend`:

```powershell
npm test
```

Para verificar os tipos e gerar o build:

```powershell
npm run typecheck
npm run build
```

Na pasta `frontend`, execute:

```powershell
npm run lint
npm run build
```

## Regras de negócio principais

- Cada usuário acessa apenas seus próprios produtos.
- O SKU deve ser único por usuário.
- O estoque não pode assumir valores negativos.
- A quantidade de estoque é modificada pelas movimentações, não pela edição comum de produtos.
- Produtos inativos não podem receber novas movimentações.
- Uma saída não pode ultrapassar a quantidade disponível.
- O estoque mínimo é utilizado para identificar produtos que precisam de reposição.
- As operações de estoque utilizam transações para preservar a consistência dos dados.

## Objetivo do projeto

O StockFlow foi desenvolvido como projeto de portfólio para consolidar conhecimentos em desenvolvimento fullstack, especialmente integração entre frontend e backend, autenticação, regras de negócio, modelagem de dados, transações SQL, segurança e testes automatizados.

O foco foi construir uma aplicação funcional, organizada e com regras de negócio verificáveis, utilizando tecnologias comuns ao desenvolvimento web moderno.
