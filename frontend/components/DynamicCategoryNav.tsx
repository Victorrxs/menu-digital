/**
 * 🎨 COMPONENTE: Categorias Dinâmicas (Oculta vazias)
 * 
 * Só renderiza categorias que possuem produtos disponíveis
 */

import React from 'react';

interface Category {
  id: string;
  name: string;
  icon: string;
}

interface DynamicCategoryNavProps {
  products: any[];
  activeCategory: string;
  onCategoryClick: (categoryId: string) => void;
  activeCategoryInView?: string;
}

export default function DynamicCategoryNav({ 
  products, 
  activeCategory, 
  onCategoryClick,
  activeCategoryInView 
}: DynamicCategoryNavProps) {
  
  // Definir TODAS as categorias possíveis
  const allCategories: Category[] = [
    { id: 'entrada', name: 'Entradas', icon: '🥟' },
    { id: 'sushi', name: 'Sushi & Rolls', icon: '🍣' },
    { id: 'sashimi', name: 'Sashimi', icon: '🐟' },
    { id: 'temaki', name: 'Temaki', icon: '🌮' },
    { id: 'hot', name: 'Hot Rolls', icon: '🔥' },
    { id: 'yakisoba', name: 'Yakisoba', icon: '🍜' },
    { id: 'sobremesa', name: 'Sobremesas', icon: '🍰' },
    { id: 'bebida', name: 'Bebidas', icon: '🍶' },
  ];
  
  // ✅ FILTRAR: Apenas categorias com produtos disponíveis
  const categoriesWithProducts = allCategories.filter(category => {
    const hasProducts = products.some(product => 
      product.category === category.id && product.is_available !== false
    );
    return hasProducts;
  });
  
  // 🔍 Contar produtos por categoria
  const getProductCount = (categoryId: string) => {
    return products.filter(p => p.category === categoryId && p.is_available !== false).length;
  };
  
  if (categoriesWithProducts.length === 0) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '40px 20px',
        color: 'var(--text-muted)'
      }}>
        <span style={{ fontSize: '3rem', display: 'block', marginBottom: '12px' }}>
          📋
        </span>
        <p>Nenhuma categoria disponível no momento</p>
      </div>
    );
  }
  
  return (
    <nav className="category-nav" style={{
      position: 'sticky',
      top: '72px', // Abaixo do header
      zIndex: 40,
      background: 'rgba(15, 23, 42, 0.95)',
      backdropFilter: 'blur(12px)',
      borderBottom: '1px solid #334155',
      padding: '12px 0',
      overflowX: 'auto',
      overflowY: 'hidden',
      whiteSpace: 'nowrap',
      WebkitOverflowScrolling: 'touch',
      scrollbarWidth: 'none', // Firefox
    }}>
      <div style={{ 
        display: 'flex', 
        gap: '8px', 
        padding: '0 20px',
        minWidth: 'max-content'
      }}>
        {categoriesWithProducts.map(category => {
          const count = getProductCount(category.id);
          const isActive = activeCategoryInView 
            ? activeCategoryInView === category.id 
            : activeCategory === category.id;
          
          return (
            <button
              key={category.id}
              onClick={() => {
                onCategoryClick(category.id);
                // Scroll suave até a seção
                const element = document.querySelector(`[data-category="${category.id}"]`);
                if (element) {
                  element.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className={`category-pill ${isActive ? 'active' : ''}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '8px 16px',
                borderRadius: '20px',
                background: isActive ? 'var(--primary-gold)' : 'rgba(255, 255, 255, 0.05)',
                color: isActive ? '#000' : '#fff',
                border: isActive ? 'none' : '1px solid rgba(255, 255, 255, 0.1)',
                fontWeight: isActive ? '700' : '500',
                fontSize: '0.85rem',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                whiteSpace: 'nowrap'
              }}
            >
              <span style={{ fontSize: '1.1rem' }}>{category.icon}</span>
              <span>{category.name}</span>
              <span style={{
                background: isActive ? 'rgba(0,0,0,0.2)' : 'rgba(212, 175, 55, 0.2)',
                color: isActive ? '#000' : 'var(--primary-gold)',
                padding: '2px 6px',
                borderRadius: '10px',
                fontSize: '0.7rem',
                fontWeight: '700'
              }}>
                {count}
              </span>
            </button>
          );
        })}
      </div>
      
      <style jsx>{`
        .category-nav::-webkit-scrollbar {
          display: none;
        }
        
        .category-pill:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(212, 175, 55, 0.3);
        }
        
        .category-pill.active {
          box-shadow: 0 4px 16px rgba(212, 175, 55, 0.4);
        }
      `}</style>
    </nav>
  );
}
