import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { useForm, useWatch, useFormState } from 'react-hook-form';
import { 
  Plus, Edit2, Trash2, Smartphone, 
  Check, X, Upload, Palette, Globe, Layout, Search, Store
} from 'lucide-react';

// Função para converter HSL para HEX - memoizada
const hslToHex = (hsl) => {
  const match = hsl.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
  if (!match) return '#000000';
  
  const h = parseInt(match[1]) / 360;
  const s = parseInt(match[2]) / 100;
  const l = parseInt(match[3]) / 100;

  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h * 6) % 2 - 1));
  const m = l - c / 2;
  
  let r, g, b;
  if (h < 1/6) [r, g, b] = [c, x, 0];
  else if (h < 2/6) [r, g, b] = [x, c, 0];
  else if (h < 3/6) [r, g, b] = [0, c, x];
  else if (h < 4/6) [r, g, b] = [0, x, c];
  else if (h < 5/6) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];

  const toHex = (val) => {
    const hex = Math.round((val + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

// Paleta de cores predefinidas
const COLOR_PALETTE = {
  primary: ['#D4AF37', '#DC2626', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#06B6D4'],
  background: ['#0f172a', '#111827', '#1a1a2e', '#16213e', '#0f3460', '#533483', '#2d1b69', '#1a0033']
};

// Gerar grade cromática otimizada (reduzida para performance)
const generateColorGrid = () => {
  const colors = [];
  const hues = [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330];
  const saturations = [100, 70, 40];
  const lightnesses = [50, 60, 40];
  
  for (let h of hues) {
    for (let s of saturations) {
      for (let l of lightnesses) {
        colors.push(`hsl(${h}, ${s}%, ${l}%)`);
      }
    }
  }
  return colors;
};

const CHROMATIC_GRID = generateColorGrid();

// --- MOCK DATA ---
const INITIAL_TENANTS = [
  { id: 1, name: 'Sakura Sushi', slug: 'sakura', plan: 'PRO', primaryColor: '#D4AF37', bgColor: '#0f172a', fontFamily: 'Inter', logo: null },
  { id: 2, name: 'Ninja Roll', slug: 'ninjaroll', plan: 'ENTERPRISE', primaryColor: '#DC2626', bgColor: '#111827', fontFamily: 'Playfair Display', logo: null },
];

// --- COMPONENTES AUXILIARES ---

// Grade de cores predefinidas
const ColorGrid = ({ colors, selectedColor, onColorSelect }: any) => (
  <div className="grid grid-cols-4 gap-2">
    {colors.map((color: string) => (
      <button
        key={color}
        type="button"
        onClick={() => onColorSelect(color)}
        className={`w-full aspect-square rounded-lg transition-all border-2 transform hover:scale-110 ${
          selectedColor === color 
            ? 'border-white ring-2 ring-offset-2 ring-offset-slate-900 ring-slate-400' 
            : 'border-slate-700 hover:border-slate-600'
        }`}
        style={{ backgroundColor: color }}
        title={color}
      />
    ))}
  </div>
);

// Grade cromática estilo Paint
const ChromaticGrid = ({ onColorSelect }: any) => (
  <div className="grid gap-1 p-3 bg-slate-950 rounded-lg border border-slate-700" style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}>
    {CHROMATIC_GRID.map((color, idx) => (
      <button
        key={idx}
        type="button"
        onClick={() => onColorSelect(hslToHex(color))}
        className="w-full aspect-square rounded transition-all hover:scale-125 hover:shadow-lg border border-slate-600 hover:border-white"
        style={{ backgroundColor: color }}
        title={color}
      />
    ))}
  </div>
);

// 1. Live Preview (Celular Interativo) - Memoizado
const LivePreview = memo<any>(function LivePreviewComponent({ control }: any) {
  // useWatch com control para reatividade
  const watchedValues = useWatch({ control });
  
  // Valores padrão (Fallbacks) para não quebrar a tela
  const primary = watchedValues?.primaryColor || '#D4AF37';
  const bg = watchedValues?.bgColor || '#0f172a';
  const font = watchedValues?.fontFamily || 'Inter';
  const displayName = watchedValues?.name || 'Nome do Restaurante';
  const logo = watchedValues?.logo;
  
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Lógica segura para preview de imagem
  useEffect(() => {
    if (logo && logo.length > 0) {
      const file = logo[0];
      const url = URL.createObjectURL(file);
      setLogoPreview(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setLogoPreview(null);
    }
  }, [logo]);

  return (
    <div className="relative mx-auto transform transition-all duration-300 hover:scale-[1.02]">
      {/* Corpo do Celular */}
      <div className="border-[12px] border-gray-900 rounded-[3rem] h-[680px] w-[360px] overflow-hidden shadow-2xl bg-black relative ring-4 ring-gray-800">
        
        {/* Botões Físicos e Câmera */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-7 w-40 bg-gray-900 rounded-b-2xl z-30 flex justify-center items-center">
            <div className="w-16 h-1.5 bg-gray-800 rounded-full opacity-50"></div>
        </div>
        <div className="absolute top-28 -right-3.5 h-20 w-1.5 bg-gray-800 rounded-r-md shadow-lg" />
        <div className="absolute top-16 -left-3.5 h-10 w-1.5 bg-gray-800 rounded-l-md shadow-lg" />

        {/* TELA DO APP */}
        <div 
          className="h-full w-full overflow-y-auto no-scrollbar relative"
          style={{ backgroundColor: bg, fontFamily: font, color: '#fff' }}
        >
          {/* Header */}
          <div className="pt-16 pb-6 px-6 sticky top-0 z-20 transition-colors duration-300 bg-opacity-95 backdrop-blur-sm" style={{ backgroundColor: bg }}>
             <div className="flex justify-between items-center">
               {logoPreview ? (
                  <img src={logoPreview} className="h-10 object-contain max-w-[150px]" alt="Logo" />
                ) : (
                  <h1 className="font-bold text-2xl tracking-tight" style={{ color: primary }}>{displayName}</h1>
               )}
               <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center border border-white/5">
                  <span className="text-xs font-bold">👤</span>
               </div>
             </div>
          </div>

          {/* Área de Conteúdo */}
          <div className="px-6 pb-24 space-y-8">
            
            {/* Banner Destaque */}
            <div className="aspect-video rounded-3xl bg-gradient-to-br from-white/10 to-transparent border border-white/10 relative overflow-hidden shadow-lg group">
              <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-all" />
              <div className="absolute bottom-5 left-5">
                <span className="px-2 py-1 rounded bg-white/20 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md border border-white/10">Novidade</span>
                <h3 className="font-bold text-xl mt-2 leading-tight">Omakase Premium</h3>
                <p className="text-xs opacity-80 mt-1">Experimente o melhor do Chef</p>
              </div>
            </div>

            {/* Categorias (Pílulas) */}
            <div>
              <h3 className="text-sm font-bold opacity-50 uppercase tracking-widest mb-3 px-1">Cardápio</h3>
              <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                {['Populares', 'Sushis', 'Temakis', 'Bebidas'].map((cat, i) => (
                  <div 
                    key={cat}
                    className="px-5 py-2.5 rounded-full text-sm font-bold whitespace-nowrap shadow-sm transition-all"
                    style={{ 
                      backgroundColor: i === 0 ? primary : 'rgba(255,255,255,0.03)', 
                      color: i === 0 ? '#000' : '#fff',
                      border: i === 0 ? 'none' : '1px solid rgba(255,255,255,0.1)'
                    }}
                  >
                    {cat}
                  </div>
                ))}
              </div>
            </div>

            {/* Lista de Produtos */}
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex gap-4 p-3 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-all active:scale-[0.98]">
                  <div className="w-24 h-24 bg-gray-800/50 rounded-xl shrink-0" />
                  <div className="flex-1 flex flex-col justify-between py-1">
                    <div>
                      <div className="h-4 w-3/4 bg-white/20 rounded mb-2" />
                      <div className="h-3 w-1/2 bg-white/10 rounded" />
                    </div>
                    <div className="flex justify-between items-end">
                      <span style={{ color: primary }} className="font-bold text-lg">R$ 45,90</span>
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-black font-bold shadow-lg transform transition-transform active:scale-90"
                        style={{ backgroundColor: primary }}
                      >
                        +
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tab Bar Flutuante */}
          <div className="absolute bottom-8 left-6 right-6 z-20">
            <div 
              className="w-full h-16 rounded-2xl flex items-center justify-between px-8 shadow-2xl backdrop-blur-xl border border-white/10"
              style={{ backgroundColor: 'rgba(20,20,20,0.8)' }}
            >
              <div className="flex flex-col items-center gap-1 opacity-100" style={{ color: primary }}>
                <div className="w-5 h-5 rounded bg-current opacity-20" />
                <span className="text-[10px] font-bold">Home</span>
              </div>
              <div className="flex flex-col items-center gap-1 opacity-40">
                <div className="w-5 h-5 rounded bg-white opacity-20" />
                <span className="text-[10px] font-bold">Busca</span>
              </div>
              <div className="flex flex-col items-center gap-1 opacity-40">
                <div className="w-5 h-5 rounded bg-white opacity-20" />
                <span className="text-[10px] font-bold">Pedidos</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
});
LivePreview.displayName = 'LivePreview';

// --- PÁGINA PRINCIPAL ---

export default function SuperAdminTenants() {
  const [tenants, setTenants] = useState(INITIAL_TENANTS);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { register, handleSubmit, reset, control, setValue, watch } = useForm({
    defaultValues: {
      name: '', slug: '', plan: 'PRO',
      primaryColor: '#D4AF37', bgColor: '#0f172a', fontFamily: 'Inter',
      logo: null
    }
  });

  // useWatch para valores reativos (melhor que watch() direto)
  const watchedValues = useWatch({ control });

  // Callbacks otimizados com useCallback
  const handlePrimaryColorChange = useCallback((color: string) => {
    setValue('primaryColor', color);
  }, [setValue]);

  const handleBgColorChange = useCallback((color: string) => {
    setValue('bgColor', color);
  }, [setValue]);

  const handleFontChange = useCallback((font: string) => {
    setValue('fontFamily', font);
  }, [setValue]);

  const openNew = () => {
    setEditingId(null);
    reset({ name: '', slug: '', plan: 'PRO', primaryColor: '#D4AF37', bgColor: '#0f172a', fontFamily: 'Inter', logo: null });
    setIsDrawerOpen(true);
  };

  const openEdit = (tenant) => {
    setEditingId(tenant.id);
    reset(tenant);
    setIsDrawerOpen(true);
  };

  const onSubmit = async (data) => {
    const newTenant = { ...data, id: editingId || Date.now() };
    if (editingId) {
      setTenants(prev => prev.map(t => t.id === editingId ? newTenant : t));
    } else {
      setTenants(prev => [...prev, newTenant]);
    }
    setIsDrawerOpen(false);
  };

  return (
    <div className="admin-ui min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-amber-500/30">
      
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl shadow-lg shadow-amber-900/20 text-white">
              <Store size={24} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Gestão de Restaurantes</h1>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                SISTEMA OPERACIONAL
              </div>
            </div>
          </div>
          
          <button 
            onClick={openNew}
            className="group bg-slate-100 hover:bg-white text-slate-900 font-bold px-5 py-2.5 rounded-xl flex items-center gap-2 transition-all shadow-[0_0_20px_-5px_rgba(255,255,255,0.3)] active:scale-95"
          >
            <Plus size={18} className="group-hover:rotate-90 transition-transform" /> 
            Novo Cliente
          </button>
        </div>
      </header>

      {/* Lista Principal */}
      <main className="max-w-7xl mx-auto p-6">
        <div className="grid gap-4">
          {tenants.map(tenant => (
            <div 
              key={tenant.id} 
              className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex items-center justify-between hover:border-slate-700 hover:bg-slate-900 transition-all group"
            >
              <div className="flex items-center gap-5">
                <div 
                  className="w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-xl shadow-lg border border-white/5"
                  style={{ backgroundColor: tenant.primaryColor, color: '#000' }}
                >
                  {tenant.name.substring(0,2).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white mb-1">{tenant.name}</h3>
                  <div className="flex items-center gap-3 text-sm text-slate-400">
                    <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 font-mono text-xs">
                      /{tenant.slug}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-slate-600" />
                    <span>{tenant.plan}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex -space-x-2">
                  <div className="w-8 h-8 rounded-full border-2 border-slate-900 shadow-sm" style={{background: tenant.bgColor}} title="Fundo"/>
                  <div className="w-8 h-8 rounded-full border-2 border-slate-900 shadow-sm" style={{background: tenant.primaryColor}} title="Primária"/>
                </div>
                
                <div className="h-8 w-px bg-slate-800" />

                <div className="flex gap-2">
                  <button onClick={() => openEdit(tenant)} className="p-2.5 hover:bg-slate-800 rounded-xl text-slate-400 hover:text-white transition-colors">
                    <Edit2 size={18} />
                  </button>
                  <button className="p-2.5 hover:bg-red-500/10 rounded-xl text-slate-400 hover:text-red-500 transition-colors">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* DRAWER EDITOR (Overlay) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex overflow-hidden">
          <div 
            className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsDrawerOpen(false)} 
          />
          
          <div className="absolute right-0 top-0 bottom-0 w-full max-w-[95vw] md:max-w-[1400px] bg-slate-950 shadow-2xl flex border-l border-slate-800 animate-in slide-in-from-right duration-300">
            
            {/* Lado Esquerdo: Controles */}
            <div className="w-[450px] flex-shrink-0 border-r border-slate-800 bg-slate-900 flex flex-col">
              <div className="p-6 border-b border-slate-800 flex justify-between items-center bg-slate-900 z-10">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Palette size={20} className="text-amber-500" />
                  Personalizar
                </h2>
                <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400">
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
                
                {/* Grupo 1: Identidade */}
                <section>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Informações Básicas</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1.5">Nome Fantasia</label>
                      <input {...register('name')} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 outline-none transition-all placeholder:text-slate-700" placeholder="Ex: Master Sushi" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Slug URL</label>
                        <input {...register('slug')} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white font-mono text-sm focus:border-amber-500 outline-none" placeholder="slug" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-slate-300 mb-1.5">Plano</label>
                        <select {...register('plan')} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white outline-none focus:border-amber-500">
                          <option value="PRO">Pro</option>
                          <option value="ENTERPRISE">Enterprise</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </section>

                <hr className="border-slate-800" />

                {/* Grupo 2: Cores */}
                <section>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Cores da Marca</h3>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-3">Cor Principal</label>
                      
                      {/* Grade Predefinida */}
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Cores Predefinidas</p>
                        <ColorGrid 
                          colors={COLOR_PALETTE.primary}
                          selectedColor={watchedValues.primaryColor}
                          onColorSelect={handlePrimaryColorChange}
                        />
                      </div>

                      {/* Grade Cromática */}
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Grade Cromática</p>
                        <ChromaticGrid 
                          onColorSelect={handlePrimaryColorChange}
                        />
                      </div>

                      {/* Input Manual */}
                      <div className="flex gap-3 items-center bg-slate-950 p-2 rounded-xl border border-slate-700">
                        <input type="color" {...register('primaryColor')} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0 p-0" />
                        <input {...register('primaryColor')} className="w-full bg-transparent text-sm font-mono uppercase text-slate-300 outline-none" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-3">Cor de Fundo</label>
                      
                      {/* Grade Predefinida */}
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Cores Predefinidas</p>
                        <ColorGrid 
                          colors={COLOR_PALETTE.background}
                          selectedColor={watchedValues.bgColor}
                          onColorSelect={handleBgColorChange}
                        />
                      </div>

                      {/* Grade Cromática */}
                      <div className="mb-4">
                        <p className="text-xs text-slate-500 mb-2">Grade Cromática</p>
                        <ChromaticGrid 
                          onColorSelect={handleBgColorChange}
                        />
                      </div>

                      {/* Input Manual */}
                      <div className="flex gap-3 items-center bg-slate-950 p-2 rounded-xl border border-slate-700">
                        <input type="color" {...register('bgColor')} className="w-10 h-10 rounded-lg cursor-pointer bg-transparent border-0 p-0" />
                        <input {...register('bgColor')} className="w-full bg-transparent text-sm font-mono uppercase text-slate-300 outline-none" />
                      </div>
                    </div>
                  </div>
                </section>

                <hr className="border-slate-800" />

                {/* Grupo 3: Fonte e Logo */}
                <section>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Estilo & Assets</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Tipografia</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Inter', 'Playfair Display', 'Lato', 'Courier Prime'].map(font => (
                          <div 
                            key={font}
                            onClick={() => setValue('fontFamily', font)}
                            className={`bg-slate-950 border p-3 rounded-lg text-center cursor-pointer transition-all ${
                              watchedValues.fontFamily === font 
                                ? 'border-amber-500 ring-2 ring-amber-500/30' 
                                : 'border-slate-800 hover:border-amber-500/50'
                            }`}
                          >
                            <span style={{ fontFamily: font }} className="text-white text-lg">Aa</span>
                            <span className="block text-[10px] text-slate-500 uppercase mt-1">{font.split(' ')[0]}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-2">Logo</label>
                      <div className="border-2 border-dashed border-slate-800 rounded-xl p-8 text-center hover:bg-slate-950/50 hover:border-slate-600 transition-all cursor-pointer relative">
                        <input type="file" {...register('logo')} className="absolute inset-0 opacity-0 cursor-pointer" accept="image/*" />
                        <Upload className="mx-auto text-slate-600 mb-2" />
                        <span className="text-sm text-slate-400">Clique para upload</span>
                      </div>
                    </div>
                  </div>
                </section>

              </form>

              <div className="p-6 border-t border-slate-800 bg-slate-900">
                <button onClick={handleSubmit(onSubmit)} className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-green-900/20 transition-all active:scale-95">
                  <Check size={20} /> Salvar Alterações
                </button>
              </div>
            </div>

            {/* Lado Direito: Preview (Fixo e Centralizado) */}
            <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center relative p-10">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800 via-slate-950 to-slate-950" />
              
              <div className="mb-8 text-center relative z-10">
                <h3 className="text-2xl font-bold text-white mb-2">Visualização em Tempo Real</h3>
                <p className="text-slate-400">Veja como o cardápio ficará no celular do cliente.</p>
              </div>

              {/* Passando CONTROL para o Preview observar mudanças */}
              <div className="relative z-10">
                {/* @ts-ignore */}
                <LivePreview control={control} />
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
