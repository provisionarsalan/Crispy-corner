import { useState, useEffect, useRef } from 'react';
import { fmt, readImage } from './storage.js';

// ─── SHARED STYLES ────────────────────────────────────────────────────────────
export const IS = {
  width: '100%', border: '2px solid #e5e7eb', borderRadius: 10, padding: '11px 14px',
  fontSize: 14, marginBottom: 12, outline: 'none', boxSizing: 'border-box',
  fontFamily: 'inherit', background: '#fff', color: '#1a1a2e',
};
export const LS = { display: 'block', fontWeight: 700, fontSize: 12, color: '#555', marginBottom: 5 };

// ─── TOAST ────────────────────────────────────────────────────────────────────
export function Toast({ message, type = 'success', onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, []);
  const bg = { success: '#22c55e', error: '#ef4444', info: '#3b82f6', warn: '#f59e0b' }[type] || '#22c55e';
  return (
    <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 99999, background: bg, color: '#fff', padding: '13px 20px', borderRadius: 12, fontWeight: 600, boxShadow: '0 8px 32px rgba(0,0,0,0.3)', maxWidth: 320, fontSize: 14, animation: 'slideUp 0.3s ease' }}>
      {message}
    </div>
  );
}

// ─── CONFIRM DIALOG ───────────────────────────────────────────────────────────
export function ConfirmDialog({ title, msg, onConfirm, onCancel, danger = true }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 10600, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 28, maxWidth: 360, width: '100%', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>{danger ? '⚠️' : '❓'}</div>
        <h3 style={{ margin: '0 0 8px', color: '#1a1a2e', fontSize: 18 }}>{title}</h3>
        <p style={{ color: '#666', fontSize: 14, margin: '0 0 24px' }}>{msg}</p>
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={onConfirm} style={{ flex: 1, background: danger ? '#ef4444' : '#e63946', color: '#fff', border: 'none', borderRadius: 12, padding: '12px 0', fontWeight: 700, cursor: 'pointer' }}>Confirm</button>
          <button onClick={onCancel} style={{ flex: 1, background: '#f3f4f6', color: '#555', border: 'none', borderRadius: 12, padding: '12px 0', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

// ─── MODAL WRAPPER ────────────────────────────────────────────────────────────
export function Modal({ children, onClose, maxWidth = 480 }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 10500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 28, maxWidth, width: '100%', maxHeight: '92vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', margin: 'auto', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#888' }}>✕</button>
        {children}
      </div>
    </div>
  );
}

// ─── IMAGE UPLOADER ───────────────────────────────────────────────────────────
export function ImageUploader({ current, onUpload, onRemove, size = 110 }) {
  const ref = useRef();
  const handle = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { alert('Image must be under 2MB'); return; }
    const b64 = await readImage(file);
    onUpload(b64);
  };
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <div onClick={() => ref.current.click()} style={{ width: size, height: size, borderRadius: 12, border: '2px dashed #e63946', background: current ? 'none' : '#fff9f9', overflow: 'hidden', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {current
          ? <img src={current} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          : <div style={{ textAlign: 'center', color: '#e63946' }}><div style={{ fontSize: 26 }}>📷</div><div style={{ fontSize: 10, fontWeight: 700, marginTop: 4 }}>Upload</div></div>
        }
      </div>
      {current && <button onClick={onRemove} style={{ position: 'absolute', top: -8, right: -8, width: 22, height: 22, borderRadius: '50%', background: '#ef4444', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>✕</button>}
      <input ref={ref} type="file" accept="image/*" style={{ display: 'none' }} onChange={handle} />
    </div>
  );
}

// ─── ITEM IMAGE DISPLAY ───────────────────────────────────────────────────────
export function ItemImage({ item, height = 160 }) {
  if (item?.image) return <img src={item.image} alt={item.name} style={{ width: '100%', height, objectFit: 'cover', display: 'block' }} />;
  return <div style={{ width: '100%', height, background: 'linear-gradient(135deg,#1a1a2e,#16213e)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: height * 0.38 }}>{item?.emoji || '🍕'}</div>;
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
export function StatCard({ label, value, icon, color }) {
  return (
    <div style={{ background: '#fff', borderRadius: 14, padding: '16px 18px', boxShadow: '0 2px 12px rgba(0,0,0,0.07)', borderLeft: `4px solid ${color}` }}>
      <div style={{ fontSize: 24, marginBottom: 6 }}>{icon}</div>
      <div style={{ fontSize: 22, fontWeight: 900, color: '#1a1a2e' }}>{value}</div>
      <div style={{ fontSize: 11, color: '#888', fontWeight: 600, marginTop: 4 }}>{label}</div>
    </div>
  );
}

// ─── ORDER STATUS BADGE ───────────────────────────────────────────────────────
export function StatusBadge({ status }) {
  const map = { received: ['#f59e0b', '📋'], preparing: ['#3b82f6', '👨‍🍳'], ready: ['#10b981', '✅'], picked: ['#8b5cf6', '🏍️'], delivered: ['#22c55e', '🎉'] };
  const [color, icon] = map[status] || ['#aaa', '❓'];
  return <span style={{ background: color + '20', color, border: `1px solid ${color}`, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>{icon} {status?.charAt(0).toUpperCase() + status?.slice(1)}</span>;
}