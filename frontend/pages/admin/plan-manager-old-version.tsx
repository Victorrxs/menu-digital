/**
 * Plan Manager - Gerenciamento de Restaurantes (Tenants)
 * Interface administrativa com drawer lateral e live preview em tempo real
 */

import React, { useState, useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { 
  Plus, Edit2, Trash2, Smartphone, 
  Check, X, Upload, Palette, Globe, Layout, Search
} from 'lucide-react';

type PlanType = 'STARTER' | 'PRO' | 'ENTERPRISE';

interface RestaurantData {
  id: string;
  name: string;
  slug: string;
  plan: PlanType;
  email?: string;
  phone?: string;
  logoUrl?: string;
  primaryColor: string;
  bgColor: string;
  fontFamily: string;
  coverUrl?: string;
  planStartedAt?: string;
  logo?: any;
}

// --- LIVE PREVIEW COMPONENT (Smartphone Mockup) ---
const LivePreview = ({ values }: { values: any }) => {
  const primary = values.primaryColor || '#D4AF37';
  const bg = values.bgColor || '#0f172a';
  const font = values.fontFamily || 'Inter';
  const name = values.name || 'Nome do Restaurante';
  
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (values.logo && values.logo.length > 0) {
      const file = values.logo[0];
      const url = URL.createObjectURL(file);
      setLogoPreview(url);
      return () => URL.revokeObjectURL(url);
    } else if (values.logoUrl) {
      setLogoPreview(values.logoUrl);
    } else {
      setLogoPreview(null);
    }
  }, [values.logo, values.logoUrl]);

  return (
    <div className="relative mx-auto">
      {/* Moldura do Celular */}
      <div className="border-[8px] border-slate-800 rounded-[3rem] h-[640px] w-[340px] overflow-hidden shadow-2xl bg-black relative ring-1 ring-white/10">
        
        {/* Notch e Botões Laterais */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-6 w-32 bg-slate-800 rounded-b-xl z-20" />
        <div className="absolute top-24 -right-2.5 h-16 w-1 bg-slate-700 rounded-r-md" />
        <div className="absolute top-12 -left-2.5 h-8 w-1 bg-slate-700 rounded-l-md" />

        {/* Tela do App Simulado */}
        <div 
          className="h-full w-full overflow-y-auto transition-all duration-300 no-scrollbar"
          style={{ backgroundColor: bg, fontFamily: font, color: '#fff' }}
        >
          {/* Header do App */}
          <div className="pt-14 pb-4 px-6 flex justify-between items-center sticky top-0 z-10 backdrop-blur-md bg-opacity-80" style={{ backgroundColor: bg }}>
             {logoPreview ? (
                <img src={logoPreview} className="h-8 object-contain" alt="Logo" />
              ) : (
                <h1 className="font-bold text-lg leading-tight" style={{ color: primary }}>{name}</h1>
             )}
             <div className="w-8 h-8 rounded-full bg-white/10" />
          </div>

          {/* Banner Promocional */}
          <div className="mx-4 mt-2 mb-6 h-32 rounded-2xl bg-gradient-to-br from-white/10 to-transparent border border-white/5 relative overflow-hidden group">
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute bottom-4 left-4">
              <span className="text-xs font-bold uppercase tracking-wider mb-1 block opacity-70">Promoção</span>
              <span className="font-bold text-lg">Combo do Chef</span>
            </div>
          </div>

          {/* Filtros de Categoria */}
          <div className="pl-4 mb-6 overflow-x-auto flex gap-3 no-scrollbar pb-2">
            {['Destaques', 'Sushis', 'Bebidas', 'Sobremesas'].map((cat, i) => (
              <div 
                key={cat}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap shadow-sm transition-transform active:scale-95 cursor-pointer`}
                style={{ 
                  backgroundColor: i === 0 ? primary : 'rgba(255,255,255,0.05)', 
                  color: i === 0 ? '#000' : '#94a3b8',
                  boxShadow: i === 0 ? `0 4px 12px ${primary}40` : 'none'
                }}
              >
                {cat}
              </div>
            ))}
          </div>

          {/* Lista de Produtos Mockados */}
          <div className="px-4 space-y-4 pb-24">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-3 p-3 rounded-2xl border border-white/5 bg-white/5 backdrop-blur-sm hover:bg-white/10 transition-colors">
                <div className="w-20 h-20 bg-slate-700/50 rounded-xl shrink-0 animate-pulse" />
                <div className="flex-1 min-w-0 flex flex-col justify-between py-1">
                  <div>
                    <div className="h-4 w-3/4 bg-white/20 rounded mb-2" />
                    <div className="h-3 w-1/2 bg-white/10 rounded" />
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span style={{ color: primary }} className="font-bold">R$ 45,00</span>
                    <div 
                      className="w-7 h-7 rounded-full flex items-center justify-center text-black font-bold text-sm shadow-lg"
                      style={{ backgroundColor: primary }}
                    >
                      +
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Floating Action Button (Carrinho) */}
          <div className="absolute bottom-6 left-6 right-6 z-20">
            <div 
              className="w-full py-4 rounded-2xl font-bold text-center text-black shadow-xl flex items-center justify-between px-6 backdrop-blur-md bg-opacity-90"
              style={{ backgroundColor: primary }}
            >
              <span className="bg-black/20 px-2 py-1 rounded text-xs">2 itens</span>
              <span>Ver Carrinho</span>
              <span>R$ 90,00</span>
            </div>
          </div>
        </div>
      </div>
      
      {/* Reflexo decorativo */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/5 to-transparent rounded-r-[3rem] pointer-events-none" />
    </div>
  );
};

// --- PÁGINA PRINCIPAL ---
export default function PlanManager() {
  const [restaurants, setRestaurants] = useState<RestaurantData[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  const { register, handleSubmit, reset, control, setValue } = useForm({
    defaultValues: {
      name: '', slug: '', plan: 'PRO' as PlanType,
      primaryColor: '#D4AF37', bgColor: '#0f172a', fontFamily: 'Inter',
      logo: null, email: '', phone: '', logoUrl: ''
    }
  });

  // Observação em tempo real para preview
  const watchedValues = useWatch({ control });

  // Carregar restaurantes ao montar
  useEffect(() => {
    loadRestaurants();
  }, []);

  const loadRestaurants = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/admin/restaurants');
      if (response.ok) {
        const data = await response.json();
        setRestaurants(data);
      } else {
        // Fallback para localStorage
        const stored = localStorage.getItem('all_restaurants');
        if (stored) {
          setRestaurants(JSON.parse(stored));
        }
      }
    } catch (error) {
      console.error('Erro ao carregar restaurantes:', error);
      // Fallback para localStorage
      const stored = localStorage.getItem('all_restaurants');
      if (stored) {
        setRestaurants(JSON.parse(stored));
      }
    } finally {
      setIsLoading(false);
    }
  };

  const openNew = () => {
    setEditingId(null);
    reset({
      name: '', slug: '', plan: 'PRO',
      primaryColor: '#D4AF37', bgColor: '#0f172a', fontFamily: 'Inter', 
      logo: null, email: '', phone: '', logoUrl: ''
    });
    setIsDrawerOpen(true);
  };

  const openEdit = (tenant: RestaurantData) => {
    setEditingId(tenant.id);
    reset(tenant);
    setIsDrawerOpen(true);
  };

  const onSubmit = async (data: any) => {
    try {
      const newTenant = { ...data, id: editingId || Date.now().toString() };
      
      if (editingId) {
        // Atualizar
        const response = await fetch(`/api/admin/restaurants/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTenant),
        });

        if (response.ok) {
          const updated = await response.json();
          setRestaurants(prev => prev.map(t => t.id === editingId ? updated : t));
        } else {
          // Fallback localStorage
          setRestaurants(prev => prev.map(t => t.id === editingId ? newTenant : t));
          localStorage.setItem('all_restaurants', JSON.stringify(restaurants.map(t => t.id === editingId ? newTenant : t)));
        }
      } else {
        // Criar
        const response = await fetch('/api/admin/restaurants', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTenant),
        });

        if (response.ok) {
          const created = await response.json();
          setRestaurants(prev => [...prev, created]);
        } else {
          // Fallback localStorage
          setRestaurants(prev => [...prev, newTenant]);
          localStorage.setItem('all_restaurants', JSON.stringify([...restaurants, newTenant]));
        }
      }
      
      setIsDrawerOpen(false);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      // Salvar localmente em caso de erro
      const newTenant = { ...data, id: editingId || Date.now().toString() };
      if (editingId) {
        setRestaurants(prev => prev.map(t => t.id === editingId ? newTenant : t));
      } else {
        setRestaurants(prev => [...prev, newTenant]);
      }
      localStorage.setItem('all_restaurants', JSON.stringify(restaurants));
      setIsDrawerOpen(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja deletar este restaurante?')) return;

    try {
      const response = await fetch(`/api/admin/restaurants/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setRestaurants(prev => prev.filter(t => t.id !== id));
      } else {
        // Fallback localStorage
        const updated = restaurants.filter(t => t.id !== id);
        setRestaurants(updated);
        localStorage.setItem('all_restaurants', JSON.stringify(updated));
      }
    } catch (error) {
      console.error('Erro ao deletar:', error);
      // Deletar localmente
      const updated = restaurants.filter(t => t.id !== id);
      setRestaurants(updated);
      localStorage.setItem('all_restaurants', JSON.stringify(updated));
    }
  };

  const filteredRestaurants = restaurants.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.slug.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-amber-500/30">
      
      {/* Header Fixo */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-500">
              <Layout size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Gestão de Tenants</h1>
              <p className="text-xs text-slate-400 font-mono">SUPER ADMIN</p>
            </div>
          </div>
          
          <div className="flex gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text" 
                placeholder="Buscar restaurante..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:border-amber-500 outline-none w-64"
              />
            </div>
            <button 
              onClick={openNew}
              className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-lg shadow-amber-500/10 active:scale-95"
            >
              <Plus size={18} /> Novo Restaurante
            </button>
          </div>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="max-w-7xl mx-auto p-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-500"></div>
          </div>
        ) : (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-800/50 text-slate-400 uppercase text-xs font-bold tracking-wider">
                <tr>
                  <th className="p-5">Identidade Visual</th>
                  <th className="p-5">Acesso (Slug)</th>
                  <th className="p-5">Plano Ativo</th>
                  <th className="p-5 text-center">Cores</th>
                  <th className="p-5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {filteredRestaurants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-10 text-center text-slate-500">
                      {searchTerm ? 'Nenhum restaurante encontrado' : 'Nenhum restaurante cadastrado. Clique em "Novo Restaurante" para começar.'}
                    </td>
                  </tr>
                ) : (
                  filteredRestaurants.map(tenant => (
                    <tr key={tenant.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="p-5">
                        <div className="flex items-center gap-4">
                          <div 
                            className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg shadow-lg"
                            style={{ backgroundColor: tenant.primaryColor, color: '#000' }}
                          >
                            {tenant.logoUrl ? (
                              <img src={tenant.logoUrl} alt={tenant.name} className="w-full h-full object-cover rounded-xl" />
                            ) : (
                              tenant.name.substring(0,2).toUpperCase()
                            )}
                          </div>
                          <div>
                            <div className="font-bold text-white text-base">{tenant.name}</div>
                            <div className="text-xs text-slate-500">{tenant.fontFamily}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-5">
                        <a href={`/${tenant.slug}/menu`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-slate-400 hover:text-amber-500 transition-colors font-mono text-sm bg-slate-950 px-3 py-1 rounded border border-slate-800 w-fit">
                          <Globe size={12} />
                          /{tenant.slug}
                        </a>
                      </td>
                      <td className="p-5">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                          tenant.plan === 'ENTERPRISE' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                          tenant.plan === 'PRO' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                          'bg-slate-500/10 text-slate-400 border-slate-500/20'
                        }`}>
                          {tenant.plan}
                        </span>
                      </td>
                      <td className="p-5">
                        <div className="flex justify-center gap-2">
                          <div className="w-6 h-6 rounded-full border-2 border-slate-700 shadow-sm" style={{background: tenant.bgColor}} title="Fundo"/>
                          <div className="w-6 h-6 rounded-full border-2 border-slate-700 shadow-sm" style={{background: tenant.primaryColor}} title="Primária"/>
                        </div>
                      </td>
                      <td className="p-5 text-right">
                        <div className="flex justify-end gap-2 opacity-60 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(tenant)} className="p-2 hover:bg-slate-800 rounded-lg text-slate-300 hover:text-white transition-colors" title="Editar">
                            <Edit2 size={18} />
                          </button>
                          <button onClick={() => handleDelete(tenant.id)} className="p-2 hover:bg-red-900/20 rounded-lg text-slate-300 hover:text-red-400 transition-colors" title="Deletar">
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* DRAWER LATERAL (Editor) */}
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop Blur */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setIsDrawerOpen(false)} 
          />
          
          {/* Painel com Slide In */}
          <div className="relative w-full max-w-[90rem] bg-slate-950 shadow-2xl flex h-full border-l border-slate-800 animate-in slide-in-from-right duration-300">
            
            <button 
              onClick={() => setIsDrawerOpen(false)}
              className="absolute top-6 right-6 p-2 hover:bg-slate-800 rounded-full text-slate-400 hover:text-white transition-colors z-50"
            >
              <X size={24} />
            </button>

            <div className="flex w-full h-full">
              
              {/* ESQUERDA: Formulário de Configuração */}
              <div className="w-[40%] min-w-[500px] border-r border-slate-800 flex flex-col bg-slate-900">
                <div className="p-8 border-b border-slate-800">
                  <h2 className="text-2xl font-bold text-white mb-1">
                    {editingId ? 'Editar Restaurante' : 'Novo Restaurante'}
                  </h2>
                  <p className="text-slate-400 text-sm">Configure os dados de acesso e a identidade visual.</p>
                </div>

                <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                  
                  {/* Seção 1: Dados */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider mb-4">
                      <Globe size={14} /> Dados de Acesso
                    </div>
                    
                    <div className="grid grid-cols-1 gap-5">
                      <div className="form-group">
                        <label className="text-sm font-medium text-slate-300 mb-1.5 block">Nome do Restaurante</label>
                        <input 
                          {...register('name')} 
                          className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all placeholder:text-slate-600" 
                          placeholder="Ex: Master Sushi" 
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-1.5 block">Slug (URL)</label>
                          <div className="flex bg-slate-950 border border-slate-700 rounded-lg overflow-hidden focus-within:border-amber-500 focus-within:ring-1 focus-within:ring-amber-500 transition-all">
                            <span className="pl-3 py-3 text-slate-500 text-sm font-mono flex items-center">/</span>
                            <input 
                              {...register('slug')} 
                              className="flex-1 bg-transparent px-2 py-3 text-white outline-none font-mono text-sm placeholder:text-slate-600" 
                              placeholder="slug-url" 
                            />
                          </div>
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-1.5 block">Plano</label>
                          <select {...register('plan')} className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-3 text-white outline-none focus:border-amber-500">
                            <option value="STARTER">Starter</option>
                            <option value="PRO">Pro</option>
                            <option value="ENTERPRISE">Enterprise</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-1.5 block">Email</label>
                          <input 
                            {...register('email')} 
                            type="email"
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all placeholder:text-slate-600" 
                            placeholder="contato@restaurante.com" 
                          />
                        </div>
                        <div>
                          <label className="text-sm font-medium text-slate-300 mb-1.5 block">Telefone</label>
                          <input 
                            {...register('phone')} 
                            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-4 py-3 text-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 outline-none transition-all placeholder:text-slate-600" 
                            placeholder="(11) 99999-9999" 
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  <hr className="border-slate-800" />

                  {/* Seção 2: Branding */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider mb-4">
                      <Palette size={14} /> Branding & Estilo
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      {/* Cor Primária */}
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-1.5 block">Cor Primária</label>
                        <div className="flex gap-2">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-inner ring-1 ring-white/10">
                            <input 
                              type="color" 
                              {...register('primaryColor')} 
                              className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" 
                            />
                          </div>
                          <input 
                            {...register('primaryColor')} 
                            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 uppercase font-mono text-sm focus:border-purple-500 outline-none" 
                          />
                        </div>
                      </div>

                      {/* Cor de Fundo */}
                      <div>
                        <label className="text-sm font-medium text-slate-300 mb-1.5 block">Cor de Fundo</label>
                        <div className="flex gap-2">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden shadow-inner ring-1 ring-white/10">
                            <input 
                              type="color" 
                              {...register('bgColor')} 
                              className="absolute -top-2 -left-2 w-16 h-16 cursor-pointer p-0 border-0" 
                            />
                          </div>
                          <input 
                            {...register('bgColor')} 
                            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 uppercase font-mono text-sm focus:border-purple-500 outline-none" 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Tipografia */}
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-1.5 block">Tipografia</label>
                      <div className="grid grid-cols-2 gap-2">
                        {['Inter', 'Playfair Display', 'Lato', 'Courier Prime'].map(font => (
                          <div 
                            key={font}
                            onClick={() => setValue('fontFamily', font)}
                            className={`p-3 rounded-lg border cursor-pointer transition-all text-center ${
                              watchedValues.fontFamily === font 
                                ? 'border-amber-500 bg-amber-500/10 text-white' 
                                : 'border-slate-700 bg-slate-950 text-slate-400 hover:border-slate-600'
                            }`}
                          >
                            <span style={{ fontFamily: font }} className="text-sm">Abc</span>
                            <span className="block text-xs mt-1 opacity-60">{font}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Logo Upload */}
                    <div>
                      <label className="text-sm font-medium text-slate-300 mb-1.5 block">Logo do Restaurante</label>
                      <label className="block border-2 border-dashed border-slate-700 bg-slate-950 rounded-xl p-6 text-center hover:bg-slate-900 transition-colors cursor-pointer group">
                         <div className="w-10 h-10 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400 group-hover:text-white transition-colors">
                           <Upload size={18} />
                         </div>
                         <p className="text-sm text-slate-300 font-medium">Clique para enviar o logo</p>
                         <p className="text-xs text-slate-500 mt-1">SVG, PNG ou JPG (Max 2MB)</p>
                         <input type="file" {...register('logo')} className="hidden" accept="image/*" />
                      </label>
                    </div>
                  </div>
                </form>

                {/* Footer com Ações */}
                <div className="p-6 border-t border-slate-800 bg-slate-900 flex justify-between items-center">
                  <button type="button" onClick={() => setIsDrawerOpen(false)} className="text-slate-400 hover:text-white font-medium px-4">
                    Cancelar
                  </button>
                  <button onClick={handleSubmit(onSubmit)} className="bg-green-600 hover:bg-green-500 text-white font-bold px-8 py-3 rounded-xl flex items-center gap-2 shadow-lg shadow-green-900/20 transition-all active:scale-95">
                    <Check size={20} /> Salvar Restaurante
                  </button>
                </div>
              </div>

              {/* DIREITA: Live Preview Área */}
              <div className="flex-1 bg-slate-950 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-amber-500/5 pointer-events-none" />
                
                <div className="mb-6 flex items-center gap-2 px-4 py-2 bg-slate-800/50 backdrop-blur rounded-full border border-white/5 text-slate-300 text-xs font-bold uppercase tracking-widest shadow-xl z-10">
                  <Smartphone size={14} className="text-amber-500" /> Live Preview
                </div>

                {/* O Celular */}
                <div className="relative z-10 scale-95 lg:scale-100 transition-transform duration-500">
                  <LivePreview values={watchedValues} />
                </div>

                <div className="absolute bottom-8 text-center opacity-40">
                  <p className="text-xs font-mono text-slate-400">Preview em tempo real</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{__html: `
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgb(15, 23, 42);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgb(51, 65, 85);
          border-radius: 3px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgb(71, 85, 105);
        }
        
        /* Fix para animações que podem não estar no Tailwind */
        @keyframes slideInFromRight {
          from {
            transform: translateX(100%);
          }
          to {
            transform: translateX(0);
          }
        }
        
        .animate-in {
          animation-duration: 0.3s;
          animation-fill-mode: both;
        }
        
        .slide-in-from-right {
          animation-name: slideInFromRight;
        }
        
        /* Garantir que backdrop-blur funcione */
        .backdrop-blur-sm {
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
        }
        
        .backdrop-blur-md {
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
        }
        
        .backdrop-blur {
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }
      `}} />
    </div>
  );
}
