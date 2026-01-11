/**
 * 📱 GERADOR DE QR CODES EM PDF
 * 
 * Gera PDF com QR Codes para todas as mesas do restaurante
 * Dependências: npm install qrcode jspdf
 */

import { useState } from 'react';
// import QRCode from 'qrcode';
// import { jsPDF } from 'jspdf';

interface TableQR {
  number: number;
  url: string;
  qrDataUrl: string;
}

/**
 * Gera QR Code como Data URL
 */
async function generateQRDataURL(url: string): Promise<string> {
  try {
    return await QRCode.toDataURL(url, {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });
  } catch (error) {
    console.error('Erro ao gerar QR Code:', error);
    throw error;
  }
}

/**
 * Gera PDF com QR Codes de todas as mesas
 */
export async function generateQRCodesPDF(
  restaurantSlug: string,
  numberOfTables: number,
  baseUrl: string = window.location.origin
): Promise<void> {
  try {
    // Gerar QR Codes para todas as mesas
    const tableQRs: TableQR[] = [];
    
    for (let i = 1; i <= numberOfTables; i++) {
      const url = `${baseUrl}/menu?mesa=${i}&slug=${restaurantSlug}`;
      const qrDataUrl = await generateQRDataURL(url);
      
      tableQRs.push({
        number: i,
        url,
        qrDataUrl
      });
    }
    
    // Criar PDF (A4: 210mm x 297mm)
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });
    
    const pageWidth = 210;
    const pageHeight = 297;
    const qrSize = 60; // mm
    const cols = 3;
    const rows = 4;
    const marginX = (pageWidth - (cols * qrSize)) / (cols + 1);
    const marginY = 20;
    const spacingY = 10;
    
    let page = 1;
    let row = 0;
    let col = 0;
    
    tableQRs.forEach((table, index) => {
      // Calcular posição
      const x = marginX + col * (qrSize + marginX);
      const y = marginY + row * (qrSize + spacingY + 20);
      
      // Header da página (apenas primeira vez)
      if (row === 0 && col === 0) {
        pdf.setFontSize(20);
        pdf.setFont('helvetica', 'bold');
        pdf.text('🏮 SAKURA DINING - QR CODES', pageWidth / 2, 12, { align: 'center' });
        
        pdf.setFontSize(10);
        pdf.setFont('helvetica', 'normal');
        pdf.text(`Restaurante: ${restaurantSlug.toUpperCase()}`, pageWidth / 2, 17, { align: 'center' });
      }
      
      // Adicionar QR Code
      pdf.addImage(table.qrDataUrl, 'PNG', x, y, qrSize, qrSize);
      
      // Número da mesa (abaixo do QR)
      pdf.setFontSize(16);
      pdf.setFont('helvetica', 'bold');
      pdf.text(`MESA ${table.number}`, x + qrSize / 2, y + qrSize + 8, { align: 'center' });
      
      // URL (pequeno, abaixo do número)
      pdf.setFontSize(7);
      pdf.setFont('helvetica', 'normal');
      pdf.setTextColor(100, 100, 100);
      const shortUrl = table.url.replace(baseUrl, '').substring(0, 30) + '...';
      pdf.text(shortUrl, x + qrSize / 2, y + qrSize + 12, { align: 'center' });
      pdf.setTextColor(0, 0, 0);
      
      // Próxima posição
      col++;
      if (col >= cols) {
        col = 0;
        row++;
      }
      
      // Nova página?
      if (row >= rows) {
        if (index < tableQRs.length - 1) {
          pdf.addPage();
          page++;
          row = 0;
          col = 0;
        }
      }
    });
    
    // Adicionar rodapé em todas as páginas
    const totalPages = pdf.getNumberOfPages();
    for (let i = 1; i <= totalPages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.setTextColor(150, 150, 150);
      pdf.text(
        `Gerado em ${new Date().toLocaleDateString('pt-BR')} - Página ${i}/${totalPages}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }
    
    // Download do PDF
    const filename = `qrcodes_${restaurantSlug}_${new Date().getTime()}.pdf`;
    pdf.save(filename);
    
    console.log(`✅ PDF gerado: ${filename}`);
  } catch (error) {
    console.error('Erro ao gerar PDF:', error);
    throw error;
  }
}

/**
 * Pré-visualização de um QR Code individual (para tela)
 */
export async function previewQRCode(
  restaurantSlug: string,
  tableNumber: number,
  baseUrl: string = window.location.origin
): Promise<string> {
  const url = `${baseUrl}/menu?mesa=${tableNumber}&slug=${restaurantSlug}`;
  return await generateQRDataURL(url);
}

/**
 * Hook React para usar o gerador
 */
export function useQRCodeGenerator() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const generatePDF = async (
    restaurantSlug: string,
    numberOfTables: number
  ) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      await generateQRCodesPDF(restaurantSlug, numberOfTables);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };
  
  return {
    generatePDF,
    isGenerating,
    error
  };
}

// Para usar sem React
export default {
  generateQRCodesPDF,
  previewQRCode
};
