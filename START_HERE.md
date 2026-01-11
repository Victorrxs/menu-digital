# 🚀 START HERE - Guia Rápido

## 📋 ORDEM DE LEITURA

### 1. Começando
1. **[README.md](README.md)** - Leia primeiro! Instruções completas de instalação e uso

### 2. Configuração Inicial
2. **[QUICK_START.md](QUICK_START.md)** - Guia rápido para começar em 5 minutos
3. **[.env.example](.env.example)** - Copie para `.env` e configure suas credenciais

### 3. Segurança (IMPORTANTE!)
4. **[GITHUB_SECURITY_REPORT.md](GITHUB_SECURITY_REPORT.md)** - Leia ANTES de subir para GitHub
5. **[PRE_COMMIT_CHECKLIST.md](PRE_COMMIT_CHECKLIST.md)** - Checklist antes de cada commit
6. **[SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md)** - Checklist completo de segurança

### 4. Arquitetura e Guias
7. **[PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)** - Estrutura do projeto explicada
8. **[MULTI_TENANT_GUIDE.md](MULTI_TENANT_GUIDE.md)** - Como funciona o sistema multi-tenant
9. **[PLAN_MANAGER_GUIDE.md](PLAN_MANAGER_GUIDE.md)** - Gerenciador de planos

## ⚡ COMANDOS RÁPIDOS

### Primeira Vez (Setup Completo)
```bash
# 1. Configurar variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais

# 2. Instalar dependências
cd frontend && npm install
cd ../backend && npm install

# 3. Configurar banco de dados
cd backend
npx prisma generate
npx prisma migrate dev
npx prisma db seed

# 4. Rodar o projeto
# Terminal 1 (Backend)
cd backend && npm run dev

# Terminal 2 (Frontend)
cd frontend && npm run dev
```

### Desenvolvimento Diário
```bash
# Rodar backend
cd backend && npm run dev

# Rodar frontend (outro terminal)
cd frontend && npm run dev
```

### Antes de Fazer Push
```bash
# Executar checklist de segurança
grep -r "123456" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules .
git check-ignore .env
git status
```

## 🔐 CREDENCIAIS PADRÃO (Desenvolvimento)

| Página | Usuário | Senha |
|--------|---------|-------|
| `/admin/products` | Configurar no `.env` | Configurar no `.env` |
| `/upgrade` | Configurar no `.env` | Configurar no `.env` |
| `/admin/kitchen` | - | Configurar no `.env` |

⚠️ **IMPORTANTE**: As credenciais estão no arquivo `.env` - copie de `.env.example` e altere!

## 📍 URLs Principais

- **Home**: http://localhost:3000
- **Cardápio**: http://localhost:3000/menu?table=1
- **Produtos (Admin)**: http://localhost:3000/admin/products
- **Cozinha (Admin)**: http://localhost:3000/admin/kitchen
- **Planos (Admin)**: http://localhost:3000/admin/plan-manager
- **Upgrade**: http://localhost:3000/upgrade
- **Backend API**: http://localhost:4000

## 🎯 PRÓXIMOS PASSOS

### Para Desenvolvimento
1. ✅ Ler README.md
2. ✅ Configurar .env
3. ✅ Instalar dependências
4. ✅ Rodar backend e frontend
5. ✅ Acessar http://localhost:3000

### Para Deploy
1. ✅ Ler GITHUB_SECURITY_REPORT.md
2. ✅ Executar PRE_COMMIT_CHECKLIST.md
3. ✅ Alterar credenciais no .env
4. ✅ Fazer push seguro
5. ✅ Deploy em Vercel/Railway

## 📚 DOCUMENTAÇÃO ADICIONAL

### Funcionalidades
- **MOBILE_UX_IMPLEMENTATION.md** - Otimizações mobile
- **VISUAL_DIAGRAM.md** - Diagrama visual do sistema

### Gestão
- **CTO_ANALYSIS_CLEANUP.md** - Análise e limpeza do código

## 🆘 PRECISA DE AJUDA?

1. **Erro de instalação**: Veja [TROUBLESHOOTING.md](TROUBLESHOOTING.md)
2. **Dúvidas de segurança**: Veja [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md)
3. **Como funciona**: Veja [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md)
4. **Multi-tenant**: Veja [MULTI_TENANT_GUIDE.md](MULTI_TENANT_GUIDE.md)

## ✅ CHECKLIST RÁPIDO

- [ ] Li o README.md
- [ ] Configurei o .env
- [ ] Instalei as dependências
- [ ] Backend rodando em http://localhost:4000
- [ ] Frontend rodando em http://localhost:3000
- [ ] Testei a aplicação
- [ ] Li GITHUB_SECURITY_REPORT.md antes de fazer push

---

**Pronto para começar? Comece pelo [README.md](README.md)!** 🚀
