import { useState, useRef, useEffect } from 'react';
import {
  getBranches, getBranchMenu, getBranchCats, addOrder,
  getUsers, setUsers, updateUser, genOrderId, genSpinCode,
  saveSpinCode, validateSpinCode, fmt, S
} from './storage.js';
import { RESTAURANT, SPIN_PRIZES, ORDER_STATUSES } from './data.js';
import { IS, LS, Toast, Modal, ItemImage } from './ui.jsx';
import AdminDashboard from './Admin.jsx';

// ─── LOGIN MODAL ──────────────────────────────────────────────────────────────
function LoginModal({ onClose, onLogin }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState('');
  const handle = () => {
    if (!f.email || !f.password) { setErr('Email and password required'); return; }
    if (mode === 'register' && (!f.name || !f.phone)) { setErr('Name and phone required'); return; }
    const users = getUsers();
    if (mode === 'register') {
      if (users.find(u => u.email === f.email)) { setErr('Email already registered'); return; }
      const user = { id: Date.now(), ...f, orders: [], joined: new Date().toISOString() };
      setUsers([...users, user]); onLogin(user);
    } else {
      const user = users.find(u => u.email === f.email && u.password === f.password);
      if (!user) { setErr('Invalid email or password'); return; }
      onLogin(user);
    }
  };
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 32, maxWidth: 400, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.3)', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#888' }}>✕</button>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>👤</div>
          <h2 style={{ margin: 0, color: '#1a1a2e', fontSize: 22, fontWeight: 800 }}>{mode === 'login' ? 'Welcome Back!' : 'Create Account'}</h2>
        </div>
        {err && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13 }}>{err}</div>}
        {mode === 'register' && <>
          <label style={LS}>Full Name *</label><input value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} placeholder="Your full name" style={IS} />
          <label style={LS}>Phone *</label><input value={f.phone} onChange={e => setF(x => ({ ...x, phone: e.target.value }))} placeholder="03XX-XXXXXXX" style={IS} />
        </>}
        <label style={LS}>Email *</label><input type="email" value={f.email} onChange={e => setF(x => ({ ...x, email: e.target.value }))} placeholder="you@email.com" style={IS} />
        <label style={LS}>Password *</label><input type="password" value={f.password} onChange={e => setF(x => ({ ...x, password: e.target.value }))} placeholder="Password" onKeyDown={e => e.key === 'Enter' && handle()} style={IS} />
        <button onClick={handle} style={{ width: '100%', background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 0', fontWeight: 700, fontSize: 16, cursor: 'pointer', marginBottom: 14 }}>
          {mode === 'login' ? 'Login' : 'Create Account'}
        </button>
        <div style={{ textAlign: 'center', fontSize: 13, color: '#666' }}>
          {mode === 'login' ? "New here? " : "Have an account? "}
          <span onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }} style={{ color: '#e63946', fontWeight: 700, cursor: 'pointer' }}>
            {mode === 'login' ? 'Register' : 'Login'}
          </span>
        </div>
      </div>
    </div>
  );
}

