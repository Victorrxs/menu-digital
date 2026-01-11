# 🍣 Cardápio Digital Multi-Tenant para Restaurantes Japoneses

Sistema completo de cardápio digital com suporte multi-tenant, personalização visual em tempo real e gerenciamento administrativo.

## 🚀 Funcionalidades Principais

### 👥 Multi-Tenant
- Múltiplos restaurantes na mesma plataforma
- Personalização visual por tenant (cores, fontes, logos)
- Rotas isoladas por slug (`/restaurante-1/menu`, `/restaurante-2/menu`)
- Banco de dados compartilhado com isolamento por tenant

### 📱 Cardápio Digital
- Interface responsiva e moderna
- Categorias de produtos
- Imagens dos pratos
- Destaques: "Escolha do Chef" e "Mais Pedido"
- Filtros e busca
- Carrinho de compras flutuante
- Histórico de pedidos
- Sistema de pause/ativação de produtos

### 🎨 Personalização Visual
- Painel administrativo para gerenciar branding
- Preview em tempo real (mockup de celular)
- Seleção de cores com paleta cromática
- Upload de logo
- Escolha de fontes
- Temas personalizados por restaurante

### 🔐 Áreas Administrativas
- **Plan Manager** (`/admin/plan-manager`) - Gerenciamento de tenants
- **Products** (`/admin/products`) - CRUD de produtos
- **Kitchen** (`/admin/kitchen`) - Painel da cozinha
- **QR Codes** (`/admin/qrcodes`) - Geração de QR codes para mesas
- **Upgrade** (`/upgrade`) - Solicitação de mudança de plano

## 📋 Pré-requisitos

- Node.js 18+
- npm ou yarn
- SQLite (incluído)

## ⚙️ Instalação

### 1. Clone o repositório

```bash
git clone <seu-repositorio>
cd empty
```

### 2. Configure as variáveis de ambiente

```bash
# Copie o arquivo de exemplo
cp .env.example .env

# Edite o arquivo .env com suas credenciais
nano .env
```

**Importante:** Configure pelo menos estas variáveis:
```env
NEXT_PUBLIC_ADMIN_USER=seu_usuario_admin
NEXT_PUBLIC_ADMIN_PASSWORD=sua_senha_segura
```

### 3. Instale as dependências

#### Backend
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate dev
npm run seed  # Popular dados de exemplo
```

#### Frontend
```bash
cd frontend
npm install
```

### 4. Inicie os servidores

#### Terminal 1 - Backend (porta 4000)
```bash
cd backend
npm run dev
```

#### Terminal 2 - Frontend (porta 3000)
```bash
cd frontend
npm run dev
```

## 🌐 Acesso

### URLs dos Restaurantes Exemplo
- **Sakura Sushi:** http://localhost:3000/sakura/menu (Tema Dourado)
- **Sushi Master:** http://localhost:3000/sushi-master/menu (Tema Vermelho)
- **Zen Garden:** http://localhost:3000/zen-garden/menu (Tema Verde)

### Painéis Administrativos
- **Gerenciar Tenants:** http://localhost:3000/admin/plan-manager
- **Gerenciar Produtos:** http://localhost:3000/admin/products
- **Cozinha:** http://localhost:3000/admin/kitchen
- **QR Codes:** http://localhost:3000/admin/qrcodes
- **Upgrade de Plano:** http://localhost:3000/upgrade

### API Backend
- **Health Check:** http://localhost:4000/health
- **Config do Tenant:** http://localhost:4000/api/config/:slug

## 🔑 Credenciais Padrão

**IMPORTANTE:** Altere as credenciais no arquivo `.env` antes de usar em produção!

```
Usuário: admin
Senha: admin123
```

## 📁 Estrutura do Projeto

```
empty/
├── backend/                 # API Node.js + Express + Prisma
│   ├── src/
│   │   ├── routes/         # Endpoints da API
│   │   ├── middleware/     # Middlewares (multi-tenant, etc)
│   │   └── index.ts        # Entry point
│   └── prisma/
│       ├── schema.prisma   # Modelo do banco de dados
│       └── migrations/     # Migrações
│
├── frontend/               # Next.js + React
│   ├── pages/
│   │   ├── admin/         # Páginas administrativas
│   │   ├── menu.tsx       # Cardápio do cliente
│   │   └── upgrade.tsx    # Página de upgrade
│   ├── components/        # Componentes React
│   ├── contexts/          # Context API (RestaurantContext, etc)
│   └── styles/           # CSS global
│
└── docs/                  # Documentação técnica
```

## 🛠️ Tecnologias

### Backend
- **Node.js** - Runtime
- **Express** - Framework web
- **Prisma** - ORM
- **SQLite** - Banco de dados
- **TypeScript** - Tipagem

### Frontend
- **Next.js** - Framework React
- **React** - Biblioteca UI
- **TypeScript** - Tipagem
- **Tailwind CSS** - Estilização
- **Lucide React** - Ícones
- **Sonner** - Toast notifications

## 📱 Funcionalidades do Sistema

### Multi-Tenant
1. Cada restaurante tem sua própria URL: `/slug/menu`
2. Personalização visual independente
3. Banco de dados compartilhado com isolamento
4. API REST com middleware de tenant

### Gerenciamento de Produtos
- CRUD completo
- Upload de imagens (base64)
- Categorias pré-definidas
- Badges (Chef, Popular)
- Sistema de disponibilidade (ativar/pausar)
- IA para melhorar descrições (opcional)

### Plan Manager
- Criar/editar/deletar restaurantes
- Preview em tempo real
- Seletor de cores cromático
- Upload de logo
- Gerenciar planos (FREE, PRO, ENTERPRISE)

### Cozinha
- Painel em tempo real
- Pedidos por status
- Sons de notificação
- Impressão de comandas
- Limpeza de pedidos (com senha)

## 🔒 Segurança

### Antes de Fazer Deploy

1. ✅ Altere as credenciais no `.env`
2. ✅ Configure CORS no backend
3. ✅ Use HTTPS em produção
4. ✅ Implemente autenticação JWT
5. ✅ Adicione rate limiting
6. ✅ Sanitize inputs do usuário
7. ✅ Configure backup automático do banco

### Variáveis Sensíveis

O arquivo `.gitignore` já está configurado para NÃO commitar:
- `.env` e variações
- `node_modules/`
- Arquivos de banco de dados
- Logs e caches

## 📚 Documentação Adicional

Para informações técnicas detalhadas, consulte:

- [QUICK_START.md](QUICK_START.md) - Guia rápido
- [MULTI_TENANT_GUIDE.md](MULTI_TENANT_GUIDE.md) - Arquitetura multi-tenant
- [ARCHITECTURE.md](ARCHITECTURE.md) - Arquitetura do sistema
- [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) - Estrutura detalhada

## 🐛 Troubleshooting

### Backend não inicia
```bash
cd backend
rm -rf node_modules package-lock.json
npm install
npx prisma generate
```

### Frontend não compila
```bash
cd frontend
rm -rf .next node_modules package-lock.json
npm install
```

### Banco de dados corrompido
```bash
cd backend
npx prisma migrate reset
npm run seed
```

## 📝 License

MIT License - Sinta-se livre para usar em projetos pessoais e comerciais.

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📧 Suporte

Para dúvidas ou problemas, abra uma issue no GitHub.

---

Desenvolvido com ❤️ para revolucionar cardápios digitais
