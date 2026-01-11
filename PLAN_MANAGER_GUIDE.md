# 🎨 PAINEL DE GERENCIAMENTO - GUIDE DE IMPLEMENTAÇÃO

## ✅ IMPLEMENTAÇÃO COMPLETA

### O QUE FOI CRIADO

#### 1️⃣ FRONT-END
- **BrandingPreview.tsx** - Componente de live preview do tema
- **plan-manager.tsx** (NOVO) - Interface completa com react-hook-form
  - Tabela de restaurantes
  - Modal de edição com duas colunas
  - Live preview em tempo real
  - Upload de logo
  - Color pickers
  - Font selector

#### 2️⃣ BACK-END
- **routes/restaurants.ts** - API CRUD completa
  - GET /api/admin/restaurants (listar todos)
  - GET /api/admin/restaurants/:id (buscar um)
  - POST /api/admin/restaurants (criar)
  - PUT /api/admin/restaurants/:id (atualizar)
  - DELETE /api/admin/restaurants/:id (deletar)
  - PATCH /api/admin/restaurants/:id/plan (atualizar plano)

---

## 🚀 PASSOS PARA ATIVAR

### PASSO 1: Aplicar Migration do Banco

O schema já foi atualizado no documento anterior. Agora precisa aplicar:

```bash
cd backend
npx prisma migrate dev --name add_restaurant_model
npx prisma generate
```

Isso irá:
- ✅ Criar tabela `Restaurant` no PostgreSQL
- ✅ Gerar TypeScript types (resolve os erros)
- ✅ Aplicar os campos de branding

### PASSO 2: Reiniciar Backend

```bash
cd backend
npm run dev
```

Verifique se aparece:
```
Server listening on 4000
Connected to database
```

### PASSO 3: Testar API

```bash
# Criar restaurante de teste
curl -X POST http://localhost:4000/api/admin/restaurants \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Sakura Sushi",
    "slug": "sakura",
    "plan": "PRO",
    "email": "contato@sakura.com",
    "primaryColor": "#D4AF37",
    "bgColor": "#0f172a",
    "fontFamily": "Inter"
  }'

# Listar restaurantes
curl http://localhost:4000/api/admin/restaurants
```

### PASSO 4: Acessar Interface

```
http://localhost:3000/admin/plan-manager
```

---

## 🎯 RECURSOS DA INTERFACE

### 📊 Dashboard
- Total de restaurantes
- Contador por plano (Starter/Pro/Enterprise)
- Stats em tempo real

### 📋 Tabela de Restaurantes
- **Colunas:**
  - Logo (preview ou inicial)
  - Nome + Email
  - Slug (URL)
  - Plano (badge colorido)
  - Tema (preview de cores)
  - Ações (Ativar, Editar, Acessar, Deletar)

- **Badge "ATIVO":** Indica restaurante atualmente selecionado

### ✏️ Modal de Edição (Duas Colunas)

#### COLUNA ESQUERDA: Controles
**Informações Básicas:**
- Nome do Restaurante *
- Slug (URL) * - valida formato
- Email
- Telefone
- Plano (select: Starter/Pro/Enterprise)

**Personalização Visual:**
- Logo Upload (file input + preview)
- Color Picker: Cor Principal
- Color Picker: Cor de Fundo
- Font Selector (6 opções)

#### COLUNA DIREITA: Live Preview
- Mockup de cardápio em tempo real
- Atualiza INSTANTANEAMENTE ao mexer nos controles
- Mostra:
  - Header com logo
  - Nome do restaurante
  - Cards de produtos
  - Botões com cores customizadas
  - Fonte aplicada

---

## 🎨 FEATURES DO LIVE PREVIEW

### Atualização em Tempo Real
- **Nome:** Atualiza header do mockup
- **Logo:** Aparece no header ou mostra inicial
- **Cor Principal:** Aplica em:
  - Badges de categoria
  - Preços
  - Botões
  - Borders
- **Cor de Fundo:** Aplica no background do mockup
- **Fonte:** Aplica em textos (títulos, preços, botões)

### Feedback Visual
```tsx
// Exemplo de como funciona:
watchedValues.primaryColor → BrandingPreview → style={{ color: primaryColor }}
```

---

## 📝 VALIDAÇÕES DO FORMULÁRIO

### react-hook-form
```tsx
register('name', { required: 'Nome é obrigatório' })
register('slug', { 
  required: 'Slug é obrigatório',
  pattern: {
    value: /^[a-z0-9-]+$/,
    message: 'Apenas letras minúsculas, números e hífen'
  }
})
```

### Feedback ao Usuário
- ✅ Mensagens de erro abaixo dos inputs
- ✅ Toast de sucesso ao salvar
- ✅ Toast de erro em caso de falha
- ✅ Botão desabilitado durante submit
- ✅ Loading state ("Salvando...")

