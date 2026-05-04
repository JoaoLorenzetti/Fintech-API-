# 💸 Fintech API

> A production-ready RESTful API simulating a digital wallet system with real-time fund transfers, JWT authentication, and ACID-compliant transactions.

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

## ✨ Features

- 🔐 **JWT Authentication** — Secure register/login with bcrypt password hashing
- 💼 **Digital Wallet** — Automatic wallet creation upon user registration
- 💸 **Fund Transfers** — ACID-compliant transfers with rollback on failure
- 🛡️ **Input Validation** — Request validation with Zod schemas
- 📄 **Swagger Docs** — Interactive API documentation at `/api-docs`
- 🧪 **Unit Tests** — Jest test suite with mocked Prisma layer
- 📦 **Clean Architecture** — Separated Controllers, Services, and Routes

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 20+ |
| Language | TypeScript 5.3 |
| Framework | Express.js |
| ORM | Prisma 5 |
| Database | PostgreSQL |
| Auth | JWT + bcryptjs |
| Validation | Zod |
| Testing | Jest + ts-jest |
| Docs | Swagger / OpenAPI 3.0 |

---

## 🚀 Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL running locally or via Docker
- npm or yarn

### 1. Clone the repository

```bash
git clone https://github.com/JoaoLorenzetti/Fintech-API-.git
cd fintech-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

```bash
cp .env.example .env
# Edit .env with your DATABASE_URL and JWT_SECRET
```

### 4. Run database migrations

```bash
npm run prisma:migrate
```

### 5. Start the server

```bash
# Development (with hot reload)
npm run dev

# Production
npm run build && npm start
```

The API will be running at `http://localhost:3000` 🎉

---

## 📚 API Endpoints

### Auth

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/v1/auth/register` | Register new user | ❌ |
| POST | `/api/v1/auth/login` | Login and get token | ❌ |

### Wallet

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/v1/wallet/balance` | Get current balance | ✅ |
| POST | `/api/v1/wallet/deposit` | Deposit funds | ✅ |
| POST | `/api/v1/wallet/transfer` | Transfer to another user | ✅ |
| GET | `/api/v1/wallet/transactions` | Get transaction history | ✅ |

> Full interactive docs available at [`/api-docs`](https://fintech-api-production-b9cc.up.railway.app/api-docs)

---

## 🔒 How ACID Transactions Work Here

When a transfer is made, the following steps happen inside a **single database transaction**:

1. Deduct the amount from the sender's wallet
2. Check that the sender's balance didn't go negative (double-check inside the tx)
3. Credit the amount to the receiver's wallet
4. Create a `Transaction` record with status `COMPLETED`

If **any** step fails, Prisma automatically **rolls back** all changes — ensuring no money is lost or duplicated.

```typescript
const transaction = await prisma.$transaction(async (tx) => {
  // 1. Deduct from sender (with balance check)
  // 2. Credit to receiver
  // 3. Record transaction
  // If anything throws → full rollback ✅
});
```

---

## 🧪 Running Tests

```bash
# Run all tests
npm test

# With coverage report
npm test -- --coverage
```

---

## 📁 Project Structure

```
fintech-api/
├── prisma/
│   └── schema.prisma         # Database models (User, Wallet, Transaction)
├── src/
│   ├── config/
│   │   ├── database.ts       # Prisma client instance
│   │   └── swagger.ts        # Swagger/OpenAPI config
│   ├── controllers/
│   │   ├── auth.controller.ts
│   │   └── wallet.controller.ts
│   ├── middlewares/
│   │   ├── auth.middleware.ts         # JWT verification
│   │   └── errorHandler.middleware.ts # Centralized error handling
│   ├── routes/
│   │   ├── auth.routes.ts
│   │   └── wallet.routes.ts
│   ├── services/
│   │   ├── auth.service.ts    # Business logic for auth
│   │   └── wallet.service.ts  # Business logic + ACID transfers
│   ├── utils/
│   │   └── AppError.ts        # Custom error class
│   ├── app.ts                 # Express app setup
│   └── index.ts               # Server entry point
├── tests/
│   ├── auth.service.test.ts
│   └── wallet.service.test.ts
├── .env.example
├── jest.config.js
├── tsconfig.json
└── package.json
```

---

## 📌 What I Learned / Applied

- **ACID transactions** with Prisma's `$transaction` to ensure data consistency
- **JWT authentication** with token-based stateless auth
- **Layered architecture** separating concerns between controllers and services
- **Centralized error handling** with a custom `AppError` class
- **Input validation** using Zod schemas for all endpoints
- **Unit testing** with Jest and mocking the Prisma client
- **API documentation** with Swagger/OpenAPI 3.0

---

## 📄 License

MIT — feel free to use this project as a portfolio piece or learning reference.