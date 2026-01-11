# 🎨 MIGRAÇÃO MULTI-TENANT WHITE-LABEL - GUIA COMPLETO

## 📋 RESUMO DA IMPLEMENTAÇÃO

Sistema migrado para arquitetura **SaaS Multi-Tenant White-Label**, permitindo que múltiplos restaurantes usem o mesmo código Front-end com identidades visuais personalizadas (cores, fontes, logos).

---

## ✅ O QUE FOI IMPLEMENTADO

### 1️⃣ **BANCO DE DADOS** (`schema.prisma`)
- ✅ Novo model `Restaurant` com campos de branding:
  - `slug` (unique) - Identificador na URL
  - `logoUrl` - Logo do restaurante
  - `primaryColor` - Cor principal (botões, destaques)
  - `bgColor` - Cor de fundo da aplicação
  - `fontFamily` - Fonte customizada
  - `coverUrl` - Imagem de capa
  - `plan` - Plano do restaurante (STARTER/PRO/ENTERPRISE)

### 2️⃣ **BACK-END** (`routes/config.ts`)
- ✅ Rota pública: `GET /api/config/:slug`
- ✅ Sem necessidade de autenticação
- ✅ Retorna tema + dados visuais
- ✅ Cache headers (5min browser, 10min CDN)

**Response exemplo:**
```json
{
  "id": "uuid",
  "name": "Sakura Sushi",
  "slug": "sakura",
  "plan": "PRO",
  "logoUrl": "https://...",
  "theme": {
    "primary": "#D4AF37",
    "background": "#0f172a",
    "font": "Inter"
  }
}
```

### 3️⃣ **FRONT-END**

#### **TenantContext.tsx** (Provider de Tema)
- ✅ Extrai slug da URL
- ✅ Busca configuração via API
- ✅ Injeta CSS Variables no `:root`
- ✅ Loading/Error states elegantes
- ✅ Atualiza meta tags dinamicamente

#### **tailwind.config.js** (Cores Dinâmicas)
```js
colors: {
  primary: 'var(--primary-color, #D4AF37)',
  background: 'var(--bg-color, #0f172a)',
}
```

#### **_app.tsx** (Wrapper Global)
- ✅ TenantProvider envolvendo toda aplicação
- ✅ Tema aplicado ANTES do render

---

## 🚀 COMO USAR

### 1️⃣ **Aplicar Migration**
```bash
cd backend
npx prisma migrate dev --name add_restaurant_model
```

### 2️⃣ **Gerar Prisma Client**
```bash
npx prisma generate
```

### 3️⃣ **Popular Banco (Seed)**
```bash
npx prisma db seed
# OU
ts-node prisma/seed-restaurants.ts
```

### 4️⃣ **Testar Temas**
Acesse:
- `http://localhost:3000/sakura/menu` → Tema Dourado/Preto
- `http://localhost:3000/ninjaroll/menu` → Tema Vermelho/Preto
- `http://localhost:3000/zengarden/menu` → Tema Verde/Branco
- `http://localhost:3000/tokyofusion/menu` → Tema Roxo/Preto

---

## 🎨 EXEMPLO DE REFATORAÇÃO DE COMPONENTE

### ❌ ANTES (Cores Fixas)
```tsx
<button className="bg-amber-500 text-slate-900">
  Adicionar ao Carrinho
</button>
```

### ✅ DEPOIS (Cores Dinâmicas)
```tsx
<button className="bg-primary text-background">
  Adicionar ao Carrinho
</button>
```

### 📝 Lista de Substituições
| Antes | Depois |
|-------|--------|
| `bg-amber-500` | `bg-primary` |
| `text-amber-500` | `text-primary` |
| `bg-slate-900` | `bg-background` |
| `font-sans` | `font-tenant` |
| `#D4AF37` (hex) | `var(--primary-color)` |

---

## 🔌 INTEGRAÇÃO COM PLAN-MANAGER

Adicione ao `plan-manager.tsx` para editar branding:

