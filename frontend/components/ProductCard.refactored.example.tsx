/**
 * EXEMPLO DE REFATORAÇÃO: ProductCard
 * 
 * Componente refatorado para usar cores dinâmicas do TenantProvider
 * Substitui cores fixas (amber-500, slate-900) por CSS Variables
 */

import React from 'react';
import { useTenant } from '../contexts/TenantContext';

interface ProductCardProps {
  id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  onAddToCart: (id: string) => void;
}

export const ProductCardRefactored: React.FC<ProductCardProps> = ({
  id,
  name,
  description,
  price,
  image,
  category,
  onAddToCart,
}) => {
  const { tenant } = useTenant();

  return (
    <div className="relative bg-background border border-gray-700 rounded-2xl overflow-hidden shadow-lg">
      {/* Imagem do Produto */}
      <div className="relative h-48 overflow-hidden">
        <img 
          src={image} 
          alt={name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2">
          <span className="bg-primary text-black px-3 py-1 rounded-full text-xs font-bold">
            {category}
          </span>
        </div>
      </div>

      {/* Conteúdo */}
      <div className="p-4">
        <h3 className="text-xl font-bold text-white font-tenant mb-2">
          {name}
        </h3>
        
        <p className="text-gray-400 text-sm mb-4 line-clamp-2">
          {description}
        </p>

        {/* Preço e Botão */}
        <div className="flex items-center justify-between">
          <div>
            <span className="text-primary text-2xl font-bold font-tenant">
              R$ {price.toFixed(2)}
            </span>
          </div>

          <button
            onClick={() => onAddToCart(id)}
            className="bg-primary hover:bg-primary-hover text-black font-bold py-2 px-6 rounded-full transition-all duration-200 transform hover:scale-105 active:scale-95"
          >
            Adicionar
          </button>
        </div>
      </div>

      {/* Logo do Restaurante (opcional) */}
      {tenant?.logoUrl && (
        <div className="absolute top-2 left-2 bg-black/50 backdrop-blur-sm rounded-lg p-2">
          <img 
            src={tenant.logoUrl} 
            alt={tenant.name}
            className="h-8 w-auto object-contain"
          />
        </div>
      )}
    </div>
  );
};

/**
 * COMPARAÇÃO: ANTES vs DEPOIS
 * 
 * ❌ ANTES (Cores Fixas):
 * - bg-amber-500 
 * - text-amber-500
 * - bg-slate-900
 * - hover:bg-amber-600
 * 
 * ✅ DEPOIS (Cores Dinâmicas):
 * - bg-primary
 * - text-primary  
 * - bg-background
 * - hover:bg-primary-hover
 * - font-tenant
 * 
 * BENEFÍCIOS:
 * 1. Tema muda automaticamente por tenant
 * 2. Código mais limpo e semântico
 * 3. Fácil manutenção
 * 4. White-label real (identidade visual customizada)
 */

export default ProductCardRefactored;
