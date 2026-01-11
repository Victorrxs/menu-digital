import React from 'react';

export const LegalDisclaimer: React.FC = () => {
  return (
    <div className="mt-8 p-4 bg-gray-50 border-t border-gray-200 text-xs text-gray-500 text-center">
      <p>
        <strong>AVISO LEGAL:</strong> Este relatório é gerencial e baseado nos inputs operacionais do sistema. 
        Para fins fiscais e contábeis, consulte sempre os documentos emitidos pelo seu sistema fiscal homologado (SAT/NFC-e) e seu contador.
      </p>
    </div>
  );
};
