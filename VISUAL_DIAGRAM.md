# 🎨 PLAN MANAGER - VISUAL DIAGRAM

## 📐 ARQUITETURA DA INTERFACE

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        🏮 PLAN MANAGER BACKOFFICE                        │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│  📊 DASHBOARD                                                            │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐         │
│  │  📍 Total       │  │  🎖️ Starter     │  │  ⭐ Pro         │         │
│  │  5 Restaurantes │  │  2 restaurantes │  │  2 restaurantes │         │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘         │
└──────────────────────────────────────────────────────────────────────────┘

┌──────────────────────────────────────────────────────────────────────────┐
│  📋 TABELA DE RESTAURANTES              [➕ Novo Restaurante]           │
├─────┬──────────────┬──────────┬─────────┬─────────────┬───────────────┤
│ Logo│ Nome/Email   │ Slug     │ Plano   │ Tema        │ Ações         │
├─────┼──────────────┼──────────┼─────────┼─────────────┼───────────────┤
│ 🏮  │ Sakura Sushi │ sakura   │ ⭐ PRO  │ 🟡 🔵      │ ⚡✏️🔗🗑️   │
│     │ @sakura.com  │          │         │             │ [ATIVO]       │
├─────┼──────────────┼──────────┼─────────┼─────────────┼───────────────┤
│ 🥷  │ Ninja Ramen  │ ninja    │ 🎖️STAR│ 🔴 ⚫      │ ⚡✏️🔗🗑️   │
│     │ @ninja.com   │          │         │             │               │
└─────┴──────────────┴──────────┴─────────┴─────────────┴───────────────┘
```

---

## 🎯 MODAL DE EDIÇÃO (DUAS COLUNAS)

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│  ✏️ EDITAR RESTAURANTE                                             [❌ Fechar]  │
├─────────────────────────────────────────┬───────────────────────────────────────┤
│                                         │                                       │
│  📝 COLUNA ESQUERDA                     │  🎨 COLUNA DIREITA                   │
│  (CONTROLES)                            │  (LIVE PREVIEW)                      │
│                                         │                                       │
│  ┌───────────────────────────────────┐ │  ┌─────────────────────────────────┐ │
│  │ 📝 Informações Básicas            │ │  │                                 │ │
│  │                                   │ │  │  🏮 Logo    【 Sakura Sushi 】 │ │
│  │ Nome *                            │ │  │                                 │ │
│  │ ┌───────────────────────────────┐ │ │  │  ────────────────────────────  │ │
│  │ │ Sakura Sushi               [◀]│ │ │  │                                 │ │
│  │ └───────────────────────────────┘ │ │  │  🍱 Gyoza                       │ │
│  │                                   │ │  │  Entrada deliciosa              │ │
│  │ Slug (URL) *                      │ │  │  【 🟡 Promoção 】              │ │
│  │ ┌───────────────────────────────┐ │ │  │  ⭐⭐⭐⭐⭐              │ │
│  │ │ sakura                     [◀]│ │ │  │  R$ 18,00                       │ │
│  │ └───────────────────────────────┘ │ │  │  [➕ Adicionar ao Carrinho]    │ │
│  │                                   │ │  │                                 │ │
│  │ Email                             │ │  │  ────────────────────────────  │ │
│  │ ┌───────────────────────────────┐ │ │  │                                 │ │
│  │ │ contato@sakura.com            │ │ │  │  🍤 Harumaki                    │ │
│  │ └───────────────────────────────┘ │ │  │  Rolinho primavera              │ │
│  │                                   │ │  │  【 🟡 Destaque 】              │ │
│  │ Telefone                          │ │  │  ⭐⭐⭐⭐                │ │
│  │ ┌───────────────────────────────┐ │ │  │  R$ 15,00                       │ │
│  │ │ (11) 98765-4321               │ │ │  │  [➕ Adicionar ao Carrinho]    │ │
│  │ └───────────────────────────────┘ │ │  │                                 │ │
│  │                                   │ │  │  ────────────────────────────  │ │
│  │ Plano                             │ │  │                                 │ │
│  │ ┌───────────────────────────────┐ │ │  │  💬 Nota: As cores e fonte     │ │
│  │ │ ⭐ PRO                    [▼]│ │ │  │     mudam em tempo real!        │ │
│  │ └───────────────────────────────┘ │ │  │                                 │ │
│  └───────────────────────────────────┘ │  └─────────────────────────────────┘ │
│                                         │           ↑                           │
│  ┌───────────────────────────────────┐ │    Atualiza em < 16ms                │
│  │ 🎨 Personalização Visual          │ │    quando usuário mexe                │
│  │                                   │ │    nos controles                      │
│  │ Logo                              │ │                                       │
│  │ ┌───────────────────────────────┐ │ │                                       │
│  │ │ [📁 Escolher arquivo]         │ │ │                                       │
│  │ │ sakura-logo.png               │ │ │                                       │
│  │ │ ┌─────────────────────────┐   │ │ │                                       │
│  │ │ │  🏮                     │   │ │ │                                       │
│  │ │ │  Preview da logo       │   │ │ │                                       │
│  │ │ └─────────────────────────┘   │ │ │                                       │
│  │ └───────────────────────────────┘ │ │                                       │
│  │                                   │ │                                       │
│  │ Cor Principal                     │ │                                       │
│  │ ┌─────┐ ┌──────────────────────┐ │ │                                       │
│  │ │🟡[▼]│ │ #D4AF37              │ │ │                                       │
│  │ └─────┘ └──────────────────────┘ │ │                                       │
│  │                                   │ │                                       │
│  │ Cor de Fundo                      │ │                                       │
│  │ ┌─────┐ ┌──────────────────────┐ │ │                                       │
│  │ │⚫[▼]│ │ #0f172a              │ │ │                                       │
│  │ └─────┘ └──────────────────────┘ │ │                                       │
│  │                                   │ │                                       │
│  │ Família de Fonte                  │ │                                       │
│  │ ┌───────────────────────────────┐ │ │                                       │
│  │ │ Inter                     [▼]│ │ │                                       │
│  │ │ ├─ Playfair Display          │ │ │                                       │
│  │ │ ├─ Lato                       │ │ │                                       │
│  │ │ ├─ Roboto                     │ │ │                                       │
│  │ │ ├─ Montserrat                 │ │ │                                       │
│  │ │ └─ Courier New                │ │ │                                       │
│  │ └───────────────────────────────┘ │ │                                       │
│  └───────────────────────────────────┘ │                                       │
│                                         │                                       │
├─────────────────────────────────────────┴───────────────────────────────────────┤
│  [Cancelar]                                     [💾 Salvar Alterações]          │
└─────────────────────────────────────────────────────────────────────────────────┘
```

