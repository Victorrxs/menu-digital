# ⚡ GUIA RÁPIDO DE APLICAÇÃO - 5 MINUTOS

## 🚨 ATENÇÃO: Execute estes passos ANTES de testar o sistema

---

## PASSO 1: Aplicar Migration do Banco (OBRIGATÓRIO)

```bash
cd backend
npx prisma migrate dev --name add_restaurant_branding
```

**O que acontece:**
- ✅ Cria tabela `Restaurant` no PostgreSQL
- ✅ Adiciona enum `PlanType`
- ✅ Aplica todos os campos de branding

---

## PASSO 2: Gerar Prisma Client

```bash
npx prisma generate
```

**O que acontece:**
- ✅ Gera TypeScript types para o novo model
- ✅ Resolve erro: "Property 'restaurant' does not exist"

---

## PASSO 3: Popular Banco com Dados Exemplo

```bash
npx ts-node prisma/seed-restaurants.ts
```

**O que é criado:**
```
✅ Sakura Sushi    (slug: sakura)     - Tema Dourado
✅ Ninja Roll      (slug: ninjaroll)  - Tema Vermelho
✅ Zen Garden      (slug: zengarden)  - Tema Verde
✅ Tokyo Fusion    (slug: tokyofusion)- Tema Roxo
```

---

## PASSO 4: Reiniciar Backend

```bash
npm run dev
# ou
ts-node-dev src/index.ts
```

**Porta:** 4000  
**API Config:** http://localhost:4000/api/config/sakura

---

## PASSO 5: Reiniciar Frontend

```bash
cd ../frontend
npm run dev
```

**Porta:** 3000  
**Teste:** http://localhost:3000/sakura/menu

---

## 🧪 TESTE RÁPIDO

### 1. Testar API Backend
```bash
curl http://localhost:4000/api/config/sakura
```

**Resposta esperada:**
```json
{
  "id": "...",
  "name": "Sakura Sushi",
  "theme": {
    "primary": "#D4AF37",
    "background": "#0f172a",
    "font": "Inter"
  }
}
```

### 2. Testar Frontend
Abra o navegador:
- http://localhost:3000/sakura/menu → Dourado
- http://localhost:3000/ninjaroll/menu → Vermelho
- http://localhost:3000/zengarden/menu → Verde

---

## ❌ SOLUÇÃO DE PROBLEMAS

### Erro: "Property 'restaurant' does not exist"
**Causa:** Prisma Client não foi regenerado  
**Solução:**
```bash
cd backend
npx prisma generate
```

### Erro: "Restaurant not found"
**Causa:** Seed não foi executado  
**Solução:**
```bash
cd backend
npx ts-node prisma/seed-restaurants.ts
```

### Erro: "Failed to fetch restaurant configuration"
**Causa:** Backend não está rodando  
**Solução:**
```bash
cd backend
npm run dev
```

### Frontend não aplica tema
**Causa:** Variável de ambiente não configurada  
**Solução:**
Crie `frontend/.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:4000
```

---

## 🎯 SCRIPT AUTOMÁTICO (RECOMENDADO)

Em vez de executar manualmente, use:

```bash
chmod +x deploy-multi-tenant.sh
./deploy-multi-tenant.sh
```

Este script executa TODOS os passos automaticamente.

---

## ✅ CHECKLIST PRÉ-TESTE

Antes de testar, confirme:

- [ ] PostgreSQL rodando
- [ ] Migration aplicada (`npx prisma migrate dev`)
- [ ] Prisma Client gerado (`npx prisma generate`)
- [ ] Seed executado (4 restaurantes criados)
- [ ] Backend rodando (porta 4000)
- [ ] Frontend rodando (porta 3000)
- [ ] `.env.local` configurado no frontend

---

## 📝 VERIFICAÇÃO FINAL

Execute este comando para verificar se tudo está OK:

```bash
# Backend
curl http://localhost:4000/api/config/sakura

# Frontend
open http://localhost:3000/sakura/menu
```

Se ambos funcionarem, **sistema pronto!** 🎉

---

## 💡 DICA: ThemeDebugger

Adicione no `_app.tsx` durante testes:

```tsx
import { ThemeDebugger } from '@/components/ThemeDebugger';

// No final do return
{process.env.NODE_ENV === 'development' && <ThemeDebugger />}
```

Verá um botão 🎨 flutuante com info do tema.

---

## 🚀 PRÓXIMO PASSO

Após tudo funcionando, refatore os componentes:

1. Abra `ProductCard.tsx`
2. Substitua `bg-amber-500` → `bg-primary`
3. Substitua `bg-slate-900` → `bg-background`
4. Veja o tema mudar automaticamente por tenant!

Exemplo completo em: `components/ProductCard.refactored.example.tsx`

---

**Tempo estimado:** 5 minutos  
**Dificuldade:** ⭐ Fácil  
**Resultado:** Sistema Multi-Tenant funcionando!
