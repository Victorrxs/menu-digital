# 🔒 Checklist de Segurança - Antes de Fazer Deploy

## ✅ Configuração de Ambiente

- [ ] Arquivo `.env` criado (copiar de `.env.example`)
- [ ] Credenciais alteradas (não usar admin/admin123)
- [ ] `.env` está no `.gitignore`
- [ ] Variáveis de ambiente configuradas no servidor de produção

## ✅ Autenticação e Autorização

- [ ] Senhas não estão hardcoded no código
- [ ] Sistema de autenticação JWT implementado (opcional)
- [ ] Sessões expiram após inatividade
- [ ] Rate limiting configurado
- [ ] CORS configurado corretamente

## ✅ Banco de Dados

- [ ] Usar PostgreSQL/MySQL em produção (não SQLite)
- [ ] Backup automático configurado
- [ ] Migrações aplicadas corretamente
- [ ] Conexão com SSL/TLS
- [ ] Passwords com hash (bcrypt)

## ✅ API

- [ ] Validação de inputs (sanitização)
- [ ] Proteção contra SQL Injection (Prisma já protege)
- [ ] Proteção contra XSS
- [ ] Headers de segurança configurados
- [ ] HTTPS habilitado em produção

## ✅ Frontend

- [ ] Não expor chaves de API no código
- [ ] Usar variáveis de ambiente para URLs
- [ ] Desabilitar console.log em produção
- [ ] Source maps desabilitados em produção

## ✅ Git e Deploy

- [ ] `.gitignore` configurado corretamente
- [ ] Sem credenciais commitadas
- [ ] Sem arquivos sensíveis no repositório
- [ ] README.md atualizado
- [ ] Documentação técnica revisada

## ⚠️ Ações Obrigatórias

### 1. Alterar Credenciais

```bash
# Edite o arquivo .env
nano .env

# Configure senhas fortes:
NEXT_PUBLIC_ADMIN_USER=seu_usuario_unico
NEXT_PUBLIC_ADMIN_PASSWORD=Uma_Senha_Muito_Forte_123!
```

### 2. Configurar CORS

```typescript
// backend/src/index.ts
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
  credentials: true
}));
```

### 3. Adicionar Rate Limiting

```bash
cd backend
npm install express-rate-limit
```

```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // limite de requisições
});

app.use('/api/', limiter);
```

### 4. Configurar HTTPS

```bash
# Usar serviços como:
# - Vercel (frontend)
# - Railway/Render (backend)
# - Let's Encrypt (certificado SSL gratuito)
```

## 🚨 NUNCA Commitar

- ❌ Arquivo `.env`
- ❌ Senhas ou tokens
- ❌ Chaves de API
- ❌ Certificados SSL
- ❌ Arquivos do banco de dados
- ❌ `node_modules/`
- ❌ Logs com informações sensíveis

## ✅ O que o `.gitignore` já protege

```
node_modules/
.env*
*.db
*.log
.DS_Store
build/
dist/
.next/
```

## 📝 Antes do Primeiro Commit

```bash
# 1. Verificar se há arquivos sensíveis
git status

# 2. Verificar o que será commitado
git diff --staged

# 3. Verificar se .env está ignorado
git check-ignore .env  # Deve retornar .env

# 4. Commitar com segurança
git add .
git commit -m "Initial commit - projeto seguro"
git push origin main
```

## 🔍 Verificação Final

```bash
# Buscar por senhas hardcoded
grep -r "123456\|password\|senha" --exclude-dir=node_modules --exclude-dir=.git .

# Verificar variáveis de ambiente
grep -r "process.env" --include="*.ts" --include="*.tsx" .

# Listar arquivos que serão commitados
git ls-files
```

## 📚 Referências

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/advanced-features/security-headers)
- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [Prisma Security](https://www.prisma.io/docs/guides/performance-and-optimization/connection-management)

---

✅ **Checklist completo?** Seu projeto está pronto para deploy seguro!
