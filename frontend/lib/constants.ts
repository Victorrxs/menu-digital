export const CATEGORIES = [
  { value: 'entrada', label: '🥢 Entradas', color: 'bg-green-100 text-green-700' },
  { value: 'sushi', label: '🍣 Sushi', color: 'bg-orange-100 text-orange-700' },
  { value: 'sashimi', label: '🐟 Sashimi', color: 'bg-blue-100 text-blue-700' },
  { value: 'bebida', label: '🍶 Bebidas', color: 'bg-purple-100 text-purple-700' },
  { value: 'sobremesa', label: '🍡 Sobremesas', color: 'bg-pink-100 text-pink-700' },
];

export const ORDER_STATUS = {
  pendente: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-700' },
  preparando: { label: 'Preparando', color: 'bg-blue-100 text-blue-700' },
  pronto: { label: 'Pronto', color: 'bg-green-100 text-green-700' },
  entregue: { label: 'Entregue', color: 'bg-gray-100 text-gray-700' },
  finalizado_pgto: { label: 'Finalizado', color: 'bg-gray-300 text-gray-800' },
};

export const TABLE_STATUS = {
  livre: { label: 'Livre', color: 'bg-green-100 text-green-700' },
  ocupada: { label: 'Ocupada', color: 'bg-red-100 text-red-700' },
  aguardando_conta: { label: 'Aguardando Conta', color: 'bg-yellow-100 text-yellow-700' },
};

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
