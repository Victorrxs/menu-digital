import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface BillConferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  tableId: number;
  totalAmount: number;
  onConfirm: (data: { paymentMethod: string; isFiscalGenerated: boolean; closedBy: string }) => void;
}

export const BillConferenceModal: React.FC<BillConferenceModalProps> = ({
  isOpen,
  onClose,
  tableId,
  totalAmount,
  onConfirm
}) => {
  const [paymentMethod, setPaymentMethod] = useState('dinheiro');
  const [isFiscalGenerated, setIsFiscalGenerated] = useState(false);
  const [closedBy, setClosedBy] = useState('');

  const handleConfirm = () => {
    if (!closedBy.trim()) {
      alert('Por favor, identifique o garçom responsável.');
      return;
    }
    onConfirm({ paymentMethod, isFiscalGenerated, closedBy });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white w-full max-w-md rounded-xl shadow-2xl overflow-hidden"
        >
          <div className="bg-red-600 p-4 text-white text-center">
            <h2 className="text-lg font-bold uppercase tracking-wider">Conferência de Mesa</h2>
            <p className="text-xs opacity-90">Documento Não Fiscal</p>
          </div>

          <div className="p-6 space-y-6">
            <div className="text-center">
              <p className="text-gray-500 text-sm">Total a Pagar (Mesa {tableId})</p>
              <p className="text-4xl font-bold text-gray-900">
                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalAmount)}
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento</label>
                <select 
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                >
                  <option value="dinheiro">Dinheiro</option>
                  <option value="cartao_credito">Cartão de Crédito</option>
                  <option value="cartao_debito">Cartão de Débito</option>
                  <option value="pix">PIX</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Responsável (Garçom)</label>
                <input 
                  type="text"
                  value={closedBy}
                  onChange={(e) => setClosedBy(e.target.value)}
                  placeholder="Nome do funcionário"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>

              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input 
                    type="checkbox"
                    checked={isFiscalGenerated}
                    onChange={(e) => setIsFiscalGenerated(e.target.checked)}
                    className="mt-1 w-5 h-5 text-red-600 rounded focus:ring-red-500 border-gray-300"
                  />
                  <div className="text-sm text-yellow-800">
                    <span className="font-bold block mb-1">Verificação Fiscal</span>
                    Confirmo que emiti o documento fiscal (NFC-e/SAT) no sistema principal do restaurante.
                  </div>
                </label>
              </div>
            </div>

            <div className="pt-4 space-y-3">
              <button 
                onClick={handleConfirm}
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-lg shadow-lg transition-colors flex items-center justify-center gap-2"
              >
                <span>Registrar Pagamento e Liberar Mesa</span>
              </button>
              
              <button 
                onClick={onClose}
                className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-medium py-3 rounded-lg transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
          
          <div className="bg-gray-50 p-3 text-center border-t border-gray-100">
             <p className="text-[10px] text-gray-400 uppercase">Sistema de Conferência Interna - Não Válido como Recibo</p>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
