# 🍣 Sistema de Cardápio Japonês - SaaS Multi-Tenant

> **Sistema completo de cardápio digital com tempo real para restaurantes japoneses**

[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)

---

## 🎯 Características Principais

- ✅ **Multi-Tenancy:** Isolamento completo por restaurante
- ✅ **Feature Flags:** 3 planos (STARTER/PRO/ENTERPRISE)
- ✅ **Tempo Real:** WebSockets para sincronização
- ✅ **KDS Inteligente:** Kitchen Display com cores por tempo
- ✅ **Smart Checkout:** Grace period + upsells automáticos
- ✅ **QR Codes:** Geração de QR por mesa
- ✅ **Analytics:** Dashboard completo (PRO+)
- ✅ **Modo Galera:** Carrinho compartilhado multi-usuário

---

## 📁 ESTRUTURA DO PROJETO

```
/
├── 📄 README.md                    # Este arquivo
├── 📄 index.html                   # Landing page
├── 📄 package.json                 # Configuração raiz
│
├── 📂 backend/                     # API Express + Socket.io
│   ├── src/
│   │   ├── index.ts               # Servidor principal
│   │   ├── websocket.ts           # Configuração Socket.io
│   │   ├── prismaClient.ts        # Cliente Prisma
│   │   ├── config/
│   │   │   └── planLimits.ts      # ⭐ Limites por plano
│   │   ├── middleware/
│   │   │   ├── multiTenant.ts     # ⭐ Isolamento multi-tenant
│   │   │   └── featureFlag.ts     # Controle de features
│   │   └── routes/
│   │       ├── products.ts
│   │       ├── orders.ts
│   │       └── tables.ts
│   └── prisma/
│       ├── schema.prisma          # Schema do banco
│       └── schema_FIXED.prisma    # ⭐ Schema Multi-Tenant
│
├── 📂 frontend/                    # Next.js 13 App
│   ├── pages/
│   │   ├── menu.tsx               # Cardápio do cliente
│   │   ├── admin/
│   │   │   ├── kitchen.tsx        # KDS
│   │   │   ├── analytics.tsx     # Dashboard
│   │   │   ├── qrcodes.tsx       # Gerador QR
│   │   │   └── products.tsx      # Gestão de produtos
│   │   └── upgrade.tsx            # Página de upgrade
│   ├── components/
│   │   ├── OrderTicketFixed.tsx   # ⭐ KDS com cores
│   │   ├── SmartCheckout.tsx      # ⭐ Checkout inteligente
│   │   ├── FloatingCart.tsx
│   │   ├── ProductCard.tsx
│   │   └── FeatureGate.tsx        # Controle de acesso
│   ├── hooks/
│   │   ├── useRealtimeCart.ts     # ⭐ WebSocket hook
│   │   └── useCart.ts
│   └── contexts/
│       └── RestaurantContext.tsx
│
└── 📂 docs/                        # ⭐ DOCUMENTAÇÃO ORGANIZADA
    ├── README.md                   # Índice da documentação
    ├── setup/                      # 🔧 Instalação
    │   ├── README.md
    │   ├── SETUP.md
    │   ├── COMMANDS.md
    │   └── TROUBLESHOOTING.md
    ├── guides/                     # 📖 Guias de uso
    │   ├── README.md
    │   ├── VISUAL_GUIDE.md
    │   ├── MOBILE_OPTIMIZATION.md
    │   └── MIGRATION_GUIDE.md
    ├── architecture/               # 🏗️ Arquitetura
    │   ├── README.md
    │   ├── ARCHITECTURE.md
    │   ├── ROADMAP.md
    │   └── INDEX.md
    ├── implementation/             # ✅ Status
    │   ├── README.md
    │   ├── CRITICAL_FIXES_COMPLETE.md  # ⭐ COMEÇAR AQUI
    │   ├── IMPLEMENTATION_COMPLETE.md
    │   ├── IMPLEMENTATION_STATUS.md
    │   └── SISTEMA_IMPLEMENTADO.md
    └── features/                   # 🎯 Features
        ├── README.md
        ├── FEATURE_FLAGGING_COMPLETE.md
        ├── WEBSOCKET_SETUP.md
        ├── SECURITY_AND_OFFLINE.md
        └── ITEM_10_AI_INTEGRATION.md
```

---

## 🚀 COMEÇAR RÁPIDO

### 1️⃣ Instalar Dependências

```bash
# Backend
cd backend
npm install

# Frontend
cd frontend
npm install
```

### 2️⃣ Configurar Banco de Dados