---

## 🔄 FLUXO DE ATUALIZAÇÃO EM TEMPO REAL

```
┌─────────────────┐
│  Usuário Digita │
│   "Sakura..."   │
└────────┬────────┘
         │
         ▼
┌─────────────────────────┐
│  react-hook-form        │
│  setValue('name', ...)  │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  watch() detecta        │
│  mudança                │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  watchedValues atualiza │
│  { name: "Sakura..." }  │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  BrandingPreview        │
│  recebe nova prop       │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  React re-renderiza     │
│  < 16ms (60fps)         │
└────────┬────────────────┘
         │
         ▼
┌─────────────────────────┐
│  Preview atualizado! ✨ │
│  Usuário vê mudança     │
└─────────────────────────┘

Tempo total: < 16ms
Performance: 60fps
Suavidade: Perfeita
```

---

## 🎨 COLOR PICKER INTERFACE

```
┌────────────────────────────────────┐
│  Cor Principal                     │
│                                    │
│  ┌─────────────┐  ┌──────────────┐│
│  │             │  │              ││
│  │    🟡       │  │  #D4AF37     ││
│  │  [Picker]   │  │  [Hex Input] ││
│  │             │  │              ││
│  └─────────────┘  └──────────────┘│
│       ↓                  ↓         │
│       └──────┬───────────┘         │
│              ▼                     │
│     Sincronizados!                 │
└────────────────────────────────────┘

Funcionalidades:
✅ Picker visual (HTML5)
✅ Input manual de HEX
✅ Validação de formato
✅ Sincronização bidirecional
✅ Preview em tempo real
```

---

## 📁 LOGO UPLOAD FLOW

```
┌──────────────┐
│ 1. Usuário   │
│    clica em  │
│    "Escolher"│
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 2. Seleciona │
│    arquivo   │
│    PNG/JPG   │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 3. FileReader│
│    lê arquivo│
│    como      │
│    base64    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 4. setLogo   │
│    Preview   │
│    (base64)  │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 5. Preview   │
│    atualiza  │
│    instantâne│
│    amente    │
└──────┬───────┘
       │
       ▼
┌──────────────┐
│ 6. Header do │
│    mockup    │
│    mostra    │
│    logo ✨   │
└──────────────┘
```