```tsx
const [branding, setBranding] = useState({
  logoUrl: '',
  primaryColor: '#D4AF37',
  bgColor: '#0f172a',
  fontFamily: 'Inter',
  coverUrl: '',
});

// Input de cor
<input
  type="color"
  value={branding.primaryColor}
  onChange={(e) => setBranding({...branding, primaryColor: e.target.value})}
/>

// Salvar no banco
const updateRestaurant = async (id: string) => {
  await fetch(`/api/restaurants/${id}`, {
    method: 'PUT',
    body: JSON.stringify({
      ...restaurant,
      primaryColor: branding.primaryColor,
      bgColor: branding.bgColor,
      // ...
    })
  });
};
```

---

## 📊 ESTRUTURA DE URL

| URL | Slug | Tema |
|-----|------|------|
| `/sakura/menu` | sakura | Dourado/Preto |
| `/ninjaroll/menu` | ninjaroll | Vermelho/Preto |
| `/admin/plan-manager` | - | Tema padrão |
| `/upgrade` | - | Tema padrão |

---

## 🛠️ CSS VARIABLES DISPONÍVEIS

Injetadas no `:root` pelo TenantProvider:

```css
--primary-color      /* Cor principal */
--primary-hover      /* Hover da cor principal */
--primary-light      /* Variação clara */
--bg-color           /* Fundo principal */
--bg-secondary       /* Fundo secundário */
--font-family        /* Fonte customizada */
```

---

## 🔥 PRÓXIMOS PASSOS (Opcional)

1. **Upload de Logo** - Integração com Cloudinary/S3
2. **Preview em Tempo Real** - Live preview no plan-manager
3. **Temas Pré-definidos** - Galeria de temas prontos
4. **Custom Fonts** - Upload de fontes customizadas
5. **Paleta de Cores** - Sugestões de harmonia cromática

---

## 🐛 TROUBLESHOOTING

### Cores não aplicam
- ✅ Verificar se TenantProvider está no `_app.tsx`
- ✅ Checar console por erros de API
- ✅ Confirmar se slug existe no banco

### API retorna 404
- ✅ Verificar se backend está rodando
- ✅ Confirmar rota: `GET /api/config/:slug`
- ✅ Testar: `curl http://localhost:4000/api/config/sakura`

### Loading infinito
- ✅ Verificar variável `NEXT_PUBLIC_API_URL` no `.env.local`
- ✅ Confirmar CORS no backend

---

## 📦 ARQUIVOS CRIADOS/MODIFICADOS

```
backend/
  prisma/
    ✅ schema.prisma (model Restaurant)
    ✅ seed-restaurants.ts (dados exemplo)
  src/
    routes/
      ✅ config.ts (rota pública)
    ✅ index.ts (registro da rota)

frontend/
  contexts/
    ✅ TenantContext.tsx (provider de tema)
  pages/
    ✅ _app.tsx (wrapper com TenantProvider)
  ✅ tailwind.config.js (cores dinâmicas)
```

---

## 🎯 CHECKLIST DE MIGRAÇÃO

- [x] Schema atualizado
- [x] Rota pública criada
- [x] TenantProvider implementado
- [x] Tailwind configurado
- [x] _app.tsx atualizado
- [ ] Componentes refatorados (bg-amber → bg-primary)
- [ ] Plan-manager com edição de branding
- [ ] Testes de carga (múltiplos tenants)

---

## 💡 EXEMPLO DE COMPONENTE COMPATÍVEL

```tsx
import { useTenant } from '../contexts/TenantContext';

export default function Header() {
  const { tenant } = useTenant();

  return (
    <header className="bg-background">
      {tenant?.logoUrl && (
        <img src={tenant.logoUrl} alt={tenant.name} />
      )}
      <h1 className="text-primary font-tenant">
        {tenant?.name || 'Menu Digital'}
      </h1>
    </header>
  );
}
```

---

🎉 **Implementação completa! Sistema pronto para Multi-Tenant.**
