import React, { useState, useEffect } from 'react';
import { generateSecureTableUrl, getSessionToken, clearSessionToken } from '../../lib/sessionSecurity';
import { toast } from 'sonner';
import { useRestaurant } from '../../contexts/RestaurantContext';

interface TableSession {
  tableNumber: string;
  url: string;
  token: string;
  expiresAt: string;
  qrCode?: string;
}

export default function QRCodeGenerator() {
  const { restaurant, getLimit } = useRestaurant();
  const [tableSessions, setTableSessions] = useState<TableSession[]>([]);
  const [selectedTable, setSelectedTable] = useState<string>('1');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table'); // Modo de visualização
  const [expandedQR, setExpandedQR] = useState<string | null>(null); // Para expandir QR na tabela

  const maxTables = restaurant ? getLimit('max_tables') : 5;

  useEffect(() => {
    loadAllSessions();
  }, []);

  const loadAllSessions = () => {
    const sessions: TableSession[] = [];
    
    for (let i = 1; i <= maxTables; i++) {
      const tableNum = String(i);
      const token = getSessionToken(tableNum);
      
      if (token) {
        const url = generateSecureTableUrl(tableNum);
        sessions.push({
          tableNumber: tableNum,
          url,
          token: token.token,
          expiresAt: new Date(token.expiresAt).toLocaleString('pt-BR')
        });
      }
    }
    
    setTableSessions(sessions);
  };

  const generateNewSession = () => {
    const url = generateSecureTableUrl(selectedTable);
    toast.success(`QR Code gerado para Mesa ${selectedTable}`);
    loadAllSessions();
    
    // Copiar URL para clipboard
    navigator.clipboard.writeText(url);
    toast.info('URL copiada para área de transferência');
  };

  const revokeSession = (tableNumber: string) => {
    clearSessionToken(tableNumber);
    toast.success(`Sessão da Mesa ${tableNumber} revogada`);
    loadAllSessions();
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success('URL copiada!');
  };

  const generateQRCodeUrl = (url: string) => {
    // Usando serviço gratuito de QR Code
    return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;
  };

  const downloadQRCode = (tableNumber: string, url: string) => {
    const qrUrl = generateQRCodeUrl(url);
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `Mesa-${tableNumber}-QRCode.png`;
    link.click();
    toast.success(`QR Code da Mesa ${tableNumber} baixado!`);
  };

  return (
    <div style={{ 
      minHeight: '100vh', 
      background: 'linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%)',
      padding: '40px 20px',
      color: '#fff'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
          <h1 style={{ 
            fontSize: '2.5rem', 
            fontWeight: 'bold',
            background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '10px'
          }}>
            🔐 Gerador de QR Codes Seguros
          </h1>
          <p style={{ color: '#999', fontSize: '1rem' }}>
            Sistema de tokens temporários para acesso às mesas
          </p>
        </div>

        {/* Generator Form */}
        <div style={{ 
          background: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(10px)',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '40px',
          border: '1px solid rgba(212, 175, 55, 0.2)'
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '20px' }}>Gerar Nova Sessão</h2>
          
          <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <select
              value={selectedTable}
              onChange={(e) => setSelectedTable(e.target.value)}
              style={{
                padding: '12px 20px',
                fontSize: '1rem',
                borderRadius: '10px',
                border: '2px solid rgba(212, 175, 55, 0.3)',
                background: 'rgba(0, 0, 0, 0.3)',
                color: '#fff',
                cursor: 'pointer',
                flex: 1
              }}
            >
              {Array.from({ length: maxTables }, (_, i) => i + 1).map(num => (
                <option key={num} value={num}>Mesa {num}</option>
              ))}
            </select>

            <button
              onClick={generateNewSession}
              style={{
                padding: '12px 30px',
                fontSize: '1rem',
                fontWeight: 'bold',
                borderRadius: '10px',
                border: 'none',
                background: 'linear-gradient(135deg, #D4AF37 0%, #FFD700 100%)',
                color: '#000',
                cursor: 'pointer',
                transition: 'transform 0.2s',
                boxShadow: '0 4px 15px rgba(212, 175, 55, 0.3)'
              }}
              onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.95)'}
              onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              🔑 Gerar Token
            </button>
          </div>
        </div>

        {/* Active Sessions */}
        <div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '20px' 
          }}>
            <h2 style={{ fontSize: '1.5rem', margin: 0 }}>Sessões Ativas</h2>
            
            {/* Toggle de Visualização */}
            <div style={{ display: 'flex', gap: '8px', background: 'rgba(255, 255, 255, 0.05)', padding: '4px', borderRadius: '10px' }}>
              <button
                onClick={() => setViewMode('table')}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: viewMode === 'table' ? 'rgba(212, 175, 55, 0.3)' : 'transparent',
                  color: viewMode === 'table' ? '#D4AF37' : '#999',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                📋 Tabela
              </button>
              <button
                onClick={() => setViewMode('cards')}
                style={{
                  padding: '8px 16px',
                  fontSize: '0.85rem',
                  borderRadius: '8px',
                  border: 'none',
                  background: viewMode === 'cards' ? 'rgba(212, 175, 55, 0.3)' : 'transparent',
                  color: viewMode === 'cards' ? '#D4AF37' : '#999',
                  cursor: 'pointer',
                  fontWeight: 600,
                  transition: 'all 0.2s'
                }}
              >
                🎨 Cards
              </button>
            </div>
          </div>
          
          {tableSessions.length === 0 ? (
            <div style={{ 
              textAlign: 'center', 
              padding: '60px 20px',
              background: 'rgba(255, 255, 255, 0.02)',
              borderRadius: '20px',
              border: '1px dashed rgba(212, 175, 55, 0.2)'
            }}>
              <p style={{ color: '#666', fontSize: '1.1rem' }}>
                Nenhuma sessão ativa. Gere um token para começar.
              </p>
            </div>
          ) : viewMode === 'table' ? (
            /* MODO TABELA - Escalável */
            <div style={{
              background: 'rgba(255, 255, 255, 0.03)',
              borderRadius: '15px',
              overflow: 'hidden',
              border: '1px solid rgba(212, 175, 55, 0.2)'
            }}>
              {/* Header da Tabela */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: '80px 1fr 140px 180px 280px',
                gap: '12px',
                padding: '16px 20px',
                background: 'rgba(212, 175, 55, 0.1)',
                borderBottom: '1px solid rgba(212, 175, 55, 0.2)',
                fontSize: '0.75rem',
                fontWeight: 700,
                color: '#D4AF37',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                <div>Mesa</div>
                <div>Token</div>
                <div>QR Code</div>
                <div>Expira Em</div>
                <div style={{ textAlign: 'right' }}>Ações</div>
              </div>

              {/* Linhas da Tabela */}
              {tableSessions.map((session) => (
                <React.Fragment key={session.tableNumber}>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '80px 1fr 140px 180px 280px',
                    gap: '12px',
                    padding: '16px 20px',
                    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
                    alignItems: 'center',
                    transition: 'background 0.2s',
                    background: expandedQR === session.tableNumber ? 'rgba(212, 175, 55, 0.05)' : 'transparent'
                  }}
                  onMouseEnter={(e) => {
                    if (expandedQR !== session.tableNumber) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.02)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (expandedQR !== session.tableNumber) {
                      e.currentTarget.style.background = 'transparent';
                    }
                  }}
                >
                  {/* Mesa */}
                  <div style={{ 
                    fontSize: '1.1rem', 
                    fontWeight: 700, 
                    color: '#D4AF37' 
                  }}>
                    #{session.tableNumber}
                  </div>

                  {/* Token (abreviado com tooltip) */}
                  <div 
                    style={{ 
                      fontSize: '0.75rem', 
                      fontFamily: 'monospace',
                      color: '#999',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap'
                    }}
                    title={session.token}
                  >
                    {session.token.substring(0, 30)}...
                  </div>

                  {/* QR Code (botão para expandir) */}
                  <div>
                    <button
                      onClick={() => setExpandedQR(expandedQR === session.tableNumber ? null : session.tableNumber)}
                      style={{
                        padding: '6px 12px',
                        fontSize: '0.8rem',
                        borderRadius: '6px',
                        border: '1px solid rgba(212, 175, 55, 0.3)',
                        background: expandedQR === session.tableNumber ? 'rgba(212, 175, 55, 0.2)' : 'transparent',
                        color: '#D4AF37',
                        cursor: 'pointer',
                        fontWeight: 600,
                        transition: 'all 0.2s'
                      }}
                    >
                      {expandedQR === session.tableNumber ? '▼ Ocultar' : '▶ Visualizar'}
                    </button>
                  </div>

                  {/* Expira Em */}
                  <div style={{ fontSize: '0.85rem', color: '#ccc' }}>
                    {session.expiresAt}
                  </div>

                  {/* Ações */}
                  <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={() => copyUrl(session.url)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.8rem',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'rgba(212, 175, 55, 0.2)',
                        color: '#D4AF37',
                        cursor: 'pointer',
                        fontWeight: 600,
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(212, 175, 55, 0.3)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(212, 175, 55, 0.2)'}
                      title="Copiar URL"
                    >
                      📋
                    </button>
                    
                    <button
                      onClick={() => downloadQRCode(session.tableNumber, session.url)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.8rem',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'rgba(59, 130, 246, 0.2)',
                        color: '#60A5FA',
                        cursor: 'pointer',
                        fontWeight: 600,
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.3)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)'}
                      title="Baixar QR Code"
                    >
                      💾
                    </button>
                    
                    <button
                      onClick={() => revokeSession(session.tableNumber)}
                      style={{
                        padding: '8px 12px',
                        fontSize: '0.8rem',
                        borderRadius: '6px',
                        border: 'none',
                        background: 'rgba(239, 68, 68, 0.2)',
                        color: '#F87171',
                        cursor: 'pointer',
                        fontWeight: 600,
                        transition: 'all 0.2s'
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)'}
                      title="Revogar Sessão"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* QR Code Expandido (inline) */}
                {expandedQR === session.tableNumber && (
                  <div style={{
                    gridColumn: '1 / -1',
                    padding: '20px',
                    background: 'rgba(0, 0, 0, 0.3)',
                    borderTop: '1px solid rgba(212, 175, 55, 0.2)',
                    display: 'flex',
                    gap: '20px',
                    alignItems: 'center'
                  }}>
                    <img
                      src={generateQRCodeUrl(session.url)}
                      alt={`QR Code Mesa ${session.tableNumber}`}
                      style={{ 
                        width: '150px', 
                        height: '150px',
                        borderRadius: '10px',
                        border: '2px solid rgba(212, 175, 55, 0.3)'
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ marginBottom: '12px' }}>
                        <span style={{ color: '#999', fontSize: '0.75rem', textTransform: 'uppercase' }}>URL Segura:</span>
                        <p style={{ 
                          fontSize: '0.85rem', 
                          color: '#fff',
                          background: 'rgba(0, 0, 0, 0.3)',
                          padding: '10px 12px',
                          borderRadius: '8px',
                          marginTop: '5px',
                          wordBreak: 'break-all',
                          fontFamily: 'monospace'
                        }}>
                          {session.url}
                        </p>
                      </div>
                      <div>
                        <span style={{ color: '#999', fontSize: '0.75rem', textTransform: 'uppercase' }}>Token Completo:</span>
                        <p style={{ 
                          fontSize: '0.75rem', 
                          color: '#D4AF37',
                          fontFamily: 'monospace',
                          marginTop: '5px',
                          wordBreak: 'break-all'
                        }}>
                          {session.token}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </React.Fragment>
              ))}
            </div>
          ) : (
            /* MODO CARDS - Original (para quem prefere visual) */
            <div style={{ display: 'grid', gap: '20px' }}>
              {tableSessions.map((session) => (
                <div
                  key={session.tableNumber}
                  style={{
                    background: 'rgba(255, 255, 255, 0.05)',
                    backdropFilter: 'blur(10px)',
                    borderRadius: '15px',
                    padding: '25px',
                    border: '1px solid rgba(212, 175, 55, 0.2)',
                    display: 'grid',
                    gridTemplateColumns: '200px 1fr auto',
                    gap: '20px',
                    alignItems: 'center'
                  }}
                >
                  {/* QR Code */}
                  <div style={{ textAlign: 'center' }}>
                    <img
                      src={generateQRCodeUrl(session.url)}
                      alt={`QR Code Mesa ${session.tableNumber}`}
                      style={{ 
                        width: '180px', 
                        height: '180px',
                        borderRadius: '10px',
                        border: '2px solid rgba(212, 175, 55, 0.3)'
                      }}
                    />
                    <p style={{ 
                      marginTop: '10px', 
                      fontWeight: 'bold',
                      fontSize: '1.2rem',
                      color: '#D4AF37'
                    }}>
                      Mesa {session.tableNumber}
                    </p>
                  </div>

                  {/* Info */}
                  <div>
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{ color: '#999', fontSize: '0.85rem' }}>URL Segura:</span>
                      <p style={{ 
                        fontSize: '0.9rem', 
                        color: '#fff',
                        background: 'rgba(0, 0, 0, 0.3)',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        marginTop: '5px',
                        wordBreak: 'break-all',
                        fontFamily: 'monospace'
                      }}>
                        {session.url}
                      </p>
                    </div>
                    
                    <div style={{ marginBottom: '10px' }}>
                      <span style={{ color: '#999', fontSize: '0.85rem' }}>Token:</span>
                      <p style={{ 
                        fontSize: '0.8rem', 
                        color: '#D4AF37',
                        fontFamily: 'monospace',
                        marginTop: '5px'
                      }}>
                        {session.token.substring(0, 20)}...
                      </p>
                    </div>
                    
                    <div>
                      <span style={{ color: '#999', fontSize: '0.85rem' }}>Expira em:</span>
                      <p style={{ fontSize: '0.9rem', color: '#fff', marginTop: '5px' }}>
                        {session.expiresAt}
                      </p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <button
                      onClick={() => copyUrl(session.url)}
                      style={{
                        padding: '10px 20px',
                        fontSize: '0.9rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'rgba(212, 175, 55, 0.2)',
                        color: '#D4AF37',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        fontWeight: '600'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(212, 175, 55, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(212, 175, 55, 0.2)';
                      }}
                    >
                      📋 Copiar URL
                    </button>
                    
                    <button
                      onClick={() => downloadQRCode(session.tableNumber, session.url)}
                      style={{
                        padding: '10px 20px',
                        fontSize: '0.9rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'rgba(59, 130, 246, 0.2)',
                        color: '#60A5FA',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        fontWeight: '600'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(59, 130, 246, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(59, 130, 246, 0.2)';
                      }}
                    >
                      💾 Baixar QR
                    </button>
                    
                    <button
                      onClick={() => revokeSession(session.tableNumber)}
                      style={{
                        padding: '10px 20px',
                        fontSize: '0.9rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: 'rgba(239, 68, 68, 0.2)',
                        color: '#F87171',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                        fontWeight: '600'
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.3)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
                      }}
                    >
                      🗑️ Revogar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Info Box */}
        <div style={{
          marginTop: '40px',
          background: 'rgba(59, 130, 246, 0.1)',
          borderLeft: '4px solid #60A5FA',
          borderRadius: '10px',
          padding: '20px',
          color: '#93C5FD'
        }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '10px', color: '#60A5FA' }}>ℹ️ Como funciona?</h3>
          <ul style={{ paddingLeft: '20px', fontSize: '0.9rem', lineHeight: '1.8' }}>
            <li>Cada QR Code contém um <strong>token único</strong> e <strong>temporário</strong></li>
            <li>Tokens expiram em <strong>8 horas</strong> (duração típica de um serviço)</li>
            <li>Sistema verifica automaticamente a validade ao acessar</li>
            <li>URLs sem token válido são <strong>bloqueadas</strong></li>
            <li>Tokens são renovados automaticamente quando próximos da expiração</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
