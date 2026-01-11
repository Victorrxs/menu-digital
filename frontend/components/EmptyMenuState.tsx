import React from 'react';

/**
 * 🍽️ EmptyMenuState - Estado Vazio Imersivo
 * 
 * Quando não há produtos na categoria:
 * - Background decorativo sutil (Chef Hat com opacity 3%)
 * - Mensagem proativa e contextual
 * - CTAs acessíveis na "Zona do Polegar"
 * 
 * Regra: NUNCA mostrar "Nenhum produto." - sempre dar contexto e ação.
 */

interface EmptyMenuStateProps {
  onCallWaiter: () => void;
  onRefresh: () => void;
  categoryName?: string; // Nome da categoria vazia
}

export default function EmptyMenuState({ 
  onCallWaiter, 
  onRefresh,
  categoryName 
}: EmptyMenuStateProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-6 text-center relative overflow-hidden">
      
      {/* 🎨 Background Decorativo (Sutil) - Chef Hat gigante */}
      <div 
        className="absolute inset-0 flex items-center justify-center opacity-[0.03] pointer-events-none"
        aria-hidden="true"
      >
        <svg 
          width="300" 
          height="300" 
          viewBox="0 0 24 24" 
          fill="none" 
          stroke="currentColor" 
          strokeWidth="1" 
          strokeLinecap="round" 
          strokeLinejoin="round"
          className="text-slate-100"
        >
          {/* Chef Hat Icon (Lucide ChefHat simplificado) */}
          <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>
          <line x1="6" x2="18" y1="17" y2="17"/>
        </svg>
      </div>

      {/* Gradiente Radial Sutil (Background alternativo) */}
      <div 
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at center, rgba(212, 175, 55, 0.03) 0%, transparent 70%)'
        }}
        aria-hidden="true"
      />

      {/* 📱 Conteúdo Principal */}
      <div className="relative z-10 max-w-xs mx-auto">
        {/* Ícone com Glass Effect */}
        <div className="w-20 h-20 bg-slate-800/80 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-6 shadow-2xl shadow-black/50 border border-white/5">
          <svg 
            width="40" 
            height="40" 
            viewBox="0 0 24 24" 
            fill="none" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
            className="text-amber-500"
          >
            <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>
            <line x1="6" x2="18" y1="17" y2="17"/>
          </svg>
        </div>
        
        {/* Título - Font Display (Serif) para Premium */}
        <h2 
          className="text-2xl font-bold text-slate-100 mb-3 tracking-tight"
          style={{ fontFamily: 'var(--font-heading, Georgia, serif)' }}
        >
          O Chef está preparando
        </h2>
        
        {/* Descrição - Contextual e Proativa */}
        <p className="text-slate-400 text-sm leading-relaxed mb-8 max-w-[280px] mx-auto">
          {categoryName 
            ? `Neste momento não há itens visíveis em "${categoryName}". Pode ser uma atualização do cardápio ou exclusividade do horário.`
            : 'Neste momento não há itens visíveis nesta categoria. Pode ser uma atualização do cardápio ou exclusividade do horário.'
          }
        </p>

        {/* 🎯 CTAs - Zona do Polegar (Bottom) */}
        <div className="space-y-3 w-full">
          {/* Botão Primário - 44px altura mínima (Apple Guidelines) */}
          <button 
            onClick={onCallWaiter}
            className="w-full h-14 bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 active:scale-[0.98] transition-all text-slate-900 font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
            style={{
              minHeight: '44px', // Apple Touch Target
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            <svg 
              width="20" 
              height="20" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
            </svg>
            Chamar Garçom
          </button>
          
          {/* Botão Secundário - Outline */}
          <button 
            onClick={onRefresh}
            className="w-full h-12 bg-transparent border-2 border-slate-700 hover:bg-slate-800/50 hover:border-slate-600 active:scale-[0.98] text-slate-300 font-semibold rounded-xl flex items-center justify-center gap-2 transition-all"
            style={{
              minHeight: '44px',
              WebkitTapHighlightColor: 'transparent'
            }}
          >
            <svg 
              width="18" 
              height="18" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/>
              <path d="M21 3v5h-5"/>
            </svg>
            Atualizar Cardápio
          </button>
        </div>

        {/* Hint Sutil (Opcional) */}
        <p className="text-slate-600 text-xs mt-6">
          Toque para navegar entre categorias acima ↑
        </p>
      </div>
    </div>
  );
}

/**
 * 🎭 Variação: Loading State (Enquanto busca produtos)
 * Diferente do Empty - mostra que está carregando, não que está vazio
 */
export function LoadingMenuState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] px-6 text-center">
      {/* Spinner Premium */}
      <div className="relative w-16 h-16 mb-6">
        <div className="absolute inset-0 border-4 border-slate-800 rounded-full"></div>
        <div 
          className="absolute inset-0 border-4 border-transparent border-t-amber-500 rounded-full animate-spin"
          style={{ animationDuration: '1s' }}
        ></div>
      </div>

      <h3 className="text-lg font-semibold text-slate-300 mb-2">
        Carregando especialidades...
      </h3>
      
      <p className="text-slate-500 text-sm">
        Preparando o melhor para você
      </p>
    </div>
  );
}