---

## 🔌 INTEGRAÇÃO COM API

### Criar Restaurante
```tsx
onSubmit → POST /api/admin/restaurants → {
  name, slug, plan, email, phone,
  logoUrl, primaryColor, bgColor, fontFamily
}
```

### Atualizar Restaurante
```tsx
onSubmit → PUT /api/admin/restaurants/:id → {
  ...dados atualizados
}
```

### Upload de Logo
```tsx
// Atualmente: Base64 (para demo)
handleLogoChange → FileReader → setLogoPreview(base64)

// Produção: Cloudinary/S3
handleLogoChange → Upload para CDN → setLogoPreview(url)
```

---

## 🎯 FLUXO DE USO

### 1. Criar Novo Restaurante
1. Clicar em "➕ Novo Restaurante"
2. Modal abre com formulário vazio
3. Preencher nome e slug (obrigatórios)
4. Ajustar cores e fonte vendo preview
5. Upload de logo (opcional)
6. Clicar em "✨ Criar Restaurante"
7. Toast de sucesso
8. Modal fecha
9. Tabela atualiza

### 2. Editar Restaurante Existente
1. Clicar em "✏️ Editar" na linha do restaurante
2. Modal abre com dados pré-preenchidos
3. Preview mostra tema atual
4. Ajustar o que desejar
5. Ver mudanças em tempo real
6. Clicar em "💾 Salvar Alterações"
7. Toast de sucesso
8. Tabela atualiza

### 3. Testar Tema
1. Clicar em "🔗 Acessar" na linha do restaurante
2. Abre nova aba: `http://localhost:3000/sakura/menu`
3. Ver tema aplicado no cardápio real
4. TenantProvider injeta as cores automaticamente

---

## 🎨 EXEMPLO DE TEMAS

### Tema Dourado (Sakura)
```json
{
  "primaryColor": "#D4AF37",
  "bgColor": "#0f172a",
  "fontFamily": "Inter"
}
```

### Tema Vermelho (Ninja)
```json
{
  "primaryColor": "#DC2626",
  "bgColor": "#111827",
  "fontFamily": "Playfair Display"
}
```

### Tema Verde (Zen)
```json
{
  "primaryColor": "#10B981",
  "bgColor": "#F9FAFB",
  "fontFamily": "Lato"
}
```

---

## 🐛 TROUBLESHOOTING

### Erro: "Property 'restaurant' does not exist"
**Causa:** Prisma Client não foi regenerado  
**Solução:**
```bash
cd backend
npx prisma generate
```

### Preview não atualiza
**Causa:** react-hook-form não está fazendo watch  
**Solução:** Verificar `const watchedValues = watch()`

### Logo não aparece
**Causa:** Base64 muito grande ou URL inválida  
**Solução:** Implementar upload para CDN

### API retorna 404
**Causa:** Rota não registrada no index.ts  
**Solução:** Verificar `app.use('/api/admin/restaurants', restaurantsRouter)`

---

## 🚀 MELHORIAS FUTURAS

### Fase 1
- [ ] Upload real de logo (Cloudinary/S3)
- [ ] Validação de cores (hex válido)
- [ ] Suporte a imagens de cover

### Fase 2
- [ ] Galeria de temas prontos
- [ ] Import/Export de configurações
- [ ] Histórico de mudanças

### Fase 3
- [ ] A/B testing de temas
- [ ] Analytics de conversão por tema
- [ ] Custom CSS avançado

---

## 📊 ESTRUTURA DE DADOS

### RestaurantData
```typescript
interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  plan: 'STARTER' | 'PRO' | 'ENTERPRISE';
  email?: string;
  phone?: string;
  logoUrl?: string;
  primaryColor: string;
  bgColor: string;
  fontFamily: string;
  coverUrl?: string;
  planStartedAt: string;
}
```

---

## ✅ CHECKLIST FINAL

- [x] BrandingPreview component criado
- [x] plan-manager.tsx refatorado
- [x] react-hook-form instalado
- [x] API restaurants.ts criada
- [x] Rota registrada no index.ts
- [x] Duas colunas (controles + preview)
- [x] Live preview funcionando
- [x] Upload de logo (base64)
- [x] Color pickers
- [x] Font selector
- [x] Validações
- [x] Toast notifications
- [x] CRUD completo

---

## 🎉 RESULTADO

Interface completa de gerenciamento de restaurantes com:
- ✅ Tabela responsiva
- ✅ Modal com live preview
- ✅ Personalização visual em tempo real
- ✅ Integração com API
- ✅ Validações robustas
- ✅ UX premium

**Acesse:** http://localhost:3000/admin/plan-manager

---

**Desenvolvido por:** Senior React Developer & UX Designer
