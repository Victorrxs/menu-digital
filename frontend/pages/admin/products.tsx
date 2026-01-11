import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { toast } from 'sonner';
import { 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Image as ImageIcon, 
  Upload, 
  X, 
  RefreshCw,
  ChefHat,
  Flame,
  Eye,
  EyeOff,
  Save,
  Package,
  Sparkles,
  FileText,
  DollarSign,
  Tag,
  Check,
  AlertCircle,
  Camera,
  Lock,
  User,
  LogOut
} from 'lucide-react';

interface CustomProduct {
  id: string;
  name: string;
  description: string;
  price: string;
  category: string;
  image?: string;
  is_available?: boolean;
  isChefChoice?: boolean;
  isPopular?: boolean;
}

const defaultProduct: Omit<CustomProduct, 'id'> = {
  name: '',
  description: '',
  price: '',
  category: 'Entradas Frias',
  image: '',
  is_available: true,
  isChefChoice: false,
  isPopular: false
};

const CATEGORIES = [
  'Entradas Frias',
  'Entradas Quentes',
  'Sashimi',
  'Niguiri & Jow',
  'Temakis',
  'Rolls / Makis',
  'Especiais da Casa',
  'Combinados & Barcas',
  'Cozinha Quente',
  'Vegetariano / Vegano',
  'Menu Kids',
  'Bebidas Não Alcoólicas',
  'Cervejas & Sakes',
  'Sobremesas'
];

const CATEGORY_ICONS: Record<string, string> = {
  'Entradas Frias': '🥗',
  'Entradas Quentes': '🍲',
  'Sashimi': '🍣',
  'Niguiri & Jow': '🍱',
  'Temakis': '🌯',
  'Rolls / Makis': '🍙',
  'Especiais da Casa': '⭐',
  'Combinados & Barcas': '🚣',
  'Cozinha Quente': '🔥',
  'Vegetariano / Vegano': '🥬',
  'Menu Kids': '👶',
  'Bebidas Não Alcoólicas': '🥤',
  'Cervejas & Sakes': '🍺',
  'Sobremesas': '🍨'
};

function grammarCorrect(text: string): string {
  if (!text) return text;
  let cleaned = text.replace(/\s+/g, ' ').trim();
  cleaned = cleaned.replace(/(^\w|[.!?]\s+\w)/g, s => s.toUpperCase());
  if (!/[.!?]$/.test(cleaned)) cleaned += '.';
  return cleaned;
}

function improveMarketing(text: string): string {
  if (!text) return text;
  const adjectives = ['exclusivo', 'premium', 'sofisticado', 'artesanal', 'irresistível'];
  let improved = grammarCorrect(text);
  adjectives.forEach(adj => {
    if (!improved.includes(adj)) {
      improved = improved.replace(/(\b[\wçãõáéíóú]+\b)/, `$1 ${adj}`);
    }
  });
  if (!/sabor/i.test(improved)) {
    improved += ' Experiência de sabor incomparável.';
  }
  return improved;
}

function normalizeCategory(cat: string): string {
  if (!cat) return CATEGORIES[0];
  const clean = cat.toLowerCase().trim();
  const found = CATEGORIES.find(c => c.toLowerCase() === clean);
  return found || cat;
}

// Componente de Botão reutilizável
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  fullWidth?: boolean;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  onClick,
  type = 'button',
  disabled = false,
  fullWidth = false,
  className = ''
}) => {
  const baseStyles = 'inline-flex items-center justify-center gap-2 font-semibold rounded-xl transition-all duration-200 border-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
  
  const variants = {
    primary: 'bg-amber-500 hover:bg-amber-400 text-slate-900 shadow-lg shadow-amber-500/25 hover:shadow-amber-400/30 hover:-translate-y-0.5 active:translate-y-0',
    secondary: 'bg-slate-700 hover:bg-slate-600 text-white shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0',
    danger: 'bg-red-600 hover:bg-red-500 text-white shadow-lg shadow-red-600/25 hover:shadow-red-500/30 hover:-translate-y-0.5 active:translate-y-0',
    success: 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/25 hover:shadow-emerald-500/30 hover:-translate-y-0.5 active:translate-y-0',
    ghost: 'bg-transparent hover:bg-slate-800 text-slate-400 hover:text-white'
  };

  const sizes = {
    sm: 'px-3 py-2 text-xs',
    md: 'px-4 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
    >
      {icon}
      {children}
    </button>
  );
};

