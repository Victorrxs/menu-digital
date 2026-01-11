import React from 'react';

export default function FloatingCart({ itemCount, total, onClick }: { itemCount: number; total: string; onClick: () => void }) {
  if (itemCount === 0) return null;
  
  return (
    <div className="fab-wrapper" style={{
      background: 'linear-gradient(180deg, transparent 0%, rgba(26, 26, 26, 0.9) 20%)',
      backdropFilter: 'blur(8px)'
    }}>
      <button 
        onClick={() => {
          onClick();
          // Feedback tátil
          if ('vibrate' in navigator) {
            navigator.vibrate([30, 10, 30]);
          }
        }} 
        className="fab-cart"
        style={{
          background: 'linear-gradient(135deg, #D4AF37 0%, #F4D03F 100%)',
          boxShadow: '0 8px 32px rgba(212, 175, 55, 0.4), 0 0 20px rgba(212, 175, 55, 0.2)',
          transform: 'translateY(0)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          animation: 'float 3s ease-in-out infinite'
        }}
        onMouseDown={(e) => {
          e.currentTarget.style.transform = 'scale(0.95) translateY(2px)';
        }}
        onMouseUp={(e) => {
          e.currentTarget.style.transform = 'scale(1) translateY(0)';
        }}
        onTouchStart={(e) => {
          e.currentTarget.style.transform = 'scale(0.95) translateY(2px)';
        }}
        onTouchEnd={(e) => {
          e.currentTarget.style.transform = 'scale(1) translateY(0)';
        }}
      >
        <div className="fab-info">
          <span className="count" style={{
            animation: itemCount > 0 ? 'bounce 0.5s ease' : 'none'
          }}>{itemCount}</span>
          <span className="label">🛒 Carrinho</span>
        </div>
        <div className="fab-total">
          R$ {total}
        </div>
      </button>
    </div>
  );
}
