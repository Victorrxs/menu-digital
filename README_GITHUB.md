# 🏮 Cardápio Digital Japonês - Multi-Tenant SaaS

Sistema white-label de cardápio digital para restaurantes japoneses com gestão multi-tenant, planos de assinatura e recursos avançados.

## 🚀 Tecnologias

- **Frontend:** Next.js 13+, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, Prisma ORM
- **Database:** PostgreSQL
- **Real-time:** Socket.IO
- **Autenticação:** JWT (demo com env vars)

## ✨ Principais Funcionalidades

### 🎨 White-Label Customizável
- Cores primárias e secundárias personalizadas
- 6 fontes diferentes (Inter, Playfair Display, Montserrat, etc.)
- Upload de logo personalizado
- Preview em tempo real no celular

### 📱 Sistema Multi-Tenant
- Isolamento completo entre restaurantes
- Subdomínios/slugs únicos (ex: `/sakura/menu`)
- Configurações independentes por tenant

### 💳 Gestão de Planos
- **FREE:** Recursos básicos (50 produtos, 2GB storage)
- **PRO:** Recursos avançados (500 produtos, 20GB storage, analytics)
- **ENTERPRISE:** Ilimitado + suporte prioritário
- Sistema de solicitação de upgrade

### 🍱 Cardápio Digital
- Gestão completa de produtos
- Categorias customizáveis (14 categorias padrão)
- Upload de imagens drag-and-drop
- Badges "Chef" e "Popular"
- Sistema de disponibilidade (pausar/ativar)
- IA para melhorar descrições (opcional)

### 🔐 Segurança
- Tokens de sessão temporários
- Validação de acesso por mesa
- Rate limiting
- Proteção XSS/CSRF (React + Prisma)

### 📊 Admin Dashboard
- Gerenciamento de produtos
- QR Codes com tokens seguros
- Gestão de planos e tenants
- Analytics básicos

## 📦 Instalação

### Pré-requisitos
- Node.js 18+
- PostgreSQL 14+
- npm/yarn/pnpm

### 1. Clone o Repositório
```bash
git clone https://github.com/seu-usuario/cardapio-digital.git
cd cardapio-digital
```

### 2. Configure o Backend
```bash
cd backend
npm install

# Configure o banco de dados
cp .env.example .env
# Edite .env com suas credenciais do PostgreSQL

# Execute migrations
npx prisma migrate dev
npx prisma db seed

npm run dev
```

### 3. Configure o Frontend
```bash
cd frontend
npm install

# Configure variáveis de ambiente
cp .env.example .env.local
# Edite .env.local conforme necessário

npm run dev
```

### 4. Acesse a Aplicação
- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:4000
- **Cardápio Demo:** http://localhost:3000/menu?mesa=1&token=xxx

## 🔧 Configuração de Ambiente

### Backend (.env)
```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/cardapio"
PORT=4000
NODE_ENV=development
JWT_SECRET="seu_secret_aqui"
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
NEXT_PUBLIC_DEMO_USER=demo
NEXT_PUBLIC_DEMO_PASS=demo123
NEXT_PUBLIC_ADMIN_USER=admin
NEXT_PUBLIC_ADMIN_PASS=admin123
```

## 📚 Documentação

- [Guia de Segurança](SECURITY.md) - **LEIA ANTES DE PRODUÇÃO**
- [Estrutura do Projeto](PROJECT_STRUCTURE.md)
- [Guia Multi-Tenant](MULTI_TENANT_GUIDE.md)
- [Comandos Úteis](COMMANDS.md)
- [Troubleshooting](TROUBLESHOOTING.md)

## 🎯 Roteiro

- [ ] Autenticação JWT real
- [ ] Integração OpenAI completa
- [ ] Sistema de pagamentos (Stripe)
- [ ] App mobile (React Native)
- [ ] PWA offline-first
- [ ] Analytics avançados
- [ ] Multi-idioma (i18n)

## 🚨 Segurança

⚠️ **IMPORTANTE:** Este é um projeto de demonstração. Antes de usar em produção:

1. Implemente autenticação real (JWT/OAuth)
2. Use senhas com hash (bcrypt)
3. Configure HTTPS
4. Implemente rate limiting
5. Revise o [Guia de Segurança](SECURITY.md)

## 📝 Licença

MIT License - veja [LICENSE](LICENSE) para detalhes.

## 🤝 Contribuindo

Contribuições são bem-vindas! Por favor:

1. Faça fork do projeto
2. Crie uma branch (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Add: nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 💡 Suporte

- 📧 Email: victorgabriellinsdearaujo@gmail.com
- 🐛 Issues: [GitHub Issues](https://github.com/seu-usuario/cardapio-digital/issues)
- 📖 Wiki: [GitHub Wiki](https://github.com/seu-usuario/cardapio-digital/wiki)

---

**Desenvolvido por Victor usando Next.js + TypeScript**
