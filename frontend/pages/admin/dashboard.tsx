import React, { useEffect, useState } from 'react';
import { LegalDisclaimer } from '../../components/LegalDisclaimer';

interface TopProduct {
  name: string;
  quantity: number;
}

export default function AdminDashboard() {
  const [topProducts, setTopProducts] = useState<TopProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:4000/reports/sales-volume')
      .then(res => res.json())
      .then(data => {
        setTopProducts(data.topProducts);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Painel Gerencial</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {/* Card de Volume de Vendas */}
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Volume de Vendas no App</h2>
            <p className="text-sm text-gray-500 mb-4">Produtos mais vendidos (Top 5)</p>
            
            {loading ? (
              <div className="animate-pulse space-y-3">
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>
            ) : (
              <ul className="space-y-3">
                {topProducts.map((product, index) => (
                  <li key={index} className="flex justify-between items-center border-b border-gray-50 pb-2">
                    <span className="font-medium text-gray-700">{product.name}</span>
                    <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">
                      {product.quantity} un
                    </span>
                  </li>
                ))}
                {topProducts.length === 0 && <p className="text-gray-400 italic">Nenhuma venda registrada.</p>}
              </ul>
            )}
          </div>

          {/* Card de Horários de Pico (Placeholder) */}
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Horários de Pico</h2>
            <div className="h-40 bg-gray-50 rounded flex items-center justify-center text-gray-400">
              Gráfico de Barras (Em Breve)
            </div>
          </div>
        </div>

        {/* Relatório de Quebra de Caixa (Simulação) */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Conferência de Caixa (Cash Gap)</h2>
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Valor Declarado (Gerente)</label>
              <input type="number" className="w-full p-2 border rounded" placeholder="R$ 0,00" />
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
              Calcular Diferença
            </button>
          </div>
        </div>

        <LegalDisclaimer />
      </div>
    </div>
  );
}