---

## 🔀 INTEGRAÇÃO FRONTEND ↔️ BACKEND

```
FRONTEND (React)                      BACKEND (Express)
────────────────                      ─────────────────

┌─────────────────┐                   ┌──────────────────┐
│ plan-manager.tsx│                   │ restaurants.ts   │
└────────┬────────┘                   └────────┬─────────┘
         │                                     │
         │  1. Buscar todos os restaurantes   │
         │  GET /api/admin/restaurants        │
         ├────────────────────────────────────▶│
         │                                     │
         │  2. Retorna array de restaurantes  │
         │◀────────────────────────────────────┤
         │  [{ id, name, slug, plan, ... }]   │
         │                                     │
         │  3. Usuário edita e salva          │
         │  PUT /api/admin/restaurants/:id    │
         ├────────────────────────────────────▶│
         │  { name, primaryColor, ... }       │
         │                                     │
         │  4. Valida dados                   │
         │                                     ├──┐
         │                                     │  │ Prisma
         │                                     │◀─┘ Client
         │                                     │
         │  5. Retorna restaurante atualizado │
         │◀────────────────────────────────────┤
         │  { id, name, slug, updatedAt, ...} │
         │                                     │
         │  6. Atualiza tabela local          │
┌────────▼────────┐                   └──────────────────┘
│ Toast: Sucesso! │
└─────────────────┘
```

---

## 🎯 ESTADOS DO COMPONENTE

```
┌──────────────────────────────────────────────────────┐
│  PLAN MANAGER STATE                                  │
├──────────────────────────────────────────────────────┤
│                                                      │
│  restaurants: Restaurant[]                           │
│  ├─ Lista de todos os restaurantes                  │
│  └─ Populada ao montar componente                   │
│                                                      │
│  isModalOpen: boolean                                │
│  ├─ Controla abertura do modal                      │
│  └─ true = modal visível                            │
│                                                      │
│  editingRestaurant: Restaurant | null                │
│  ├─ Restaurante sendo editado                       │
│  └─ null = criando novo                             │
│                                                      │
│  logoPreview: string | null                          │
│  ├─ Preview da logo (base64 ou URL)                 │
│  └─ Atualiza ao fazer upload                        │
│                                                      │
│  watchedValues: FormData                             │
│  ├─ Valores do formulário (react-hook-form)         │
│  └─ Atualiza em tempo real com watch()              │
│                                                      │
└──────────────────────────────────────────────────────┘
```

---

## 📊 STATS DASHBOARD

```
┌─────────────────────────────────────────────────────┐
│  📊 ESTATÍSTICAS                                    │
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐│
│  │   📍 TOTAL   │  │  🎖️ STARTER  │  │  ⭐ PRO   ││
│  │              │  │              │  │           ││
│  │      5       │  │      2       │  │     2     ││
│  │ Restaurantes │  │ Restaurantes │  │Restaurante││
│  │              │  │              │  │           ││
│  │   ───────    │  │   ───────    │  │  ───────  ││
│  │              │  │              │  │           ││
│  │   100%       │  │    40%       │  │    40%    ││
│  └──────────────┘  └──────────────┘  └───────────┘│
│                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────┐│
│  │ 💎 ENTERPRISE│  │  📈 CRESCIM. │  │  💰 MRR   ││
│  │              │  │              │  │           ││
│  │      1       │  │     +2       │  │  R$ 4.500 ││
│  │  Restaurante │  │  Este mês    │  │           ││
│  │              │  │              │  │  ↑ 25%    ││
│  │   ───────    │  │   ───────    │  │  ───────  ││
│  │              │  │              │  │           ││
│  │    20%       │  │   +66%       │  │  Previsto ││
│  └──────────────┘  └──────────────┘  └───────────┘│
└─────────────────────────────────────────────────────┘

Atualização: Tempo real
Fonte: API /api/admin/restaurants
```

---

## 🎨 PREVIEW MOCKUP ESTRUTURA

