# ✅ Checklist Pré-Commit - Antes de Subir para o GitHub

## 🔍 1. Verificação de Segurança

### Verificar se há credenciais expostas
```bash
# Buscar por senhas hardcoded
grep -r "password.*=.*['\"]" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules .

# Buscar por tokens/secrets
grep -r "secret\|token\|key.*=.*['\"]" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules .

# Buscar por admin/123456
grep -r "123456\|admin.*senha" --include="*.ts" --include="*.tsx" --exclude-dir=node_modules .
```

### Verificar se .env está no .gitignore
```bash
git check-ignore .env
# Deve retornar: .env

git check-ignore backend/.env
# Deve retornar: backend/.env
```

### Verificar o que será commitado
```bash
# Listar arquivos tracked
git ls-files

# Ver mudanças staged
git diff --staged

# Ver todos os arquivos que serão enviados
git status
```

## 🗑️ 2. Remover Arquivos Desnecessários

### Remover arquivos de backup
```bash
find . -name "*.backup*" -o -name "*.bak" -o -name "*.old" | grep -v node_modules
```

### Remover node_modules se commitado acidentalmente
```bash
git rm -r --cached node_modules
git rm -r --cached frontend/node_modules
git rm -r --cached backend/node_modules
```

### Remover arquivos .DS_Store (macOS)
```bash
find . -name ".DS_Store" -delete
git rm --cached **/.DS_Store 2>/dev/null
```

## 🔐 3. Validar Variáveis de Ambiente

### Verificar se .env.example existe
```bash
ls -la .env.example
ls -la frontend/.env.example
ls -la backend/.env.example
```

### Verificar se .env está ignorado
```bash
cat .gitignore | grep "\.env"
# Deve conter: .env
```

## 📝 4. Validar Arquivos de Documentação

### Verificar se README.md está atualizado
```bash
# Verificar se tem instruções de instalação
grep -i "instalação\|installation" README.md

# Verificar se tem instruções de .env
grep -i "\.env" README.md
```

### Verificar se SECURITY_CHECKLIST.md existe
```bash
ls -la SECURITY_CHECKLIST.md
```

## 🧪 5. Testes Básicos

### Frontend
```bash
cd frontend

# Verificar se compila
npm run build

# Verificar erros de lint (se configurado)
npm run lint 2>/dev/null || echo "Lint não configurado"
```

### Backend
```bash
cd backend

# Verificar se compila
npm run build

# Verificar Prisma
npx prisma validate
```

## 🔍 6. Auditoria de Segurança

### Verificar vulnerabilidades em pacotes
```bash
cd frontend
npm audit

cd ../backend
npm audit
```

### Fixar vulnerabilidades automáticas
```bash
npm audit fix
```

## 📦 7. Otimização

### Remover pacotes não utilizados
```bash
# Frontend
cd frontend
npx depcheck

# Backend
cd backend
npx depcheck
```

### Verificar tamanho do bundle (opcional)
```bash
cd frontend
npm run build
du -sh .next
```

## ✅ 8. Comandos Finais Antes do Push

### 1. Adicionar apenas arquivos necessários
```bash
# Voltar para raiz
cd ..

# Adicionar arquivos específicos (mais seguro que git add .)
git add frontend/pages frontend/components frontend/styles
git add backend/src backend/prisma
git add README.md .gitignore .env.example
git add package.json frontend/package.json backend/package.json
```

### 2. Revisar o que será commitado
```bash
git status
git diff --staged
```

### 3. Commit com mensagem descritiva
```bash
git commit -m "feat: implementa sistema de cardápio digital multi-tenant

- Adiciona gerenciador de produtos com upload de imagens
- Implementa sistema de planos (FREE/PRO/PREMIUM)
- Adiciona dashboard de cozinha em tempo real
- Configura autenticação com variáveis de ambiente
- Adiciona documentação completa de setup e deploy"
```

### 4. Verificar branch
```bash
git branch
# Deve estar em: main ou master
```

### 5. Push seguro
```bash
# Primeira vez
git push -u origin main

# Pushes subsequentes
git push
```

## 🚨 CHECKLIST RÁPIDO

- [ ] `.env` está no `.gitignore`
- [ ] `.env.example` existe e está atualizado
- [ ] Nenhuma credencial hardcoded no código
- [ ] `node_modules/` não será commitado
- [ ] README.md tem instruções completas
- [ ] SECURITY_CHECKLIST.md existe
- [ ] Frontend compila sem erros (`npm run build`)
- [ ] Backend compila sem erros (`npm run build`)
- [ ] Prisma schema é válido (`npx prisma validate`)
- [ ] Sem arquivos `.backup`, `.bak`, `.old`
- [ ] Sem arquivos `.DS_Store`
- [ ] `git status` mostra apenas arquivos desejados
- [ ] Commit tem mensagem descritiva

## 🔄 Comandos de Emergência

### Desfazer último commit (mantendo mudanças)
```bash
git reset --soft HEAD~1
```

### Desfazer todas as mudanças não commitadas
```bash
git checkout .
```

### Remover arquivo do staged
```bash
git reset HEAD <arquivo>
```

### Ver histórico de commits
```bash
git log --oneline -10
```

## ✅ PRONTO!

Se todos os checks passaram, seu código está seguro para push! 🎉

```bash
git push origin main
```