// ─── CART DRAWER ──────────────────────────────────────────────────────────────
function CartDrawer({ cart, onQty, onClose, onCheckout }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 8000, display: 'flex' }}>
      <div onClick={onClose} style={{ flex: 1, background: 'rgba(0,0,0,0.5)' }} />
      <div style={{ width: Math.min(420, window.innerWidth), background: '#fff', display: 'flex', flexDirection: 'column', boxShadow: '-8px 0 40px rgba(0,0,0,0.2)' }}>
        <div style={{ padding: '18px 22px', borderBottom: '1px solid #f0f0f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1a1a2e' }}>🛒 Your Cart</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#888' }}>✕</button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: '14px 20px' }}>
          {cart.length === 0
            ? <div style={{ textAlign: 'center', padding: '60px 0', color: '#aaa' }}><div style={{ fontSize: 56 }}>🛒</div><div style={{ marginTop: 12, fontWeight: 600 }}>Cart is empty</div></div>
            : cart.map(item => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12, padding: 12, background: '#f9f9f9', borderRadius: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, overflow: 'hidden', flexShrink: 0 }}>
                  {item.image ? <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>{item.emoji}</div>}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 700, fontSize: 14, color: '#1a1a2e' }}>{item.name}</div>
                  <div style={{ color: '#e63946', fontWeight: 700, fontSize: 13 }}>{fmt(item.price)}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <button onClick={() => onQty(item.id, -1)} style={{ width: 30, height: 30, borderRadius: 8, border: '2px solid #e63946', background: '#fff', color: '#e63946', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>-</button>
                  <span style={{ fontWeight: 700, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                  <button onClick={() => onQty(item.id, 1)} style={{ width: 30, height: 30, borderRadius: 8, border: '2px solid #e63946', background: '#e63946', color: '#fff', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>+</button>
                </div>
              </div>
            ))
          }
        </div>
        {cart.length > 0 && (
          <div style={{ padding: '18px 22px', borderTop: '1px solid #f0f0f0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: 18, fontWeight: 800, color: '#1a1a2e' }}>
              <span>Total</span><span style={{ color: '#e63946' }}>{fmt(total)}</span>
            </div>
            <button onClick={onCheckout} style={{ width: '100%', background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 14, padding: '15px 0', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>Place Order →</button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── CHECKOUT MODAL ───────────────────────────────────────────────────────────
function CheckoutModal({ cart, user, branches, onClose, onOrderPlaced }) {
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const [f, setF] = useState({ name: user?.name || '', phone: user?.phone || '', address: '', payment: 'cod', branchId: branches[0]?.id || '', notes: '', spinCode: '' });
  const [spinValidation, setSpinValidation] = useState(null);
  const [err, setErr] = useState('');

  const checkSpinCode = () => {
    if (!f.spinCode.trim()) { setSpinValidation(null); return; }
    const result = validateSpinCode(f.spinCode.trim());
    setSpinValidation(result);
  };

  const finalTotal = () => {
    if (spinValidation?.valid && spinValidation.prize?.type === 'discount') {
      const d = spinValidation.prize.value;
      if (d <= 100 && d >= 1 && d <= 20) return Math.round(total * (1 - d / 100)); // percent
      return Math.max(0, total - d); // fixed amount
    }
    return total;
  };

  const place = () => {
    if (!f.name || !f.phone || !f.address) { setErr('Name, phone and address are required'); return; }
    if (!f.branchId) { setErr('Please select a branch'); return; }
    if (f.spinCode && !spinValidation?.valid) { setErr('Invalid or used spin code. Clear it or correct it.'); return; }
    const order = {
      id: genOrderId(), items: cart, total: finalTotal(), originalTotal: total,
      name: f.name, phone: f.phone, address: f.address, payment: f.payment,
      branchId: f.branchId, notes: f.notes,
      spinCode: f.spinCode ? f.spinCode.toUpperCase() : null,
      spinPrize: spinValidation?.valid ? spinValidation.prize?.label : null,
      status: 'received', placedAt: new Date().toISOString(), userId: user?.id || null,
    };
    addOrder(f.branchId, order);
    if (f.spinCode && spinValidation?.valid) {
      const { markSpinCodeUsed: msu } = require ? null : null;
      import('./storage.js').then(m => m.markSpinCodeUsed(f.spinCode.toUpperCase()));
    }
    if (user) updateUser(user.id, { orders: [...(user.orders || []), order.id] });
    onOrderPlaced(order);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 9000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }}>
      <div style={{ background: '#fff', borderRadius: 20, padding: 28, maxWidth: 500, width: '100%', margin: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.3)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: '#1a1a2e' }}>📦 Checkout</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer' }}>✕</button>
        </div>
        {err && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13 }}>{err}</div>}

        <label style={LS}>Your Name *</label><input value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} placeholder="Full name" style={IS} />
        <label style={LS}>Phone *</label><input value={f.phone} onChange={e => setF(x => ({ ...x, phone: e.target.value }))} placeholder="03XX-XXXXXXX" style={IS} />
        <label style={LS}>Delivery Address *</label>
        <textarea value={f.address} onChange={e => setF(x => ({ ...x, address: e.target.value }))} placeholder="House no, street, area, city..." style={{ ...IS, height: 68, resize: 'vertical' }} />
        <label style={LS}>Select Branch *</label>
        <select value={f.branchId} onChange={e => setF(x => ({ ...x, branchId: e.target.value }))} style={IS}>
          {branches.filter(b => b.status === 'open').map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <label style={LS}>Payment</label>
        <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
          {[['cod', '💵 Cash'], ['bank', '🏦 Bank'], ['easypaisa', '📱 EasyPaisa']].map(([v, l]) => (
            <button key={v} onClick={() => setF(x => ({ ...x, payment: v }))} style={{ flex: 1, padding: '9px 4px', borderRadius: 10, border: `2px solid ${f.payment === v ? '#e63946' : '#e5e7eb'}`, background: f.payment === v ? '#fef2f2' : '#fff', fontWeight: 700, fontSize: 11, cursor: 'pointer', color: f.payment === v ? '#e63946' : '#666' }}>{l}</button>
          ))}
        </div>

        {/* Spin Code */}
        <label style={LS}>🎡 Spin & Win Code (optional)</label>
        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
          <input value={f.spinCode} onChange={e => { setF(x => ({ ...x, spinCode: e.target.value.toUpperCase() })); setSpinValidation(null); }} placeholder="e.g. SP-XXXXXXXX" style={{ ...IS, marginBottom: 0, flex: 1, fontFamily: 'monospace', fontWeight: 700, letterSpacing: 1 }} />
          <button onClick={checkSpinCode} style={{ background: '#f59e0b', color: '#fff', border: 'none', borderRadius: 10, padding: '0 16px', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontSize: 13 }}>Verify</button>
        </div>
        {spinValidation && (
          <div style={{ background: spinValidation.valid ? '#f0fdf4' : '#fef2f2', border: `1px solid ${spinValidation.valid ? '#86efac' : '#fca5a5'}`, borderRadius: 10, padding: '10px 14px', marginBottom: 14, fontSize: 13 }}>
            {spinValidation.valid
              ? <span style={{ color: '#16a34a', fontWeight: 700 }}>✅ Valid! Prize: 🎁 {spinValidation.prize?.label}</span>
              : <span style={{ color: '#dc2626', fontWeight: 700 }}>❌ {spinValidation.msg}</span>
            }
          </div>
        )}

        <label style={LS}>Special Instructions</label>
        <textarea value={f.notes} onChange={e => setF(x => ({ ...x, notes: e.target.value }))} placeholder="Any requests..." style={{ ...IS, height: 52, resize: 'none' }} />

        {/* Summary */}
        <div style={{ background: '#f9f9f9', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
          <div style={{ fontWeight: 700, fontSize: 12, color: '#888', marginBottom: 8 }}>ORDER SUMMARY</div>
          {cart.map(i => <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 5, color: '#333' }}><span>{i.emoji} {i.name} × {i.qty}</span><span style={{ fontWeight: 600 }}>{fmt(i.price * i.qty)}</span></div>)}
          {spinValidation?.valid && spinValidation.prize?.type === 'discount' && (
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#16a34a', fontWeight: 700 }}>
              <span>🎁 Spin Discount</span><span>- {fmt(total - finalTotal())}</span>
            </div>
          )}
          <div style={{ borderTop: '1px solid #e5e7eb', marginTop: 10, paddingTop: 10, display: 'flex', justifyContent: 'space-between', fontWeight: 800, fontSize: 16 }}>
            <span>Total</span><span style={{ color: '#e63946' }}>{fmt(finalTotal())}</span>
          </div>
        </div>
        <button onClick={place} style={{ width: '100%', background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 14, padding: '15px 0', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>Confirm Order 🎉</button>
      </div>
    </div>
  );
}

// ─── ORDER TRACKER ────────────────────────────────────────────────────────────
function OrderTracker({ order, onClose }) {
  const [step, setStep] = useState(0);
  const [secs, setSecs] = useState(45 * 60);
  const [pos, setPos] = useState({ lat: 33.720, lng: 73.040 });

  useEffect(() => { const t = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (step < ORDER_STATUSES.length - 1) {
      const d = [8000, 15000, 22000, 30000][step] || 10000;
      const t = setTimeout(() => setStep(s => s + 1), d);
      return () => clearTimeout(t);
    }
  }, [step]);
  useEffect(() => {
    if (step >= 3) {
      const t = setInterval(() => setPos(p => ({ lat: p.lat + (Math.random() - 0.5) * 0.001, lng: p.lng + (Math.random() - 0.5) * 0.001 })), 3000);
      return () => clearInterval(t);
    }
  }, [step]);

  const m = Math.floor(secs / 60), s = secs % 60;
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 9500, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto' }}>
      <div style={{ background: '#fff', borderRadius: 24, maxWidth: 480, width: '100%', overflow: 'hidden', margin: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }}>
        <div style={{ background: 'linear-gradient(135deg,#e63946,#c1121f)', padding: '22px 26px', color: '#fff' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <div><div style={{ fontSize: 11, opacity: 0.8 }}>Order ID</div><div style={{ fontSize: 22, fontWeight: 900, letterSpacing: 1 }}>{order.id}</div></div>
            <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: 10, width: 36, height: 36, cursor: 'pointer', fontSize: 16 }}>✕</button>
          </div>
          {secs > 0 && step < 4 && (
            <div style={{ marginTop: 14, background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '10px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 10, opacity: 0.8 }}>ESTIMATED DELIVERY</div>
              <div style={{ fontSize: 30, fontWeight: 900 }}>{String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}</div>
            </div>
          )}
          {step === 4 && <div style={{ marginTop: 14, background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '14px', textAlign: 'center' }}><div style={{ fontSize: 28 }}>🎉</div><div style={{ fontWeight: 800 }}>Delivered!</div></div>}
        </div>
        <div style={{ padding: '20px 24px' }}>
          {ORDER_STATUSES.map((st, i) => {
            const done = i <= step, active = i === step;
            return (
              <div key={st.key} style={{ display: 'flex', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginRight: 14 }}>
                  <div style={{ width: 42, height: 42, borderRadius: '50%', background: done ? st.color : '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, boxShadow: active ? `0 0 0 4px ${st.color}33` : 'none', transition: 'all 0.4s' }}>{done ? st.icon : '○'}</div>
                  {i < ORDER_STATUSES.length - 1 && <div style={{ width: 2, height: 24, background: done && i < step ? st.color : '#e5e7eb' }} />}
                </div>
                <div style={{ paddingTop: 9, paddingBottom: i < ORDER_STATUSES.length - 1 ? 16 : 0 }}>
                  <div style={{ fontWeight: active ? 800 : 600, color: done ? '#1a1a2e' : '#bbb', fontSize: 14 }}>{st.label}</div>
                  {active && <div style={{ fontSize: 11, color: st.color, fontWeight: 600, marginTop: 2 }}>● In progress...</div>}
                </div>
              </div>
            );
          })}
        </div>
        {step >= 3 && step < 4 && (
          <div style={{ margin: '0 24px 20px', background: '#e8f4f8', borderRadius: 14, padding: 16, textAlign: 'center', border: '2px dashed #3b82f6' }}>
            <div style={{ fontSize: 36 }}>🏍️</div>
            <div style={{ fontWeight: 700, color: '#1a1a2e', marginTop: 6 }}>Rider is on the way!</div>
            <div style={{ fontSize: 12, color: '#3b82f6', marginTop: 4 }}>📍 {pos.lat.toFixed(4)}, {pos.lng.toFixed(4)}</div>
            <div style={{ display: 'flex', gap: 10, marginTop: 12, justifyContent: 'center' }}>
              <a href={`tel:${RESTAURANT.phone[0]}`} style={{ padding: '8px 16px', background: '#22c55e', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 12 }}>📞 Call</a>
              <a href="https://wa.me/923305363789" target="_blank" style={{ padding: '8px 16px', background: '#25d366', color: '#fff', borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 12 }}>💬 WhatsApp</a>
            </div>
          </div>
        )}
        {order.spinPrize && (
          <div style={{ margin: '0 24px 20px', background: '#fef9c3', borderRadius: 14, padding: '12px 16px', border: '1px solid #fde68a' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#854d0e' }}>🎡 Spin Reward Applied: {order.spinPrize}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── SPIN WHEEL ───────────────────────────────────────────────────────────────
function SpinWheel({ onClose, user, onSpinCode }) {
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [prize, setPrize] = useState(null);
  const [code, setCode] = useState(null);
  const [copied, setCopied] = useState(false);
  const colors = ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#e63946', '#264653', '#f4a261', '#2a9d8f'];

  const spin = () => {
    if (spinning || prize) return;
    setSpinning(true);
    const total = rotation + 360 * (5 + Math.floor(Math.random() * 5)) + Math.floor(Math.random() * 360);
    setRotation(total);
    setTimeout(() => {
      setSpinning(false);
      const idx = Math.floor(((360 - (total % 360)) / 360) * SPIN_PRIZES.length) % SPIN_PRIZES.length;
      const won = SPIN_PRIZES[idx];
      setPrize(won);
      if (won.type !== 'none') {
        const newCode = genSpinCode();
        saveSpinCode(newCode, won);
        setCode(newCode);
        onSpinCode(newCode, won);
      }
    }, 3500);
  };

  const copyCode = () => {
    if (code) { navigator.clipboard.writeText(code).catch(() => {}); setCopied(true); setTimeout(() => setCopied(false), 2000); }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div style={{ background: '#1a1a2e', borderRadius: 24, padding: '28px 24px', maxWidth: 420, width: '100%', textAlign: 'center', border: '2px solid #e63946' }}>
        <h2 style={{ color: '#fff', fontSize: 24, fontWeight: 800, margin: '0 0 4px' }}>🎡 Spin & Win!</h2>
        <p style={{ color: '#aaa', fontSize: 13, margin: '0 0 22px' }}>
          {!user ? '🔒 Login to spin and win rewards!' : prize ? 'You spun today!' : 'Tap SPIN to try your luck!'}
        </p>

        <div style={{ position: 'relative', width: 280, height: 280, margin: '0 auto 22px' }}>
          <div style={{ position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)', fontSize: 28, zIndex: 2 }}>▼</div>
          <svg width="280" height="280" viewBox="0 0 280 280" style={{ transform: `rotate(${rotation}deg)`, transition: spinning ? 'transform 3.5s cubic-bezier(0.17,0.67,0.12,0.99)' : 'none', filter: 'drop-shadow(0 4px 20px rgba(230,57,70,0.5))' }}>
            {SPIN_PRIZES.map((p, i) => {
              const a = 360 / SPIN_PRIZES.length, s = (i * a) * Math.PI / 180, e = ((i + 1) * a) * Math.PI / 180;
              const x1 = 140 + 130 * Math.cos(s), y1 = 140 + 130 * Math.sin(s), x2 = 140 + 130 * Math.cos(e), y2 = 140 + 130 * Math.sin(e);
              const mx = 140 + 85 * Math.cos((s + e) / 2), my = 140 + 85 * Math.sin((s + e) / 2);
              return (<g key={i}>
                <path d={`M140,140 L${x1},${y1} A130,130 0 0,1 ${x2},${y2} Z`} fill={colors[i]} stroke="#fff" strokeWidth="2" />
                <text x={mx} y={my} textAnchor="middle" dominantBaseline="middle" fill="#fff" fontSize="11" fontWeight="700" transform={`rotate(${i * a + a / 2},${mx},${my})`}>{p.label}</text>
              </g>);
            })}
            <circle cx="140" cy="140" r="18" fill="#fff" stroke="#e63946" strokeWidth="3" />
          </svg>
        </div>

        {prize && (
          <div style={{ background: prize.type === 'none' ? '#333' : 'linear-gradient(135deg,#e63946,#f4a261)', borderRadius: 14, padding: '16px 20px', marginBottom: 16 }}>
            {prize.type === 'none'
              ? <div style={{ color: '#aaa', fontSize: 16, fontWeight: 700 }}>😅 Try Again Next Time!</div>
              : <>
                <div style={{ color: '#fff', fontSize: 20, fontWeight: 800 }}>🎉 You won: {prize.label}!</div>
                {code && (
                  <div style={{ marginTop: 12 }}>
                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 6 }}>Your unique reward code:</div>
                    <div style={{ background: 'rgba(0,0,0,0.3)', borderRadius: 10, padding: '10px 16px', fontFamily: 'monospace', fontSize: 20, fontWeight: 900, color: '#fff', letterSpacing: 2 }}>{code}</div>
                    <button onClick={copyCode} style={{ marginTop: 8, background: 'rgba(255,255,255,0.2)', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 18px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>
                      {copied ? '✅ Copied!' : '📋 Copy Code'}
                    </button>
                    <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 11, marginTop: 8 }}>Enter this code at checkout to claim your reward!</div>
                  </div>
                )}
              </>
            }
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          {!prize && user && (
            <button onClick={spin} disabled={spinning} style={{ flex: 1, background: spinning ? '#555' : 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 0', fontWeight: 700, fontSize: 16, cursor: spinning ? 'not-allowed' : 'pointer' }}>
              {spinning ? '🌀 Spinning...' : '🎡 SPIN!'}
            </button>
          )}
          <button onClick={onClose} style={{ flex: 1, background: '#333', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 0', fontWeight: 700, cursor: 'pointer' }}>Close</button>
        </div>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [branches, setBranchesState] = useState(getBranches);
  const [selectedBranchId, setSelectedBranchId] = useState(() => getBranches()[0]?.id || null);
  const [menu, setMenu] = useState(() => getBranchMenu(getBranches()[0]?.id || ''));
  const [cats, setCats] = useState(() => getBranchCats(getBranches()[0]?.id || ''));
  const [cart, setCart] = useState([]);
  const [activeCat, setActiveCat] = useState('Deals');
  const [search, setSearch] = useState('');
  const [user, setUser] = useState(() => S.get('cc_current_user'));
  const [showCart, setShowCart] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showTracker, setShowTracker] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showSpin, setShowSpin] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [toast, setToast] = useState(null);
  const [adminKey, setAdminKey] = useState(0);
  const menuRef = useRef();

  const showMsg = (message, type = 'success') => setToast({ message, type });

  // When branch changes, reload menu
  const switchBranch = (bid) => {
    setSelectedBranchId(bid);
    setMenu(getBranchMenu(bid));
    setCats(getBranchCats(bid));
    setCart([]);
    setActiveCat('Deals');
  };

  // Refresh branches from storage after admin closes
  const handleAdminClose = () => {
    const freshBranches = getBranches();
    setBranchesState(freshBranches);
    const current = freshBranches.find(b => b.id === selectedBranchId) || freshBranches[0];
    if (current) { switchBranch(current.id); }
    setShowAdmin(false);
    setAdminKey(k => k + 1);
  };

  const addToCart = (item) => {
    if (item.available === false) { showMsg('⛔ This item is currently out of stock', 'error'); return; }
    setCart(c => { const ex = c.find(i => i.id === item.id); return ex ? c.map(i => i.id === item.id ? { ...i, qty: i.qty + 1 } : i) : [...c, { ...item, qty: 1 }]; });
    showMsg(`${item.emoji} ${item.name} added!`);
  };
  const updateQty = (id, d) => setCart(c => c.map(i => i.id === id ? { ...i, qty: i.qty + d } : i).filter(i => i.qty > 0));

  const handleLogin = (u) => { setUser(u); S.set('cc_current_user', u); setShowLogin(false); showMsg(`Welcome, ${u.name}! 👋`); };
  const handleLogout = () => { setUser(null); S.del('cc_current_user'); showMsg('Logged out', 'info'); };
  const handleOrderPlaced = (order) => {
    setShowCheckout(false); setCart([]);
    setCurrentOrder(order); setShowTracker(true);
    showMsg(`Order ${order.id} placed! 🎉`);
  };
  const handleSpinCode = (code, prize) => { /* code saved in storage already */ };

  const cartCount = cart.reduce((s, i) => s + i.qty, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.qty, 0);

  const currentBranch = branches.find(b => b.id === selectedBranchId) || branches[0];
  const filtered = menu.filter(m => m.available !== false && (search ? m.name.toLowerCase().includes(search.toLowerCase()) : m.cat === activeCat));
  const deals = menu.filter(m => m.available !== false && m.cat === 'Deals');

  return (
    <div key={adminKey} style={{ fontFamily: "'Segoe UI',system-ui,-apple-system,sans-serif", background: '#fff', minHeight: '100vh' }}>
      <style>{`
        *{box-sizing:border-box;margin:0;padding:0;}
        @keyframes slideUp{from{transform:translateY(20px);opacity:0}to{transform:translateY(0);opacity:1}}
        @keyframes bounce{0%,100%{transform:scale(1)}50%{transform:scale(1.1)}}
        @keyframes pulse{0%,100%{opacity:0.05}50%{opacity:0.12}}
        ::-webkit-scrollbar{width:5px;height:5px}
        ::-webkit-scrollbar-thumb{background:#e63946;border-radius:3px}
        .mc{transition:transform 0.18s,box-shadow 0.18s;}
        .mc:hover{transform:translateY(-3px);box-shadow:0 12px 36px rgba(230,57,70,0.13)!important;}
        .ab{transition:all 0.13s;}
        .ab:hover{background:#c1121f!important;transform:scale(1.04);}
        input:focus,textarea:focus,select:focus{border-color:#e63946!important;box-shadow:0 0 0 3px rgba(230,57,70,0.1);outline:none;}
        @media(max-width:600px){
          .hide-xs{display:none!important;}
          .hero-h{font-size:26px!important;}
          .menu-grid{grid-template-columns:repeat(2,1fr)!important;}
          .deal-card{min-width:210px!important;}
          .branches-grid{grid-template-columns:1fr!important;}
          .hero-pad{padding:40px 14px 60px!important;}
          .stat-bar{gap:14px!important;}
        }
        @media(min-width:601px) and (max-width:900px){
          .menu-grid{grid-template-columns:repeat(3,1fr)!important;}
        }
        @media(min-width:901px){
          .menu-grid{grid-template-columns:repeat(auto-fill,minmax(240px,1fr))!important;}
        }
        @media(min-width:1280px){
          .menu-grid{grid-template-columns:repeat(auto-fill,minmax(260px,1fr))!important;}
        }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav style={{ background: '#1a1a2e', position: 'sticky', top: 0, zIndex: 1000, boxShadow: '0 2px 20px rgba(0,0,0,0.4)' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto', padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 58 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', flexShrink: 0 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'linear-gradient(135deg,#e63946,#c1121f)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🍕</div>
            <div>
              <div style={{ color: '#fff', fontWeight: 900, fontSize: 14, lineHeight: 1.2 }}>The Crispy Corner</div>
              <div style={{ color: '#e63946', fontSize: 9, fontWeight: 600, letterSpacing: 0.5 }}>PIZZA & FAST FOOD</div>
            </div>
          </div>

          {/* Branch switcher */}
          <div className="hide-xs" style={{ flex: 1, maxWidth: 300, margin: '0 16px' }}>
            <select value={selectedBranchId} onChange={e => switchBranch(e.target.value)} style={{ width: '100%', background: '#2d2d4e', border: '1px solid #444', color: '#fff', borderRadius: 8, padding: '7px 12px', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
              {branches.filter(b => b.status !== 'closed').map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <button onClick={() => setShowSpin(true)} style={{ background: 'linear-gradient(135deg,#f59e0b,#d97706)', color: '#fff', border: 'none', borderRadius: 20, padding: '7px 12px', fontWeight: 700, cursor: 'pointer', fontSize: 12, whiteSpace: 'nowrap' }}>🎡 Spin</button>
            {user
              ? <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span className="hide-xs" style={{ color: '#aaa', fontSize: 12 }}>👤 {user.name?.split(' ')[0]}</span>
                  <button onClick={handleLogout} style={{ background: '#2d2d4e', color: '#aaa', border: 'none', borderRadius: 8, padding: '6px 10px', cursor: 'pointer', fontSize: 11 }}>Out</button>
                </div>
              : <button onClick={() => setShowLogin(true)} style={{ background: '#e63946', color: '#fff', border: 'none', borderRadius: 20, padding: '7px 14px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Login</button>
            }
            <button onClick={() => setShowAdmin(true)} title="Admin" style={{ background: '#2d2d4e', color: '#aaa', border: 'none', borderRadius: 8, padding: '7px 9px', cursor: 'pointer' }}>⚙️</button>
            <button onClick={() => setShowCart(true)} style={{ background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 20, padding: '7px 14px', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
              🛒{cartCount > 0 && <><span style={{ background: '#f59e0b', color: '#000', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 900 }}>{cartCount}</span><span className="hide-xs" style={{ fontSize: 12 }}>{fmt(cartTotal)}</span></>}
            </button>
          </div>
        </div>

        {/* Mobile branch switcher */}
        <div style={{ display: 'none' }} className="xs-branch">
          <select value={selectedBranchId} onChange={e => switchBranch(e.target.value)} style={{ width: '100%', background: '#2d2d4e', border: 'none', borderTop: '1px solid #333', color: '#aaa', padding: '8px 16px', fontSize: 12, fontFamily: 'inherit' }}>
            {branches.filter(b => b.status !== 'closed').map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
          </select>
        </div>
      </nav>

      {/* ── HERO ── */}
      <div className="hero-pad" style={{ background: 'linear-gradient(135deg,#1a1a2e 0%,#16213e 55%,#0f3460 100%)', padding: '52px 20px 68px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        {['🍕', '🍔', '🍗', '🌯', '🍟', '🥤'].map((e, i) => <div key={i} style={{ position: 'absolute', fontSize: 'clamp(36px,5vw,56px)', top: `${16 + i * 12}%`, left: `${3 + i * 16}%`, animation: `pulse ${2 + i * 0.3}s ease-in-out infinite`, pointerEvents: 'none' }}>{e}</div>)}
        <div style={{ position: 'relative', maxWidth: 680, margin: '0 auto' }}>
          {currentBranch && (
            <div style={{ display: 'inline-block', background: 'rgba(230,57,70,0.15)', border: '1px solid rgba(230,57,70,0.3)', borderRadius: 30, padding: '5px 16px', marginBottom: 16 }}>
              <span style={{ color: '#e63946', fontSize: 12, fontWeight: 700 }}>🟢 {currentBranch.name} • {currentBranch.hours || RESTAURANT.hours}</span>
            </div>
          )}
          <h1 className="hero-h" style={{ color: '#fff', fontSize: 'clamp(24px,5vw,50px)', fontWeight: 900, margin: '0 0 14px', lineHeight: 1.1 }}>
            Taste the <span style={{ color: '#e63946' }}>Crispy</span> Difference
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 'clamp(13px,2vw,17px)', margin: '0 0 28px', lineHeight: 1.6 }}>
            Islamabad's favourite pizza & fast food — fresh, hot & delivered.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button onClick={() => menuRef.current?.scrollIntoView({ behavior: 'smooth' })} style={{ background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 50, padding: '13px 30px', fontWeight: 800, fontSize: 15, cursor: 'pointer', boxShadow: '0 8px 28px rgba(230,57,70,0.4)' }}>Order Now 🍕</button>
            <a href={`tel:${currentBranch?.phone || RESTAURANT.phone[0]}`} style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '2px solid rgba(255,255,255,0.2)', borderRadius: 50, padding: '11px 26px', fontWeight: 700, fontSize: 14, textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: 6 }}>📞 Call Branch</a>
          </div>
        </div>
        <div className="stat-bar" style={{ display: 'flex', justifyContent: 'center', gap: 'clamp(14px,4vw,52px)', marginTop: 40, flexWrap: 'wrap' }}>
          {[['3', 'Branches'], ['45min', 'Avg Delivery'], ['11AM-3AM', 'Open Daily'], [menu.filter(m => m.available !== false).length + '+', 'Menu Items']].map(([v, l]) => (
            <div key={l} style={{ textAlign: 'center' }}>
              <div style={{ color: '#e63946', fontSize: 'clamp(16px,3vw,24px)', fontWeight: 900 }}>{v}</div>
              <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 11, fontWeight: 600 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Mobile branch selector strip */}
      <div style={{ background: '#f9f9f9', padding: '10px 16px', borderBottom: '1px solid #f0f0f0', display: 'flex', gap: 8, overflowX: 'auto' }}>
        {branches.filter(b => b.status !== 'closed').map(b => (
          <button key={b.id} onClick={() => switchBranch(b.id)} style={{ padding: '8px 16px', borderRadius: 20, border: `2px solid ${selectedBranchId === b.id ? '#e63946' : '#e5e7eb'}`, background: selectedBranchId === b.id ? '#fef2f2' : '#fff', color: selectedBranchId === b.id ? '#e63946' : '#666', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontSize: 12, flexShrink: 0 }}>
            🏪 {b.name}
          </button>
        ))}
      </div>

      {/* ── DEALS CAROUSEL ── */}
      {deals.length > 0 && (
        <div style={{ background: '#fff9f9', padding: '32px 16px' }}>
          <div style={{ maxWidth: 1300, margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
              <h2 style={{ fontSize: 'clamp(17px,3vw,22px)', fontWeight: 900, color: '#1a1a2e' }}>🔥 Featured Deals</h2>
              <button onClick={() => { setActiveCat('Deals'); menuRef.current?.scrollIntoView({ behavior: 'smooth' }); }} style={{ color: '#e63946', background: 'none', border: 'none', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>View All →</button>
            </div>
            <div style={{ display: 'flex', gap: 14, overflowX: 'auto', paddingBottom: 8, scrollSnapType: 'x mandatory' }}>
              {deals.map(deal => (
                <div key={deal.id} className="deal-card" style={{ minWidth: 'clamp(200px,55vw,250px)', background: 'linear-gradient(135deg,#1a1a2e,#16213e)', borderRadius: 18, overflow: 'hidden', flexShrink: 0, scrollSnapAlign: 'start', border: '1px solid rgba(230,57,70,0.2)' }}>
                  <div style={{ height: 120, position: 'relative' }}>
                    <ItemImage item={deal} height={120} />
                    {deal.badge && <div style={{ position: 'absolute', top: 8, left: 8, background: '#e63946', color: '#fff', borderRadius: 20, padding: '3px 10px', fontSize: 10, fontWeight: 700 }}>{deal.badge}</div>}
                  </div>
                  <div style={{ padding: '12px 14px' }}>
                    <div style={{ color: '#fff', fontWeight: 800, fontSize: 14, marginBottom: 4 }}>{deal.name}</div>
                    <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 11, marginBottom: 10, lineHeight: 1.4 }}>{deal.desc}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ color: '#e63946', fontWeight: 900, fontSize: 16 }}>{fmt(deal.price)}</div>
                      <button className="ab" onClick={() => addToCart(deal)} style={{ background: '#e63946', color: '#fff', border: 'none', borderRadius: 10, padding: '7px 14px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Add +</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── MENU ── */}
      <div ref={menuRef} style={{ maxWidth: 1300, margin: '0 auto', padding: '32px 16px' }}>
        <h2 style={{ fontSize: 'clamp(17px,3vw,24px)', fontWeight: 900, color: '#1a1a2e', marginBottom: 18 }}>
          Full Menu <span style={{ color: '#aaa', fontSize: 13, fontWeight: 400 }}>— {currentBranch?.name}</span>
        </h2>
        <div style={{ position: 'relative', marginBottom: 16 }}>
          <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 17 }}>🔍</span>
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search menu..." style={{ ...IS, paddingLeft: 44, borderRadius: 50, background: '#f9f9f9', marginBottom: 0, fontSize: 14 }} />
          {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#888', fontSize: 18 }}>✕</button>}
        </div>
        {!search && (
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 22, paddingBottom: 4, scrollbarWidth: 'none' }}>
            {cats.map(cat => <button key={cat} onClick={() => setActiveCat(cat)} style={{ padding: '8px 18px', borderRadius: 50, border: `2px solid ${activeCat === cat ? '#e63946' : '#e5e7eb'}`, background: activeCat === cat ? '#e63946' : '#fff', color: activeCat === cat ? '#fff' : '#666', fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap', fontSize: 13, transition: 'all 0.15s', flexShrink: 0 }}>{cat}</button>)}
          </div>
        )}
        <div className="menu-grid" style={{ display: 'grid', gap: 14 }}>
          {filtered.map(item => (
            <div key={item.id} className="mc" style={{ background: '#fff', borderRadius: 16, border: '1px solid #f0f0f0', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', overflow: 'hidden' }}>
              <div style={{ position: 'relative' }}>
                <ItemImage item={item} height={150} />
                {item.badge && <div style={{ position: 'absolute', top: 8, right: 8, background: '#e63946', color: '#fff', borderRadius: 20, padding: '3px 10px', fontSize: 10, fontWeight: 700 }}>{item.badge}</div>}
              </div>
              <div style={{ padding: '12px 14px 14px' }}>
                <h3 style={{ fontSize: 14, fontWeight: 800, color: '#1a1a2e', marginBottom: 4 }}>{item.name}</h3>
                <p style={{ fontSize: 12, color: '#888', lineHeight: 1.4, marginBottom: 8 }}>{item.desc}</p>
                {item.size && <div style={{ fontSize: 10, color: '#aaa', marginBottom: 6 }}>📏 {item.size}</div>}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ fontSize: 17, fontWeight: 900, color: '#e63946' }}>{fmt(item.price)}</div>
                  <button className="ab" onClick={() => addToCart(item)} style={{ background: '#e63946', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 14px', fontWeight: 800, cursor: 'pointer', fontSize: 13 }}>Add +</button>
                </div>
              </div>
            </div>
          ))}
        </div>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#aaa' }}>
            <div style={{ fontSize: 52 }}>🍽️</div>
            <div style={{ fontSize: 16, fontWeight: 600, marginTop: 12 }}>No items found</div>
          </div>
        )}
      </div>

      {/* ── BRANCHES ── */}
      <div style={{ background: '#1a1a2e', padding: '48px 16px' }}>
        <div style={{ maxWidth: 1300, margin: '0 auto' }}>
          <h2 style={{ color: '#fff', fontSize: 'clamp(17px,3vw,24px)', fontWeight: 900, textAlign: 'center', marginBottom: 32 }}>Find Us Near You</h2>
          <div className="branches-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(250px,1fr))', gap: 16 }}>
            {branches.map(b => (
              <div key={b.id} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 20 }}>
                <div style={{ fontSize: 24, marginBottom: 8 }}>🏪</div>
                <h3 style={{ color: '#e63946', margin: '0 0 8px', fontWeight: 800, fontSize: 14 }}>{b.name}</h3>
                <div style={{ color: 'rgba(255,255,255,0.65)', fontSize: 12, lineHeight: 1.6, marginBottom: 8 }}>📍 {b.address}</div>
                <div style={{ color: '#3b82f6', fontSize: 13, fontWeight: 600, marginBottom: 12 }}>📞 {b.phone}</div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <a href={`tel:${b.phone}`} style={{ flex: 1, background: '#e63946', color: '#fff', borderRadius: 8, padding: '9px 0', textAlign: 'center', textDecoration: 'none', fontWeight: 700, fontSize: 12 }}>📞 Call</a>
                  <a href={`https://wa.me/92${b.phone.replace(/\D/g, '').slice(1)}`} target="_blank" style={{ flex: 1, background: '#25d366', color: '#fff', borderRadius: 8, padding: '9px 0', textAlign: 'center', textDecoration: 'none', fontWeight: 700, fontSize: 12 }}>💬 WhatsApp</a>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: 14, marginTop: 16 }}>
            {[['⏰', 'Hours', RESTAURANT.hours], ['💵', 'Payment', 'Cash / Bank / EasyPaisa'], ['🎂', 'Birthday', 'Free decor with birthday packages!']].map(([i, t, v]) => (
              <div key={t} style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 18 }}>
                <div style={{ fontSize: 22, marginBottom: 8 }}>{i}</div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 14, marginBottom: 6 }}>{t}</div>
                <div style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div style={{ background: '#0d0d1a', padding: '20px 16px', textAlign: 'center' }}>
        <div style={{ color: '#e63946', fontWeight: 900, fontSize: 15, marginBottom: 4 }}>The Crispy Corner</div>
        <div style={{ color: '#555', fontSize: 12 }}>Meet the good taste today • Islamabad, Pakistan</div>
        <div style={{ color: '#333', fontSize: 11, marginTop: 8 }}>{RESTAURANT.phone.join(' | ')}</div>
      </div>

      {/* ── FLOATING CART ── */}
      {cartCount > 0 && !showCart && (
        <button onClick={() => setShowCart(true)} style={{ position: 'fixed', bottom: 18, left: '50%', transform: 'translateX(-50%)', background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 50, padding: '12px 24px', fontWeight: 800, fontSize: 14, cursor: 'pointer', boxShadow: '0 8px 28px rgba(230,57,70,0.5)', zIndex: 500, display: 'flex', alignItems: 'center', gap: 10, animation: 'slideUp 0.3s ease', whiteSpace: 'nowrap' }}>
          🛒 {cartCount} items • {fmt(cartTotal)}
        </button>
      )}

      {/* ── MODALS ── */}
      {showCart && <CartDrawer cart={cart} onQty={updateQty} onClose={() => setShowCart(false)} onCheckout={() => { setShowCart(false); setShowCheckout(true); }} />}
      {showCheckout && <CheckoutModal cart={cart} user={user} branches={branches} onClose={() => setShowCheckout(false)} onOrderPlaced={handleOrderPlaced} />}
      {showTracker && currentOrder && <OrderTracker order={currentOrder} onClose={() => setShowTracker(false)} />}
      {showAdmin && <AdminDashboard onClose={handleAdminClose} />}
      {showSpin && <SpinWheel onClose={() => setShowSpin(false)} user={user} onSpinCode={handleSpinCode} />}
      {showLogin && <LoginModal onClose={() => setShowLogin(false)} onLogin={handleLogin} />}
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}