```
┌─────────────────────────────────────┐
│  LIVE PREVIEW                       │
│  ════════════════════════════════  │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  HEADER                       │ │
│  │  ┌──────┐                     │ │
│  │  │ 🏮   │  Sakura Sushi       │ │
│  │  │ Logo │                     │ │
│  │  └──────┘                     │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  PRODUTO 1                    │ │
│  │  ┌─────────────────────────┐  │ │
│  │  │ 🍱 Gyoza                │  │ │
│  │  │                         │  │ │
│  │  │ Entrada deliciosa       │  │ │
│  │  │                         │  │ │
│  │  │ [🟡 Promoção]           │  │ │
│  │  │ ⭐⭐⭐⭐⭐         │  │ │
│  │  │                         │  │ │
│  │  │ R$ 18,00                │  │ │
│  │  │                         │  │ │
│  │  │ [➕ Adicionar]          │  │ │
│  │  └─────────────────────────┘  │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │  PRODUTO 2                    │ │
│  │  ┌─────────────────────────┐  │ │
│  │  │ 🍤 Harumaki             │  │ │
│  │  │                         │  │ │
│  │  │ Rolinho primavera       │  │ │
│  │  │                         │  │ │
│  │  │ [🟡 Destaque]           │  │ │
│  │  │ ⭐⭐⭐⭐            │  │ │
│  │  │                         │  │ │
│  │  │ R$ 15,00                │  │ │
│  │  │                         │  │ │
│  │  │ [➕ Adicionar]          │  │ │
│  │  └─────────────────────────┘  │ │
│  └───────────────────────────────┘ │
│                                     │
│  💡 Todas as cores, fontes e logo  │
│     atualizam em tempo real!       │
└─────────────────────────────────────┘

Aplicação de Tema:
- primaryColor → badges, preços, botões
- bgColor → background do preview
- fontFamily → todos os textos
- logoUrl → header logo
```

---

## ✅ VALIDAÇÕES VISUAIS

```
INPUT COM ERRO:
┌────────────────────────────────┐
│ Slug (URL) *                   │
│ ┌────────────────────────────┐ │
│ │ Sakura Sushi           [❌]│ │  ← Border vermelho
│ └────────────────────────────┘ │
│ ⚠️ Apenas minúsculas e hífen   │  ← Mensagem de erro
└────────────────────────────────┘

INPUT VÁLIDO:
┌────────────────────────────────┐
│ Slug (URL) *                   │
│ ┌────────────────────────────┐ │
│ │ sakura-sushi           [✅]│ │  ← Border verde
│ └────────────────────────────┘ │
└────────────────────────────────┘

TOAST DE SUCESSO:
┌────────────────────────────────┐
│  ✅ Sucesso!                   │
│  Restaurante salvo com sucesso │
└────────────────────────────────┘

TOAST DE ERRO:
┌────────────────────────────────┐
│  ❌ Erro!                      │
│  Slug já está em uso           │
└────────────────────────────────┘
```

---

## 🚀 DEPLOYMENT FLOW

```
DESENVOLVIMENTO                PRODUÇÃO
───────────────                ─────────

┌──────────────┐              ┌──────────────┐
│ localhost    │              │ Vercel/AWS   │
│ :3000        │              │ app.com      │
└──────┬───────┘              └──────┬───────┘
       │                             │
       │ 1. Build                    │
       │ npm run build               │
       ├────────────────────────────▶│
       │                             │
       │ 2. Deploy                   │
       │ git push                    │
       ├────────────────────────────▶│
       │                             │
       │ 3. Live                     │
       │ app.com/admin/plan-manager  │
       │◀────────────────────────────┤
       │                             │
       
Checklist:
✅ Variables de ambiente
✅ Prisma migrate
✅ Seed data
✅ CDN para logos
✅ HTTPS
✅ Authentication
```

---

## 📱 RESPONSIVIDADE

```
DESKTOP (> 1024px):
┌────────────────┬─────────────────┐
│   Controles    │  Live Preview   │
│   (50%)        │  (50%)          │
└────────────────┴─────────────────┘

TABLET (768px - 1024px):
┌────────────────┬─────────────────┐
│   Controles    │  Live Preview   │
│   (40%)        │  (60%)          │
└────────────────┴─────────────────┘

MOBILE (< 768px):
┌────────────────┐
│   Controles    │
│   (100%)       │
├────────────────┤
│  Live Preview  │
│   (100%)       │
│   [Rolagem]    │
└────────────────┘
```

---

**Diagrama criado para:** Cardápio Digital Japonês  
**Feature:** Plan Manager com Live Preview  
**Status:** ✅ Implementado e Funcional
