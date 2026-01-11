export default function Skeleton() {
  return (
    <div className="menu-card" style={{ opacity: 0.6 }}>
      <div className="card-image-wrapper" style={{ background: 'var(--bg-elevated)', animation: 'pulse 1.5s infinite' }}></div>
      <div className="card-content">
        <div>
          <div style={{ height: '16px', background: 'var(--bg-elevated)', borderRadius: '4px', marginBottom: '8px', animation: 'pulse 1.5s infinite' }}></div>
          <div style={{ height: '12px', background: 'var(--bg-elevated)', borderRadius: '4px', width: '80%', animation: 'pulse 1.5s infinite 0.2s' }}></div>
        </div>
        <div style={{ height: '32px', background: 'var(--bg-elevated)', borderRadius: '6px', width: '100px', marginLeft: 'auto', animation: 'pulse 1.5s infinite 0.4s' }}></div>
      </div>
    </div>
  );
}
