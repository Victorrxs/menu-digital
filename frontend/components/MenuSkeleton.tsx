import React from 'react';

/**
 * 🎨 MenuSkeleton - SkeletonLoader para Cardápio
 * 
 * Simula o layout exato dos ProductCards enquanto carrega.
 * Psicologia: O cérebro vê que o conteúdo "já está ali", reduz ansiedade.
 * 
 * Layout: Imagem (quadrado esquerda) + Título + Preço (direita)
 * Quantidade: 6 items (preenche uma tela mobile típica)
 */

interface MenuSkeletonProps {
  count?: number; // Quantos skeletons mostrar (padrão: 6)
}

export default function MenuSkeleton({ count = 6 }: MenuSkeletonProps) {
  return (
    <div className="space-y-4 px-4 py-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex gap-4 bg-slate-900/50 rounded-2xl p-4 border border-slate-800/50 animate-pulse"
          style={{
            animationDelay: `${idx * 50}ms`, // Stagger animation
            animationDuration: '1.5s'
          }}
        >
          {/* Imagem (Esquerda) - Quadrado 96x96px */}
          <div className="w-24 h-24 bg-slate-800 rounded-xl flex-shrink-0" />

          {/* Conteúdo (Direita) */}
          <div className="flex-1 flex flex-col justify-between py-1">
            {/* Título + Badge */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                {/* Título (70% da largura) */}
                <div className="h-5 bg-slate-800 rounded-lg w-3/4" />
                
                {/* Badge (opcional, alternado) */}
                {idx % 3 === 0 && (
                  <div className="h-5 w-12 bg-amber-900/30 rounded-full" />
                )}
              </div>

              {/* Descrição (2 linhas) */}
              <div className="space-y-1.5">
                <div className="h-3 bg-slate-800/70 rounded w-full" />
                <div className="h-3 bg-slate-800/70 rounded w-5/6" />
              </div>
            </div>

            {/* Preço + Botão (Bottom) */}
            <div className="flex items-center justify-between mt-2">
              {/* Preço */}
              <div className="h-6 bg-slate-800 rounded-lg w-20" />

              {/* Botão Adicionar */}
              <div className="h-10 w-10 bg-slate-800 rounded-xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * 🎯 Skeleton Compacto (Para Grids)
 * Variação para layout de grid ao invés de lista
 */
export function MenuSkeletonGrid({ count = 6 }: MenuSkeletonProps) {
  return (
    <div className="grid grid-cols-2 gap-4 px-4 py-6">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-slate-900/50 rounded-2xl p-3 border border-slate-800/50 animate-pulse"
          style={{
            animationDelay: `${idx * 50}ms`,
            animationDuration: '1.5s'
          }}
        >
          {/* Imagem (Top) */}
          <div className="w-full aspect-square bg-slate-800 rounded-xl mb-3" />

          {/* Título */}
          <div className="h-4 bg-slate-800 rounded w-3/4 mb-2" />

          {/* Preço */}
          <div className="h-5 bg-slate-800 rounded w-1/2" />
        </div>
      ))}
    </div>
  );
}
