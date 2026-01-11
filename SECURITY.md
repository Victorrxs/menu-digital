# 🔐 Guia de Segurança

## ⚠️ IMPORTANTE: Antes de Subir para o GitHub

### 1. Variáveis de Ambiente
**NUNCA** commite arquivos `.env` com dados reais!

✅ **Faça:**
```bash
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
```

❌ **NÃO faça:**
- Commitar `.env` ou `.env.local`
- Usar senhas reais em código
- Expor API keys no código fonte

### 2. Credenciais Hardcoded

Este projeto usa **autenticação DEMO** para desenvolvimento. 

**Antes de produção:**
1. Remova credenciais hardcoded
2. Implemente autenticação real (JWT, OAuth2, etc.)
3. Use banco de dados para usuários
4. Hash de senhas com bcrypt

**Arquivos a revisar:**
- `frontend/pages/upgrade.tsx` - Login de upgrade
- `frontend/pages/admin/products.tsx` - Login de produtos

### 3. Configuração Segura

**Backend (.env):**
```bash
DATABASE_URL="postgresql://user:pass@localhost:5432/db"
JWT_SECRET="gere_um_hash_forte_aqui"
PORT=4000
NODE_ENV=production
```

**Frontend (.env.local):**
```bash
NEXT_PUBLIC_API_URL=https://seu-backend.com
NEXT_PUBLIC_DEMO_USER=seu_usuario
NEXT_PUBLIC_DEMO_PASS=sua_senha_forte
```

### 4. Checklist de Segurança

Antes de fazer deploy:

- [ ] `.gitignore` configurado corretamente
- [ ] Arquivos `.env*` não commitados
- [ ] Credenciais hardcoded removidas
- [ ] API keys em variáveis de ambiente
- [ ] Senhas com hash (bcrypt/argon2)
- [ ] HTTPS habilitado em produção
- [ ] CORS configurado corretamente
- [ ] Rate limiting implementado
- [ ] Input validation em todas as rotas
- [ ] SQL injection protegido (Prisma já faz isso)
- [ ] XSS protegido (React já faz isso)

### 5. Autenticação em Produção

**Recomendações:**

1. **JWT com Refresh Tokens**
```typescript
// Exemplo de estrutura segura
const token = jwt.sign({ userId, role }, JWT_SECRET, { 
  expiresIn: '15m' 
});
const refreshToken = jwt.sign({ userId }, REFRESH_SECRET, { 
  expiresIn: '7d' 
});
```

2. **OAuth2 com Provedores**
- Google OAuth
- GitHub OAuth
- Auth0

3. **Multi-Factor Authentication (MFA)**
- Implementar 2FA com TOTP (Google Authenticator)

### 6. Dados Sensíveis

**NUNCA exponha:**
- Senhas em plain text
- Tokens de API
- Chaves privadas
- Informações pessoais (CPF, emails reais)
- Dados de cartão de crédito

### 7. HTTPS Obrigatório

Em produção, use **APENAS HTTPS**:
```typescript
// middleware.ts
if (process.env.NODE_ENV === 'production' && !req.secure) {
  return res.redirect(301, `https://${req.headers.host}${req.url}`);
}
```

### 8. Rate Limiting

Proteja contra ataques:
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo de 100 requisições
});

app.use('/api/', limiter);
```

### 9. Auditoria de Segurança

Execute regularmente:
```bash
# Verificar vulnerabilidades npm
npm audit
npm audit fix

# Análise de segurança
npx snyk test
```

### 10. Logs e Monitoramento

Implemente logging para detectar atividades suspeitas:
- Tentativas de login falhadas
- Requisições maliciosas
- Erros de autenticação
- Acessos não autorizados

---

## 📚 Recursos

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/authentication)
- [Prisma Security](https://www.prisma.io/docs/guides/security)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)

---

**⚠️ Este é um projeto de DEMO. Não use em produção sem implementar segurança adequada!**
