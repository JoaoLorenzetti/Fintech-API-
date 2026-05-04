# 💸 Fintech API

> API RESTful de carteira digital com transferências em tempo real, autenticação JWT e transações ACID — desenvolvida com Node.js, TypeScript e Prisma.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue?logo=typescript)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-green?logo=node.js)](https://nodejs.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.10-teal?logo=prisma)](https://www.prisma.io/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue?logo=postgresql)](https://www.postgresql.org/)
[![Deploy](https://img.shields.io/badge/deploy-railway-blueviolet?logo=railway)](https://fintech-api-production-b9cc.up.railway.app)

---

## 🔗 Links

| | |
|---|---|
| 🚀 **API em produção** | https://fintech-api-production-b9cc.up.railway.app |
| 📚 **Documentação Swagger** | https://fintech-api-production-b9cc.up.railway.app/api-docs |
| 💻 **Repositório** | https://github.com/JoaoLorenzetti/Fintech-API- |

---

## ✨ Funcionalidades

- 🔐 **Autenticação JWT** — Cadastro e login seguros com senha criptografada via bcrypt
- 💼 **Carteira Digital** — Criação automática de carteira ao registrar um usuário
- 💸 **Transferências** — Transferências com garantia ACID e rollback automático em caso de falha
- 🛡️ **Validação de Dados** — Validação de todas as requisições com Zod
- 📄 **Documentação Swagger** — Documentação interativa disponível em `/api-docs`
- 🧪 **Testes Unitários** — Testes com Jest e mock da camada do Prisma
- 📦 **Arquitetura em Camadas** — Controllers, Services e Routes separados por responsabilidade

---

## 🛠️ Tecnologias Utilizadas

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js 20+ |
| Linguagem | TypeScript 5.3 |
| Framework | Express.js |
| ORM | Prisma 5 |
| Banco de Dados | PostgreSQL |
| Autenticação | JWT + bcryptjs |
| Validação | Zod |
| Testes | Jest + ts-jest |
| Documentação | Swagger / OpenAPI 3.0 |

---

## 🚀 Como Rodar Localmente

### Pré-requisitos

- Node.js 20+
- PostgreSQL rodando localmente ou via Docker
- npm ou yarn

### 1. Clone o repositório

```bash
git clone https://github.com/JoaoLorenzetti/Fintech-API-.git
cd fintech-api
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure as variáveis de ambiente

```bash
cp .env.example .env
# Edite o .env com sua DATABASE_URL e JWT_SECRET
```

### 4. Execute as migrations do banco

```bash
npm run prisma:migrate
```

### 5. Inicie o servidor

```bash
# Desenvolvimento (com hot reload)
npm run dev

# Produção
npm run build && npm start
```

A API estará disponível em `http://localhost:3000` 🎉

---

## 📚 Endpoints

### Autenticação

| Método | Endpoint | Descrição | Auth |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Cadastrar novo usuário | ❌ |
| POST | `/api/v1/auth/login` | Login e obter token JWT | ❌ |

### Carteira

| Método | Endpoint | Descrição | Auth |
|---|---|---|---|
| GET | `/api/v1/wallet/balance` | Consultar saldo | ✅ |
| POST | `/api/v1/wallet/deposit` | Depositar fundos | ✅ |
| POST | `/api/v1/wallet/transfer` | Transferir para outro usuário | ✅ |
| GET | `/api/v1/wallet/transactions` | Histórico de transações | ✅ |

> Documentação interativa completa disponível em [`/api-docs`](https://fintech-api-production-b9cc.up.railway.app/api-docs)

---

## 🔒 Como Funcionam as Transações ACID

Ao realizar uma transferência, os seguintes passos acontecem dentro de uma **única transação no banco**:

1. Debita o valor da carteira do remetente
2. Verifica novamente se o saldo não ficou negativo (proteção contra concorrência)
3. Credita o valor na carteira do destinatário
4. Registra a transação com status `COMPLETED`

Se **qualquer** etapa falhar, o Prisma faz **rollback automático** de tudo — nenhum valor é perdido ou duplicado.

```typescript
const transacao = await prisma.$transaction(async (tx) => {
  // 1. Débito do remetente (com verificação de saldo)
  // 2. Crédito ao destinatário
  // 3. Registro da transação
  // Se qualquer erro ocorrer → rollback total ✅
});
```

---

## 🧪 Rodando os Testes

```bash
# Rodar todos os testes
npm test

# Com relatório de cobertura
npm test -- --coverage
```

---

## 📁 Estrutura do Projeto

```
fintech-api/
├── prisma/
│   └── schema.prisma         # Modelos do banco (User, Wallet, Transaction)
├── src/
│   ├── config/
│   │   ├── database.ts       # Instância do Prisma Client
│   │   └── swagger.ts        # Configuração do Swagger/OpenAPI
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── wallet.controller.ts
│   ├── middlewares/
│   │   ├── auth.middleware.ts         # Verificação do token JWT
│   │   └── errorHandler.middleware.ts # Tratamento centralizado de erros
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── wallet.routes.ts
│   ├── services/
│   │   ├── auth.service.ts    # Regras de negócio de autenticação
│   │   └── wallet.service.ts  # Regras de negócio + transferências ACID
│   ├── utils/
│   │   └── AppError.ts        # Classe de erro customizada
│   ├── app.ts                 # Configuração do Express
│   └── index.ts               # Ponto de entrada do servidor
├── tests/
│   ├── auth.service.test.ts
│   └── wallet.service.test.ts
├── .env.example
├── jest.config.js
├── tsconfig.json
└── package.json
```

---

## 📌 O que Aprendi e Apliquei

- **Transações ACID** com o `$transaction` do Prisma para garantir consistência financeira
- **Autenticação JWT** com auth stateless baseada em token
- **Arquitetura em camadas** separando responsabilidades entre Controllers e Services
- **Tratamento centralizado de erros** com a classe `AppError`
- **Validação de entrada** com schemas Zod em todos os endpoints
- **Testes unitários** com Jest e mock do Prisma Client
- **Documentação de API** com Swagger/OpenAPI 3.0

---

## 📄 Licença

MIT — sinta-se à vontade para usar como referência de estudo ou portfólio.
