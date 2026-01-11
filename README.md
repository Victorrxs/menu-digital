# 🏮 Cardápio Digital Multi-Tenant

> Sistema completo de cardápio digital multi-tenant com white-label, gestão de pedidos em tempo real e painéis administrativos.

[![Next.js](https://img.shields.io/badge/Next.js-14-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Prisma](https://img.shields.io/badge/Prisma-5.0-2D3748)](https://www.prisma.io/)
[![Socket.io](https://img.shields.io/badge/Socket.io-4.0-010101)](https://socket.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## 📋 Índice

- [Sobre o Projeto](#-sobre-o-projeto)
- [Funcionalidades](#-funcionalidades)
- [Tecnologias](#-tecnologias)
- [Pré-requisitos](#-pré-requisitos)
- [Instalação](#-instalação)
- [Configuração](#-configuração)
- [Executando](#-executando)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Deploy](#-deploy)
- [Segurança](#-segurança)
- [Contribuindo](#-contribuindo)
- [Licença](#-licença)

## 🎯 Sobre o Projeto

Sistema SaaS completo para restaurantes japoneses com funcionalidades de:
- **Multi-Tenant**: Suporte a múltiplos restaurantes em uma única instância
- **White-Label**: Personalização visual por restaurante (cores, logo, fontes)
- **Cardápio Digital**: Interface moderna e responsiva para clientes
- **Gestão de Pedidos**: Sistema de pedidos em tempo real
- **Painel Administrativo**: Gerenciamento completo de produtos, planos e restaurantes
- **Sistema de Planos**: FREE, PRO e PREMIUM com features diferenciadas

## ✨ Funcionalidades

### Para Clientes
- 📱 Cardápio digital responsivo e otimizado para mobile
- 🛒 Carrinho de compras flutuante com resumo em tempo real
- 🔍 Busca e filtros por categoria
- ⭐ Destaque para pratos do chef e mais pedidos
- 💳 Resumo de pedido antes de finalizar
- 🎨 Temas personalizados por restaurante

### Para Restaurantes
- 🍱 **Gerenciador de Cardápio**: CRUD completo de produtos com upload de imagens
- 👨‍🍳 **Dashboard de Cozinha**: Visualização de pedidos em tempo real
- 📊 **Histórico de Pedidos**: Relatórios e análises
- 🎨 **Personalizador de Marca**: Cores, logo, fontes customizáveis
- 📈 **Sistema de Planos**: Gestão de assinaturas e features

### Para Administradores
- 🏢 **Gerenciador de Restaurantes**: Multi-tenant com isolamento de dados
- 💼 **Gerenciador de Planos**: Aprovação de upgrades/downgrades
- 🔧 **Configurações Globais**: Controle de features por plano
- 📱 **Preview em Tempo Real**: Visualização instantânea de mudanças

## 🛠 Tecnologias

### Frontend
- **Next.js 14** - Framework React com SSR/SSG
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização moderna e responsiva
- **Socket.io Client** - Comunicação em tempo real
- **Lucide React** - Ícones modernos
- **Sonner** - Notificações toast elegantes
- **React Hook Form** - Gerenciamento de formulários

### Backend
- **Node.js** - Runtime JavaScript
- **Express** - Framework web
- **Prisma** - ORM moderno
- **Socket.io** - WebSockets para tempo real
- **TypeScript** - Tipagem no backend
- **CORS** - Segurança de API

### Banco de Dados
- **SQLite** (desenvolvimento)
- **PostgreSQL/MySQL** (recomendado para produção)

## 📦 Pré-requisitos

- Node.js 18+ ([Download](https://nodejs.org/))
- npm ou yarn
- Git

## 🚀 Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/cardapio-digital.git
cd cardapio-digital
```

### 2. Instale as dependências

#### Frontend
```bash
cd frontend
npm install
```

#### Backend
```bash
cd backend
npm install
```

## ⚙️ Configuração

### 1. Configure as variáveis de ambiente

#### Frontend
```bash
cd frontend
cp .env.example .env
```

Edite o arquivo `.env`:
```env
# Credenciais administrativas (ALTERE EM PRODUÇÃO!)
NEXT_PUBLIC_ADMIN_USER=admin
NEXT_PUBLIC_ADMIN_PASSWORD=sua_senha_forte_aqui

# URLs dos serviços
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
```

#### Backend
```bash
cd backend
cp .env.example .env
```

Edite o arquivo `.env`:
```env
# Banco de dados
DATABASE_URL="file:./dev.db"  # SQLite para dev
# DATABASE_URL="postgresql://user:pass@host:5432/db"  # PostgreSQL para prod

# Configurações
PORT=4000
NODE_ENV=development
ALLOWED_ORIGINS=http://localhost:3000
```

### 2. Configure o banco de dados

```bash
cd backend
npx prisma generate
npx prisma migrate dev
npx prisma db seed  # Popula com dados de exemplo
```

## 🎮 Executando

### Modo Desenvolvimento

#### Terminal 1 - Backend
```bash
cd backend
npm run dev
```
Servidor rodando em: `http://localhost:4000`

#### Terminal 2 - Frontend
```bash
cd frontend
npm run dev
```
Aplicação rodando em: `http://localhost:3000`

### Modo Produção

#### Build
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm run build
```

#### Executar
```bash
# Backend
cd backend
npm start

# Frontend
cd frontend
npm start
```

## 📁 Estrutura do Projeto

```
cardapio-digital/
├── frontend/
│   ├── components/         # Componentes reutilizáveis
│   │   ├── ProductCard.tsx
│   │   ├── FloatingCart.tsx
│   │   └── OrderHistory.tsx
│   ├── pages/              # Páginas Next.js
│   │   ├── index.tsx       # Home
│   │   ├── menu.tsx        # Cardápio
│   │   ├── upgrade.tsx     # Planos
│   │   └── admin/          # Área administrativa
│   │       ├── products.tsx    # Gerenciar cardápio
│   │       ├── kitchen.tsx     # Dashboard cozinha
│   │       └── plan-manager.tsx # Gerenciar planos
│   ├── contexts/           # Context API
│   ├── hooks/              # Custom hooks
│   ├── lib/                # Utilitários
│   ├── config/             # Configurações
│   └── styles/             # Estilos globais
│
├── backend/
│   ├── src/
│   │   ├── index.ts        # Servidor principal
│   │   ├── routes/         # Rotas da API
│   │   ├── middleware/     # Middlewares
│   │   └── config/         # Configurações
│   └── prisma/
│       ├── schema.prisma   # Schema do banco
│       └── seed.ts         # Dados iniciais
│
├── .env.example            # Exemplo de variáveis de ambiente
├── .gitignore              # Arquivos ignorados pelo Git
├── README.md               # Este arquivo
└── SECURITY_CHECKLIST.md   # Checklist de segurança
```

## 🚀 Deploy

### Frontend (Vercel)

```bash
# 1. Instale a CLI da Vercel
npm i -g vercel

# 2. Configure as variáveis de ambiente no dashboard
# 3. Faça o deploy
cd frontend
vercel --prod
```

### Backend (Railway/Render)

```bash
# 1. Configure as variáveis de ambiente
# 2. Conecte ao repositório Git
# 3. Configure o comando de build: npm run build
# 4. Configure o comando de start: npm start
```

### Banco de Dados (Produção)

Recomendamos usar PostgreSQL em produção:

```env
# Railway PostgreSQL
DATABASE_URL="postgresql://user:pass@host.railway.app:5432/railway"

# Render PostgreSQL
DATABASE_URL="postgresql://user:pass@host.render.com:5432/dbname"
```

## 🔒 Segurança

### ⚠️ IMPORTANTE - Antes do Deploy

1. **Altere TODAS as credenciais**
   ```env
   NEXT_PUBLIC_ADMIN_USER=seu_usuario_unico
   NEXT_PUBLIC_ADMIN_PASSWORD=Senha_Muito_Forte_123!
   ```

2. **Nunca commite o arquivo `.env`**
   ```bash
   # Verificar se está no .gitignore
   git check-ignore .env  # Deve retornar .env
   ```

3. **Use HTTPS em produção**
   - Vercel/Railway fornecem HTTPS automaticamente
   - Configure SSL/TLS no seu domínio

4. **Configure CORS corretamente**
   ```typescript
   // Apenas origens específicas
   ALLOWED_ORIGINS=https://seusite.com,https://www.seusite.com
   ```

5. **Adicione Rate Limiting**
   ```bash
   npm install express-rate-limit
   ```

### Checklist Completo

Consulte [`SECURITY_CHECKLIST.md`](SECURITY_CHECKLIST.md) para o checklist completo de segurança.

## 🤝 Contribuindo

Contribuições são bem-vindas!

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 📞 Suporte

- 🐛 Issues: [GitHub Issues](https://github.com/seu-usuario/cardapio-digital/issues)
- 📖 Documentação: [Wiki](https://github.com/seu-usuario/cardapio-digital/wiki)

## 🙏 Agradecimentos

- [Next.js](https://nextjs.org/)
- [Prisma](https://www.prisma.io/)
- [Socket.io](https://socket.io/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Lucide Icons](https://lucide.dev/)

---

**Desenvolvido com ❤️ para a comunidade**
