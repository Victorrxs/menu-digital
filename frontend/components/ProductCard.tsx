import React, { memo } from 'react';

interface ProductCardProps {
  product: any;
  cartQuantity?: number;
  onAdd: (productId: string) => void;
  onRemove: (productId: string) => void;
  showFeedback?: boolean;
}

// ✅ Memoized Component for 60fps performance
const ProductCard = memo(function ProductCard({ product, cartQuantity = 0, onAdd, onRemove, showFeedback = false }: ProductCardProps) {
  const isSoldOut = product.is_available === false;

  const getCategoryEmoji = (category: string) => {
    const emojis: Record<string, string> = {
      'sushi': '🍣',
      'sashimi': '🐟',
      'entrada': '🥢',
      'bebida': '🍶',
      'sobremesa': '🍡'
    };
    return emojis[category] || '🍱';
  };

  const getAllergens = (product: any) => {
    // Mock de alérgenos baseado na descrição/categoria (idealmente viria do backend)
    const allergens = [];
    const text = (product.description + product.name).toLowerCase();
    
    if (text.includes('camarão') || text.includes('crustáceo')) allergens.push({ icon: '🦐', label: 'Crustáceos' });
    if (text.includes('trigo') || text.includes('tempura') || text.includes('gyoza')) allergens.push({ icon: '🌾', label: 'Glúten' });
    if (text.includes('queijo') || text.includes('cream cheese') || text.includes('lactose')) allergens.push({ icon: '🥛', label: 'Lactose' });
    if (text.includes('pimenta') || text.includes('spicy')) allergens.push({ icon: '🌶️', label: 'Picante' });
    if (text.includes('amendoim')) allergens.push({ icon: '🥜', label: 'Amendoim' });
    
    return allergens;
  };

  const allergens = getAllergens(product);
  
  // Detectar características do produto
  const isBestSeller = product.sales_count > 50 || product.is_featured;
  const isChefRecommended = product.chef_recommended || product.name.toLowerCase().includes('especial');
  
  const getTextureDescription = (text: string) => {
    const lower = text.toLowerCase();
    if (lower.includes('tempura') || lower.includes('frito')) return '🔥 Crocante';
    if (lower.includes('sashimi') || lower.includes('fresco')) return '❄️ Fresco';
    if (lower.includes('maçaricado') || lower.includes('flambado')) return '🔥 Maçaricado';
    if (lower.includes('cremoso')) return '🥛 Cremoso';
    return '';
  };
  
  const textureTag = getTextureDescription(product.name + ' ' + (product.description || ''));

  return (
    <div 
      className={`menu-card animate-slide-up ${isSoldOut ? 'sold-out' : ''} ${showFeedback ? 'item-added-pulse' : ''}`}
      style={{
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        cursor: 'pointer',
        position: 'relative',
        willChange: 'transform, box-shadow' // ✅ Hardware acceleration hint
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        e.currentTarget.style.boxShadow = '0 8px 24px rgba(212, 175, 55, 0.2)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '';
      }}
    >
      {/* Badges Premium */}
      {(isBestSeller || isChefRecommended) && (
        <div style={{
          position: 'absolute',
          top: '8px',
          left: '8px',
          zIndex: 10,
          display: 'flex',
          gap: '6px',
          flexWrap: 'wrap'
        }}>
          {isBestSeller && (
            <span style={{
              background: 'linear-gradient(135deg, #C62828 0%, #D32F2F 100%)',
              color: '#fff',
              padding: '4px 10px',
              borderRadius: '12px',
              fontSize: '0.7rem',
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(198, 40, 40, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              🔥 Mais Pedido
            </span>
          )}
          {isChefRecommended && (
            <span style={{
              background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
              color: '#000',
              padding: '4px 10px',
              borderRadius: '12px',
              fontSize: '0.7rem',
              fontWeight: 'bold',
              boxShadow: '0 2px 8px rgba(212, 175, 55, 0.4)',
              display: 'flex',
              alignItems: 'center',
              gap: '4px'
            }}>
              👨‍🍳 Chef
            </span>
          )}
        </div>
      )}
      
      {/* Feedback de adição */}
      {showFeedback && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          zIndex: 20,
          background: 'rgba(212, 175, 55, 0.95)',
          color: '#000',
          padding: '16px 24px',
          borderRadius: '50%',
          fontSize: '2rem',
          fontWeight: 'bold',
          boxShadow: '0 4px 20px rgba(212, 175, 55, 0.6)',
          animation: 'scaleUpFade 0.8s ease forwards',
          pointerEvents: 'none'
        }}>
          ✓
        </div>
      )}
      <div className="card-image-wrapper" style={{
        position: 'relative',
        overflow: 'hidden'
      }}
        onMouseEnter={(e) => {
          const img = e.currentTarget.querySelector('img');
          if (img) img.style.transform = 'scale(1.1)';
        }}
        onMouseLeave={(e) => {
          const img = e.currentTarget.querySelector('img');
          if (img) img.style.transform = 'scale(1)';
        }}
      >
        {(() => {
          const imgSrc = product.image_url || product.image;
          if (imgSrc) {
            return (
              <>
                <img src={imgSrc} alt={product.name} style={{
                  transition: 'transform 0.5s ease'
                }} />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: '50%',
                  background: 'linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, transparent 100%)',
                  pointerEvents: 'none'
                }} />
              </>
            );
          }
          return (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
              {getCategoryEmoji(product.category)}
            </div>
          );
        })()}
        {isSoldOut && (
          <div className="sold-out-overlay">ESGOTADO</div>
        )}
        {!isSoldOut && product.isChefChoice && (
          <div className="badge chef-badge">⭐ Chef's Choice</div>
        )}
        {!isSoldOut && product.isPopular && (
          <div className="badge popular-badge">🔥 Popular</div>
        )}
      </div>
      <div className="card-content">
        <div>
          <div className="card-header">
            <h3>{product.name}</h3>
            <span className="price">R$ {parseFloat(product.price).toFixed(2)}</span>
          </div>
          <p className="description">{product.description}</p>
          
          {textureTag && (
            <div style={{
              marginTop: '8px',
              display: 'inline-block'
            }}>
              <span style={{
                background: 'rgba(212, 175, 55, 0.15)',
                color: '#D4AF37',
                padding: '4px 10px',
                borderRadius: '8px',
                fontSize: '0.75rem',
                fontWeight: '600',
                border: '1px solid rgba(212, 175, 55, 0.3)'
              }}>
                {textureTag}
              </span>
            </div>
          )}
          
          {allergens.length > 0 && (
            <div className="allergen-row">
              {allergens.map((a, i) => (
                <span key={i} className="allergen-tag" title={a.label}>
                  {a.icon} {a.label}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="card-actions">
          {isSoldOut ? (
            <button className="btn-disabled" disabled>
              Esgotado
            </button>
          ) : cartQuantity > 0 ? (
            <div className="stepper">
              <button 
                onClick={() => {
                  onRemove(product.id);
                  if ('vibrate' in navigator) navigator.vibrate(30);
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                onTouchStart={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                onTouchEnd={(e) => e.currentTarget.style.transform = 'scale(1)'}
                style={{ 
                  transition: 'transform 0.1s ease',
                  minWidth: '44px',  // ✅ Apple Touch Target
                  minHeight: '44px', // ✅ 44x44px mínimo
                  WebkitTapHighlightColor: 'transparent'
                }}
                aria-label="Remover item"
              >−</button>
              <span style={{
                animation: 'bounce 0.3s ease',
                minWidth: '32px',
                textAlign: 'center',
                fontWeight: 700,
                fontSize: '1.1rem'
              }}>{cartQuantity}</span>
              <button 
                onClick={() => {
                  onAdd(product.id);
                  if ('vibrate' in navigator) navigator.vibrate(50);
                }}
                onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
                onTouchStart={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                onTouchEnd={(e) => e.currentTarget.style.transform = 'scale(1)'}
                style={{ 
                  transition: 'transform 0.1s ease',
                  minWidth: '44px',  // ✅ Apple Touch Target
                  minHeight: '44px', // ✅ 44x44px mínimo
                  WebkitTapHighlightColor: 'transparent'
                }}
                aria-label="Adicionar item"
              >+</button>
            </div>
          ) : (
            <button 
              className="btn-add" 
              onClick={() => {
                onAdd(product.id);
                if ('vibrate' in navigator) navigator.vibrate(50);
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
              onTouchStart={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
              onTouchEnd={(e) => e.currentTarget.style.transform = 'scale(1)'}
              style={{ 
                transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: '0 4px 12px rgba(212, 175, 55, 0.3)',
                minHeight: '44px', // ✅ Apple Touch Target
                WebkitTapHighlightColor: 'transparent',
                padding: '12px 24px' // Garante área clicável
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(212, 175, 55, 0.5)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(212, 175, 55, 0.3)';
              }}
              aria-label={`Adicionar ${product.name} ao carrinho`}
            >
              Adicionar
            </button>
          )}
        </div>
      </div>
    </div>
  );
});

export default ProductCard;