```bash
cd backend

# Aplicar schema multi-tenant
cp prisma/schema_FIXED.prisma prisma/schema.prisma
npx prisma migrate dev --name multi_tenant_complete
npx prisma generate
npx prisma db seed
```

### 3️⃣ Configurar Variáveis de Ambiente

**Backend** (`backend/.env`):
```bash
DATABASE_URL="postgresql://user@localhost:5432/cardapio_digital"
PORT=4000
FRONTEND_URL=http://localhost:3001
```

**Frontend** (`frontend/.env.local`):
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
```

### 4️⃣ Iniciar Servidores

```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm run dev
```

### 5️⃣ Acessar Sistema

- **Cliente:** http://localhost:3001/menu?mesa=1
- **KDS:** http://localhost:3001/admin/kitchen
- **Analytics:** http://localhost:3001/admin/analytics
- **QR Codes:** http://localhost:3001/admin/qrcodes

---

## 📚 DOCUMENTAÇÃO

### 📖 Para começar:
1. **[docs/setup/SETUP.md](docs/setup/SETUP.md)** - Instalação completa
2. **[docs/implementation/CRITICAL_FIXES_COMPLETE.md](docs/implementation/CRITICAL_FIXES_COMPLETE.md)** - ⭐ O que foi implementado

### 🏗️ Para entender a arquitetura:
- **[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)** - Visão técnica
- **[docs/features/WEBSOCKET_SETUP.md](docs/features/WEBSOCKET_SETUP.md)** - Real-time

### 🎯 Para usar features específicas:
- **[docs/features/FEATURE_FLAGGING_COMPLETE.md](docs/features/FEATURE_FLAGGING_COMPLETE.md)** - Planos STARTER/PRO/ENTERPRISE
- **[docs/guides/MOBILE_OPTIMIZATION.md](docs/guides/MOBILE_OPTIMIZATION.md)** - Mobile-first

---

## 🏗️ STACK TÉCNICO

### Backend
- **Node.js 18+** + **Express** + **TypeScript**
- **Socket.io** para tempo real
- **Prisma ORM** + **PostgreSQL**
- **JWT** para sessões

### Frontend
- **Next.js 13.5** + **React 18** + **TypeScript**
- **Tailwind CSS** para estilização
- **Framer Motion** para animações
- **Socket.io-client** para WebSockets

---

## 🎯 PLANOS E LIMITES

| Feature | STARTER | PRO | ENTERPRISE |
|---------|---------|-----|------------|
| **Produtos** | 30 | 150 | Ilimitado |
| **Mesas** | 5 | 20 | Ilimitado |
| **KDS** | ❌ | ✅ | ✅ |
| **Analytics** | ❌ | ❌ | ✅ |
| **Waiter App** | ❌ | ✅ | ✅ |
| **Split Payment** | ❌ | ✅ | ✅ |
| **AI Integration** | ❌ | ❌ | ✅ |

---

## 📊 STATUS DO PROJETO

✅ **100% Completo** - Todas as features críticas implementadas

- [x] Multi-tenancy (restaurant_id em todas as tabelas)
- [x] Feature flags por plano
- [x] WebSockets para tempo real
- [x] KDS com cores por urgência
- [x] Smart Checkout com grace period
- [x] QR Code generator
- [x] Analytics dashboard
- [x] Modo Galera (carrinho compartilhado)
- [x] Middleware de isolamento
- [x] Plan limits centralizados

---

## 🧪 TESTES

```bash
# Criar 2 restaurantes
# Verificar isolamento de dados
# Testar limites por plano
# Validar cores do KDS após 10min/20min
# Testar grace period no checkout
```

Ver mais em: **[docs/implementation/CRITICAL_FIXES_COMPLETE.md](docs/implementation/CRITICAL_FIXES_COMPLETE.md)**

---

## 🤝 CONTRIBUINDO

1. Leia **[docs/architecture/ARCHITECTURE.md](docs/architecture/ARCHITECTURE.md)**
2. Veja **[docs/architecture/ROADMAP.md](docs/architecture/ROADMAP.md)**
3. Crie uma branch: `git checkout -b feature/nova-feature`
4. Commit: `git commit -m 'feat: adiciona nova feature'`
5. Push: `git push origin feature/nova-feature`

---

## 📝 LICENÇA

MIT License - Veja LICENSE para mais detalhes.

---

## 🆘 SUPORTE

- **Issues:** Abra uma issue no GitHub
- **Docs:** Consulte a pasta `/docs`
- **Troubleshooting:** [docs/setup/TROUBLESHOOTING.md](docs/setup/TROUBLESHOOTING.md)

---

**Desenvolvido com ❤️ para restaurantes japoneses de alta qualidade**