// Componente de Input reutilizável
interface InputProps {
  label?: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
  icon?: React.ReactNode;
  prefix?: string;
  inputMode?: 'text' | 'numeric' | 'tel' | 'email';
}

const Input: React.FC<InputProps> = ({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  icon,
  prefix,
  inputMode = 'text'
}) => (
  <div className="flex flex-col gap-1.5">
    {label && (
      <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
        {icon}
        {label}
      </label>
    )}
    <div className="relative">
      {prefix && (
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 font-bold text-sm pointer-events-none">
          {prefix}
        </span>
      )}
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        inputMode={inputMode}
        className={`w-full bg-slate-900/80 text-white border border-slate-700 rounded-xl px-4 py-3 text-sm
          focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500
          placeholder:text-slate-600 transition-all duration-200
          ${prefix ? 'pl-10' : ''}`}
      />
    </div>
  </div>
);

// Componente de Card de Produto
interface ProductCardProps {
  product: CustomProduct;
  onEdit: (p: CustomProduct) => void;
  onDelete: (id: string) => void;
  onToggleAvailability: (id: string, current: boolean | undefined) => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, onEdit, onDelete, onToggleAvailability }) => {
  const isAvailable = product.is_available !== false;
  
  return (
    <div className={`group relative bg-gradient-to-br from-slate-800/90 to-slate-900/90 backdrop-blur-sm border border-slate-700/50 rounded-2xl overflow-hidden transition-all duration-300 hover:border-amber-500/30 hover:shadow-xl hover:shadow-amber-500/5 ${!isAvailable ? 'opacity-60' : ''}`}>
      {/* Image Section */}
      <div className="relative h-44 overflow-hidden bg-slate-900">
        {product.image ? (
          <img 
            src={product.image} 
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-600">
            <Camera className="w-12 h-12 mb-2 opacity-30" />
            <span className="text-xs opacity-50">Sem imagem</span>
          </div>
        )}
        
        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isChefChoice && (
            <span className="inline-flex items-center gap-1 bg-amber-500/90 backdrop-blur-sm text-slate-900 px-2.5 py-1 rounded-lg text-xs font-bold shadow-lg">
              <ChefHat className="w-3 h-3" /> Chef
            </span>
          )}
          {product.isPopular && (
            <span className="inline-flex items-center gap-1 bg-orange-500/90 backdrop-blur-sm text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow-lg">
              <Flame className="w-3 h-3" /> Popular
            </span>
          )}
        </div>

        {/* Status Badge */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold backdrop-blur-sm shadow-lg
            ${isAvailable ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
            {isAvailable ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
            {isAvailable ? 'Ativo' : 'Pausado'}
          </span>
        </div>

        {/* Quick Actions Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4 gap-2">
          <button
            onClick={() => onEdit(product)}
            className="p-2.5 bg-amber-500 hover:bg-amber-400 text-slate-900 rounded-xl transition-all duration-200 shadow-lg hover:scale-105"
            title="Editar"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onToggleAvailability(product.id, product.is_available)}
            className={`p-2.5 rounded-xl transition-all duration-200 shadow-lg hover:scale-105
              ${isAvailable ? 'bg-slate-600 hover:bg-slate-500 text-white' : 'bg-emerald-600 hover:bg-emerald-500 text-white'}`}
            title={isAvailable ? 'Pausar' : 'Ativar'}
          >
            {isAvailable ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onDelete(product.id)}
            className="p-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl transition-all duration-200 shadow-lg hover:scale-105"
            title="Remover"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 space-y-3">
        {/* Category */}
        <div className="flex items-center gap-2">
          <span className="text-base">{CATEGORY_ICONS[product.category] || '📦'}</span>
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider truncate">
            {product.category}
          </span>
        </div>

        {/* Name & Price */}
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-bold text-white leading-tight line-clamp-2 flex-1">
            {product.name}
          </h3>
          <span className="text-lg font-bold text-amber-500 whitespace-nowrap">
            R$ {parseFloat(product.price).toFixed(2)}
          </span>
        </div>

        {/* Description */}
        {product.description && (
          <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">
            {product.description}
          </p>
        )}
      </div>
    </div>
  );
};

// Componente de Tela de Login
const LoginScreen: React.FC<{ onLogin: () => void }> = ({ onLogin }) => {
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Simular delay de autenticação
    setTimeout(() => {
      // Simulação de Autenticação - APENAS PARA DEMO
      // TODO: Em produção, integrar com API de autenticação segura
      const DEMO_USER = process.env.NEXT_PUBLIC_ADMIN_USER || 'admin';
      const DEMO_PASS = process.env.NEXT_PUBLIC_ADMIN_PASS || 'admin123';
      
      if (loginUser.toLowerCase() === DEMO_USER && loginPass === DEMO_PASS) {
        localStorage.setItem('products_admin_logged', 'true');
        onLogin();
        toast.success('Login realizado com sucesso!');
      } else {
        toast.error('Credenciais inválidas. Tente novamente.');
      }
      setIsLoading(false);
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-5 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 relative overflow-hidden">
      {/* Background Decorativo */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-1/4 -left-1/4 w-1/2 h-1/2 bg-amber-500/10 rounded-full blur-[120px]" />
        <div className="absolute -bottom-1/4 -right-1/4 w-1/2 h-1/2 bg-amber-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Card de Login */}
      <div className="relative z-10 w-full max-w-md">
        <div className="bg-slate-900/80 backdrop-blur-2xl border border-slate-700/50 rounded-3xl p-8 shadow-2xl shadow-black/50">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-amber-400 to-amber-600 rounded-2xl mx-auto mb-4 flex items-center justify-center shadow-lg shadow-amber-500/30">
              <Package className="w-8 h-8 text-slate-900" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-amber-400 via-amber-300 to-amber-400 bg-clip-text text-transparent mb-2">
              Gerenciador de Cardápio
            </h1>
            <p className="text-slate-500 text-sm">
              Faça login para gerenciar seus produtos
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5" />
                Usuário
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={loginUser}
                  onChange={(e) => setLoginUser(e.target.value)}
                  placeholder="Digite seu usuário"
                  className="w-full bg-slate-950/80 text-white border border-slate-700 rounded-xl px-4 py-3.5 text-sm
                    focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500
                    placeholder:text-slate-600 transition-all duration-200"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                Senha
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={loginPass}
                  onChange={(e) => setLoginPass(e.target.value)}
                  placeholder="••••••"
                  className="w-full bg-slate-950/80 text-white border border-slate-700 rounded-xl px-4 py-3.5 text-sm
                    focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500
                    placeholder:text-slate-600 transition-all duration-200"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-900 font-bold py-4 rounded-xl
                shadow-lg shadow-amber-500/30 hover:shadow-amber-400/40 hover:-translate-y-0.5 active:translate-y-0
                transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <div className="w-5 h-5 border-2 border-slate-900/30 border-t-slate-900 rounded-full animate-spin" />
                  Entrando...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  Entrar no Sistema
                </>
              )}
            </button>
          </form>

          {/* Footer */}
          <div className="mt-6 pt-6 border-t border-slate-800">
            <p className="text-center text-xs text-slate-600">
              Acesso restrito a administradores autorizados
            </p>
            <p className="text-center text-xs text-slate-700 mt-2">
              Demo: Configure NEXT_PUBLIC_ADMIN_USER e NEXT_PUBLIC_ADMIN_PASS
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default function ProductsAdmin() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [products, setProducts] = useState<CustomProduct[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<CustomProduct, 'id'>>(defaultProduct);
  const [search, setSearch] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [showForm, setShowForm] = useState(false);

  // Verificar se já está logado
  useEffect(() => {
    const logged = localStorage.getItem('products_admin_logged');
    if (logged === 'true') {
      setIsLoggedIn(true);
    }
  }, []);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('products_admin_logged');
    setIsLoggedIn(false);
    toast.success('Logout realizado com sucesso!');
  }, []);

  const formatPrice = (value: string): string => {
    const numbers = value.replace(/\D/g, '');
    if (!numbers) return '';
    const cents = parseInt(numbers);
    return (cents / 100).toFixed(2);
  };

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPrice(e.target.value);
    setForm(prev => ({ ...prev, price: formatted }));
  };

  useEffect(() => {
    const stored = localStorage.getItem('custom_products');
    if (stored) {
      try {
        const parsed: CustomProduct[] = JSON.parse(stored);
        const normalized = parsed.map(p => ({ ...p, category: normalizeCategory(p.category) }));
        const changed = normalized.some((p, i) => p.category !== parsed[i].category);
        if (changed) {
          localStorage.setItem('custom_products', JSON.stringify(normalized));
          setProducts(normalized);
        } else {
          setProducts(parsed);
        }
      } catch { setProducts([]); }
    }
  }, []);

  const persist = useCallback((list: CustomProduct[]) => {
    setProducts(list);
    localStorage.setItem('custom_products', JSON.stringify(list));
    window.dispatchEvent(new Event('storage'));
  }, []);

  const resetForm = useCallback(() => {
    setForm(defaultProduct);
    setEditingId(null);
    setShowForm(false);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category) {
      toast.error('Preencha nome, preço e categoria');
      return;
    }
    const id = editingId || 'custom_' + Date.now();
    const newProduct: CustomProduct = { ...form, id };
    let updated: CustomProduct[];
    if (editingId) {
      updated = products.map(p => p.id === editingId ? newProduct : p);
      toast.success('Produto atualizado com sucesso!');
    } else {
      updated = [newProduct, ...products];
      toast.success('Produto adicionado ao cardápio!');
    }
    persist(updated);
    resetForm();
  };

  const handleEdit = useCallback((p: CustomProduct) => {
    setEditingId(p.id);
    const { id, ...rest } = p;
    setForm(rest);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDelete = useCallback((id: string) => {
    if (window.confirm('Tem certeza que deseja remover este produto?')) {
      const updated = products.filter(p => p.id !== id);
      persist(updated);
      toast.success('Produto removido');
      if (editingId === id) resetForm();
    }
  }, [products, editingId, persist, resetForm]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processImageFile(file);
  };

  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Por favor, selecione apenas imagens');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagem muito grande. Máximo: 5MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setForm(prev => ({ ...prev, image: reader.result as string }));
      toast.success('Imagem carregada!');
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processImageFile(file);
  };

  const toggleAvailability = useCallback((id: string, currentStatus: boolean | undefined) => {
    const newStatus = currentStatus === undefined ? false : !currentStatus;
    const updated = products.map(p => p.id === id ? { ...p, is_available: newStatus } : p);
    persist(updated);
    toast.success(`Produto ${newStatus ? 'ativado' : 'pausado'}`);
  }, [products, persist]);

  const filtered = products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = !selectedCategory || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categoryCounts = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = products.filter(p => p.category === cat).length;
    return acc;
  }, {} as Record<string, number>);

  // Tela de Login
  if (!isLoggedIn) {
    return <LoginScreen onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="admin-ui min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 rounded-xl">
                  <Package className="w-7 h-7 text-amber-500" />
                </div>
                Gerenciar Cardápio
              </h1>
              <p className="text-slate-400 text-sm mt-1">
                {products.length} produto{products.length !== 1 ? 's' : ''} cadastrado{products.length !== 1 ? 's' : ''}
              </p>
            </div>
            <div className="flex gap-3">
            <Button
              variant="primary"
              size="lg"
              icon={<Plus className="w-5 h-5" />}
              onClick={() => { resetForm(); setShowForm(true); }}
            >
              Novo Produto
            </Button>
            <Button
              variant="ghost"
              size="lg"
              icon={<LogOut className="w-5 h-5" />}
              onClick={handleLogout}
              className="text-slate-400 hover:text-red-400 hover:bg-red-500/10"
            >
              Sair
            </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
        {/* Form Section */}
        {showForm && (
          <div className="mb-8 animate-in slide-in-from-top-4 duration-300">
            <div className="bg-gradient-to-br from-slate-800/50 to-slate-900/50 backdrop-blur-sm rounded-2xl border border-slate-700/50 overflow-hidden">
              {/* Form Header */}
              <div className="px-6 py-4 bg-slate-800/50 border-b border-slate-700/50 flex items-center justify-between">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  {editingId ? <Edit3 className="w-5 h-5 text-amber-500" /> : <Plus className="w-5 h-5 text-amber-500" />}
                  {editingId ? 'Editar Produto' : 'Novo Produto'}
                </h2>
                <button
                  onClick={resetForm}
                  className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5 text-slate-400" />
                </button>
              </div>

              {/* Form Content */}
              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-5">
                    <Input
                      label="Nome do Produto"
                      value={form.name}
                      onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="Ex: Sashimi Especial da Casa"
                      required
                      icon={<Package className="w-3.5 h-3.5" />}
                    />

                    <div className="grid grid-cols-2 gap-4">
                      <Input
                        label="Preço"
                        value={form.price}
                        onChange={handlePriceChange}
                        placeholder="0,00"
                        required
                        prefix="R$"
                        inputMode="numeric"
                        icon={<DollarSign className="w-3.5 h-3.5" />}
                      />

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                          <Tag className="w-3.5 h-3.5" />
                          Categoria
                        </label>
                        <select
                          value={form.category}
                          onChange={e => setForm(prev => ({ ...prev, category: e.target.value }))}
                          className="w-full bg-slate-900/80 text-white border border-slate-700 rounded-xl px-4 py-3 text-sm
                            focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500
                            transition-all duration-200 cursor-pointer"
                          required
                        >
                          {CATEGORIES.map(cat => (
                            <option key={cat} value={cat}>
                              {CATEGORY_ICONS[cat]} {cat}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {/* Badges */}
                    <div className="flex flex-wrap gap-3">
                      <label className={`flex items-center gap-2 px-4 py-2.5 rounded-xl cursor-pointer transition-all duration-200
                        ${form.isChefChoice ? 'bg-amber-500/20 border-amber-500 text-amber-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}
                        border hover:border-amber-500/50`}>
                        <input
                          type="checkbox"
                          checked={form.isChefChoice || false}
                          onChange={e => setForm(prev => ({ ...prev, isChefChoice: e.target.checked }))}
                          className="sr-only"
                        />
                        <ChefHat className="w-4 h-4" />
                        <span className="text-sm font-medium">Destaque do Chef</span>
                        {form.isChefChoice && <Check className="w-4 h-4 text-amber-500" />}
                      </label>

                      <label className={`flex items-center gap-2 px-4 py-2.5 rounded-xl cursor-pointer transition-all duration-200
                        ${form.isPopular ? 'bg-orange-500/20 border-orange-500 text-orange-400' : 'bg-slate-800/50 border-slate-700 text-slate-400'}
                        border hover:border-orange-500/50`}>
                        <input
                          type="checkbox"
                          checked={form.isPopular || false}
                          onChange={e => setForm(prev => ({ ...prev, isPopular: e.target.checked }))}
                          className="sr-only"
                        />
                        <Flame className="w-4 h-4" />
                        <span className="text-sm font-medium">Mais Pedido</span>
                        {form.isPopular && <Check className="w-4 h-4 text-orange-500" />}
                      </label>
                    </div>

                    {/* Description */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5" />
                        Descrição
                      </label>
                      <textarea
                        value={form.description}
                        onChange={e => setForm(prev => ({ ...prev, description: e.target.value }))}
                        rows={4}
                        placeholder="Descreva os ingredientes e características do prato..."
                        className="w-full bg-slate-900/80 text-white border border-slate-700 rounded-xl px-4 py-3 text-sm
                          focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500
                          placeholder:text-slate-600 transition-all duration-200 resize-none"
                      />
                      <div className="flex gap-2 mt-2">
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<Edit3 className="w-3.5 h-3.5" />}
                          onClick={() => setForm(prev => ({ ...prev, description: grammarCorrect(prev.description) }))}
                        >
                          Corrigir
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          icon={<Sparkles className="w-3.5 h-3.5" />}
                          onClick={() => setForm(prev => ({ ...prev, description: improveMarketing(prev.description) }))}
                        >
                          Melhorar Texto
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column - Image Upload */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Imagem do Prato
                    </label>
                    <div
                      onDragOver={handleDragOver}
                      onDragLeave={handleDragLeave}
                      onDrop={handleDrop}
                      onClick={() => !form.image && document.getElementById('file-input')?.click()}
                      className={`relative flex-1 min-h-[280px] rounded-xl overflow-hidden cursor-pointer transition-all duration-300
                        ${isDragging 
                          ? 'border-2 border-amber-500 bg-amber-500/5' 
                          : form.image 
                            ? 'border-2 border-emerald-500/50 bg-slate-900/50' 
                            : 'border-2 border-dashed border-slate-700 hover:border-slate-600 bg-slate-900/30'}`}
                    >
                      {form.image ? (
                        <div className="relative w-full h-full">
                          <img
                            src={form.image}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                          <div className="absolute bottom-4 right-4 flex gap-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                document.getElementById('file-input')?.click();
                              }}
                              className="p-2.5 bg-slate-900/80 backdrop-blur-sm hover:bg-slate-800 text-white rounded-xl transition-all duration-200 shadow-lg"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setForm(prev => ({ ...prev, image: '' }));
                              }}
                              className="p-2.5 bg-red-600/80 backdrop-blur-sm hover:bg-red-500 text-white rounded-xl transition-all duration-200 shadow-lg"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                          <div className={`p-4 rounded-2xl mb-4 transition-all duration-300 ${isDragging ? 'bg-amber-500/20 scale-110' : 'bg-slate-800/50'}`}>
                            <Upload className={`w-10 h-10 ${isDragging ? 'text-amber-500' : 'text-slate-500'}`} />
                          </div>
                          <p className={`text-base font-semibold mb-2 ${isDragging ? 'text-amber-400' : 'text-white'}`}>
                            {isDragging ? 'Solte a imagem aqui!' : 'Arraste a foto do prato'}
                          </p>
                          <p className="text-xs text-slate-500 mb-4">ou clique para selecionar</p>
                          <span className="inline-flex items-center gap-2 bg-amber-500 hover:bg-amber-400 text-slate-900 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
                            <Camera className="w-4 h-4" />
                            Escolher Arquivo
                          </span>
                          <p className="text-[10px] text-slate-600 mt-4">
                            JPG, PNG ou WEBP • Máximo 5MB
                          </p>
                        </div>
                      )}
                      <input
                        id="file-input"
                        type="file"
                        accept="image/*"
                        onChange={handleImageChange}
                        className="hidden"
                      />
                    </div>
                  </div>
                </div>

                {/* Form Actions */}
                <div className="flex gap-3 pt-4 border-t border-slate-700/50">
                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    icon={editingId ? <Save className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
                    fullWidth
                  >
                    {editingId ? 'Salvar Alterações' : 'Adicionar ao Cardápio'}
                  </Button>
                  {editingId && (
                    <Button
                      variant="secondary"
                      size="lg"
                      onClick={resetForm}
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Search & Filter Bar */}
        <div className="mb-6 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar produtos por nome ou categoria..."
              className="w-full bg-slate-800/50 text-white border border-slate-700/50 rounded-xl pl-12 pr-4 py-3.5 text-sm
                focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500/50
                placeholder:text-slate-500 transition-all duration-200"
            />
          </div>

          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
            <button
              onClick={() => setSelectedCategory('')}
              className={`flex-shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                ${!selectedCategory 
                  ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/25' 
                  : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'}`}
            >
              Todos ({products.length})
            </button>
            {CATEGORIES.filter(cat => categoryCounts[cat] > 0).map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
                  ${selectedCategory === cat 
                    ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/25' 
                    : 'bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-700/50'}`}
              >
                <span>{CATEGORY_ICONS[cat]}</span>
                {cat.split(' ')[0]} ({categoryCounts[cat]})
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="p-4 bg-slate-800/30 rounded-2xl mb-4">
              <AlertCircle className="w-12 h-12 text-slate-600" />
            </div>
            <h3 className="text-lg font-semibold text-slate-400 mb-2">
              {products.length === 0 ? 'Nenhum produto cadastrado' : 'Nenhum resultado encontrado'}
            </h3>
            <p className="text-sm text-slate-500 mb-6">
              {products.length === 0 
                ? 'Clique em "Novo Produto" para começar a montar seu cardápio'
                : 'Tente ajustar os filtros ou termo de busca'}
            </p>
            {products.length === 0 && (
              <Button
                variant="primary"
                icon={<Plus className="w-5 h-5" />}
                onClick={() => { resetForm(); setShowForm(true); }}
              >
                Adicionar Primeiro Produto
              </Button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onToggleAvailability={toggleAvailability}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
