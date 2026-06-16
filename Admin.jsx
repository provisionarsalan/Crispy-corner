import { useState, useRef } from 'react';
import {
  getBranches, setBranches, getBranchMenu, setBranchMenu,
  getBranchCats, setBranchCats, getBranchOrders, updateOrderStatus,
  getAllOrders, getUsers, getAdminSettings, setAdminSettings,
  getSpinCodes, markSpinCodeUsed, genOrderId, fmt, readImage
} from './storage.js';
import { DEFAULT_CATEGORIES, buildDefaultBranchMenu, EMOJI_OPTIONS, ORDER_STATUSES } from './data.js';
import { IS, LS, Modal, ConfirmDialog, ImageUploader, ItemImage, StatCard, StatusBadge } from './ui.jsx';

// ─── ITEM FORM ────────────────────────────────────────────────────────────────
function ItemForm({ item, categories, onSave, onClose }) {
  const blank = { name: '', cat: categories[0] || 'Deals', desc: '', price: '', emoji: '🍕', badge: '', size: '', available: true, image: null };
  const [f, setF] = useState(item ? { ...item, price: String(item.price) } : blank);
  const [err, setErr] = useState('');

  const save = () => {
    if (!f.name.trim()) { setErr('Name required'); return; }
    if (!f.price || isNaN(+f.price) || +f.price <= 0) { setErr('Valid price required'); return; }
    onSave({ ...f, price: +f.price, id: item?.id || ('item_' + Date.now()) });
  };

  return (
    <Modal onClose={onClose} maxWidth={520}>
      <h2 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 800, color: '#1a1a2e', paddingRight: 30 }}>{item ? '✏️ Edit Item' : '➕ Add Item'}</h2>
      {err && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13 }}>{err}</div>}

      <div style={{ marginBottom: 16 }}>
        <label style={LS}>Item Photo</label>
        <div style={{ display: 'flex', gap: 14, padding: 14, background: '#f9f9f9', borderRadius: 12 }}>
          <ImageUploader current={f.image} onUpload={b64 => setF(x => ({ ...x, image: b64 }))} onRemove={() => setF(x => ({ ...x, image: null }))} size={100} />
          <div style={{ fontSize: 12, color: '#888', lineHeight: 1.7 }}>
            <b style={{ color: '#555' }}>Upload food photo</b><br />
            JPG / PNG / WebP<br />Max 2MB<br />
            <span style={{ color: '#aaa' }}>Emoji used if no photo</span>
          </div>
        </div>
      </div>

      <div style={{ marginBottom: 12 }}>
        <label style={LS}>Emoji Icon</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 10, background: '#f9f9f9', borderRadius: 10 }}>
          {EMOJI_OPTIONS.map(e => <button key={e} onClick={() => setF(x => ({ ...x, emoji: e }))} style={{ width: 34, height: 34, fontSize: 18, borderRadius: 8, border: `2px solid ${f.emoji === e ? '#e63946' : '#e5e7eb'}`, background: f.emoji === e ? '#fef2f2' : '#fff', cursor: 'pointer' }}>{e}</button>)}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div><label style={LS}>Name *</label><input value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} placeholder="e.g. Zinger Burger" style={{ ...IS, marginBottom: 0 }} /></div>
        <div><label style={LS}>Category *</label><select value={f.cat} onChange={e => setF(x => ({ ...x, cat: e.target.value }))} style={{ ...IS, marginBottom: 0 }}>{categories.map(c => <option key={c}>{c}</option>)}</select></div>
      </div>
      <div style={{ marginBottom: 12 }}><label style={LS}>Description</label><textarea value={f.desc} onChange={e => setF(x => ({ ...x, desc: e.target.value }))} placeholder="What's in it?" style={{ ...IS, height: 60, resize: 'vertical', marginBottom: 0 }} /></div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div><label style={LS}>Price (Rs.) *</label><input type="number" value={f.price} onChange={e => setF(x => ({ ...x, price: e.target.value }))} placeholder="e.g. 450" style={{ ...IS, marginBottom: 0 }} /></div>
        <div><label style={LS}>Size/Variant</label><input value={f.size || ''} onChange={e => setF(x => ({ ...x, size: e.target.value }))} placeholder='Small 7"' style={{ ...IS, marginBottom: 0 }} /></div>
      </div>
      <div style={{ marginBottom: 14 }}><label style={LS}>Badge (optional)</label><input value={f.badge || ''} onChange={e => setF(x => ({ ...x, badge: e.target.value }))} placeholder="🔥 Best Seller" style={{ ...IS, marginBottom: 0 }} /></div>
      <div style={{ marginBottom: 20 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontWeight: 700, fontSize: 13, color: '#555' }}>
          <input type="checkbox" checked={f.available !== false} onChange={e => setF(x => ({ ...x, available: e.target.checked }))} style={{ width: 18, height: 18, accentColor: '#e63946' }} />
          In Stock / Available
        </label>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={save} style={{ flex: 1, background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 0', fontWeight: 700, fontSize: 15, cursor: 'pointer' }}>{item ? 'Save Changes' : 'Add Item'}</button>
        <button onClick={onClose} style={{ flex: 1, background: '#f3f4f6', color: '#555', border: 'none', borderRadius: 12, padding: '13px 0', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
      </div>
    </Modal>
  );
}

// ─── BRANCH FORM ──────────────────────────────────────────────────────────────
function BranchForm({ branch, onSave, onClose }) {
  const blank = { name: '', address: '', phone: '', email: '', hours: '11:00 AM – 3:00 AM', status: 'open' };
  const [f, setF] = useState(branch || blank);
  const [err, setErr] = useState('');
  const save = () => {
    if (!f.name.trim() || !f.address.trim() || !f.phone.trim()) { setErr('Name, address & phone required'); return; }
    onSave({ ...f, id: branch?.id || ('b' + Date.now()) });
  };
  return (
    <Modal onClose={onClose} maxWidth={460}>
      <h2 style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 800, color: '#1a1a2e', paddingRight: 30 }}>{branch ? '✏️ Edit Branch' : '➕ Add Branch'}</h2>
      {err && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 14, fontSize: 13 }}>{err}</div>}
      <label style={LS}>Branch Name *</label><input value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} placeholder="e.g. Branch 4 – F-10" style={IS} />
      <label style={LS}>Full Address *</label><textarea value={f.address} onChange={e => setF(x => ({ ...x, address: e.target.value }))} placeholder="Shop #, Plaza, Area, City" style={{ ...IS, height: 68, resize: 'vertical' }} />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        <div><label style={LS}>Phone *</label><input value={f.phone} onChange={e => setF(x => ({ ...x, phone: e.target.value }))} placeholder="0330-XXXXXXX" style={{ ...IS, marginBottom: 0 }} /></div>
        <div><label style={LS}>Email</label><input value={f.email || ''} onChange={e => setF(x => ({ ...x, email: e.target.value }))} placeholder="branch@email.com" style={{ ...IS, marginBottom: 0 }} /></div>
      </div>
      <div style={{ marginTop: 12 }}><label style={LS}>Opening Hours</label><input value={f.hours} onChange={e => setF(x => ({ ...x, hours: e.target.value }))} placeholder="11:00 AM – 3:00 AM" style={IS} /></div>
      <div style={{ marginBottom: 20 }}>
        <label style={LS}>Status</label>
        <div style={{ display: 'flex', gap: 8 }}>
          {[['open', '🟢 Open'], ['closed', '🔴 Closed'], ['soon', '🟡 Coming Soon']].map(([v, l]) => (
            <button key={v} onClick={() => setF(x => ({ ...x, status: v }))} style={{ flex: 1, padding: '9px 4px', borderRadius: 10, border: `2px solid ${f.status === v ? '#e63946' : '#e5e7eb'}`, background: f.status === v ? '#fef2f2' : '#fff', fontWeight: 700, fontSize: 11, cursor: 'pointer', color: f.status === v ? '#e63946' : '#666' }}>{l}</button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10 }}>
        <button onClick={save} style={{ flex: 1, background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 12, padding: '13px 0', fontWeight: 700, cursor: 'pointer' }}>{branch ? 'Save Changes' : 'Add Branch'}</button>
        <button onClick={onClose} style={{ flex: 1, background: '#f3f4f6', color: '#555', border: 'none', borderRadius: 12, padding: '13px 0', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
      </div>
    </Modal>
  );
}

// ─── BRANCH PANEL (per-branch full management) ────────────────────────────────
function BranchPanel({ branch, onBack, onToast }) {
  const [tab, setTab] = useState('orders');
  const [menu, setMenu] = useState(() => getBranchMenu(branch.id));
  const [cats, setCats] = useState(() => getBranchCats(branch.id));
  const [orders, setOrders] = useState(() => getBranchOrders(branch.id));
  const [editItem, setEditItem] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [filterCat, setFilterCat] = useState('All');
  const [menuSearch, setMenuSearch] = useState('');
  const [newCat, setNewCat] = useState('');
  const [showCatForm, setShowCatForm] = useState(false);

  const saveMenu = (items) => { setMenu(items); setBranchMenu(branch.id, items); };
  const saveCats = (c) => { setCats(c); setBranchCats(branch.id, c); };
  const refreshOrders = () => setOrders(getBranchOrders(branch.id));

  const handleSaveItem = (item) => {
    const updated = menu.find(m => m.id === item.id) ? menu.map(m => m.id === item.id ? item : m) : [...menu, item];
    saveMenu(updated); setEditItem(null);
    onToast(menu.find(m => m.id === item.id) ? `✅ "${item.name}" updated` : `✅ "${item.name}" added`);
  };
  const handleDelItem = (id) => { saveMenu(menu.filter(m => m.id !== id)); setConfirmDel(null); onToast('🗑️ Item deleted', 'error'); };
  const toggleAvail = (id) => saveMenu(menu.map(m => m.id === id ? { ...m, available: m.available === false } : m));

  const handleAddCat = () => {
    const n = newCat.trim();
    if (!n || cats.includes(n)) { onToast('Enter a unique category name', 'error'); return; }
    saveCats([...cats, n]); setNewCat(''); setShowCatForm(false); onToast(`✅ "${n}" added`);
  };
  const handleDelCat = (cat) => {
    if (menu.some(m => m.cat === cat)) { onToast(`Move items from "${cat}" first`, 'error'); return; }
    saveCats(cats.filter(c => c !== cat)); onToast('🗑️ Category removed', 'error');
  };

  const changeStatus = (orderId, status) => {
    updateOrderStatus(branch.id, orderId, status);
    refreshOrders();
    onToast(`Order status → ${status}`);
  };

  const filteredMenu = menu.filter(m => (filterCat === 'All' || m.cat === filterCat) && (!menuSearch || m.name.toLowerCase().includes(menuSearch.toLowerCase())));

  const statusColors = { open: '#22c55e', closed: '#ef4444', soon: '#f59e0b' };
  const brOrders = orders;
  const todayOrders = brOrders.filter(o => new Date(o.placedAt).toDateString() === new Date().toDateString());
  const todayRev = todayOrders.reduce((s, o) => s + o.total, 0);
  const totalRev = brOrders.reduce((s, o) => s + o.total, 0);

  const tabs = [
    { key: 'orders', label: '📦 Orders' },
    { key: 'menu', label: '🍕 Menu' },
    { key: 'stats', label: '📊 Stats' },
  ];

  return (
    <div style={{ flex: 1, overflowY: 'auto' }}>
      {editItem && <ItemForm item={editItem === 'new' ? null : editItem} categories={cats} onSave={handleSaveItem} onClose={() => setEditItem(null)} />}
      {confirmDel && <ConfirmDialog title="Delete Item?" msg={`"${confirmDel.label}" will be removed from this branch only.`} onConfirm={() => handleDelItem(confirmDel.id)} onCancel={() => setConfirmDel(null)} />}

      {/* Branch header */}
      <div style={{ background: '#fff', borderBottom: '2px solid #f0f0f0', padding: '14px 20px', display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
        <button onClick={onBack} style={{ background: '#f3f4f6', border: 'none', borderRadius: 10, padding: '8px 14px', cursor: 'pointer', fontWeight: 700, color: '#555', fontSize: 13 }}>← Back</button>
        <div>
          <div style={{ fontWeight: 900, fontSize: 16, color: '#1a1a2e' }}>🏪 {branch.name}</div>
          <div style={{ fontSize: 12, color: '#888' }}>{branch.address}</div>
        </div>
        <span style={{ marginLeft: 'auto', background: statusColors[branch.status] + '20', color: statusColors[branch.status] || '#888', border: `1px solid ${statusColors[branch.status] || '#888'}`, borderRadius: 20, padding: '4px 12px', fontSize: 12, fontWeight: 700 }}>
          {branch.status === 'open' ? '🟢 Open' : branch.status === 'closed' ? '🔴 Closed' : '🟡 Soon'}
        </span>
      </div>

      {/* Sub-tabs */}
      <div style={{ background: '#fff', borderBottom: '1px solid #f0f0f0', display: 'flex' }}>
        {tabs.map(t => <button key={t.key} onClick={() => setTab(t.key)} style={{ padding: '12px 20px', border: 'none', background: 'none', cursor: 'pointer', fontWeight: tab === t.key ? 700 : 500, fontSize: 13, color: tab === t.key ? '#e63946' : '#666', borderBottom: `3px solid ${tab === t.key ? '#e63946' : 'transparent'}`, whiteSpace: 'nowrap' }}>{t.label}</button>)}
      </div>

      <div style={{ padding: 20 }}>

        {/* ── ORDERS TAB ── */}
        {tab === 'orders' && (
          <div>
            <h3 style={{ margin: '0 0 16px', color: '#1a1a2e' }}>Orders for {branch.name} <span style={{ color: '#888', fontWeight: 400, fontSize: 14 }}>({brOrders.length} total)</span></h3>
            {brOrders.length === 0
              ? <div style={{ textAlign: 'center', padding: '60px 0', color: '#aaa' }}><div style={{ fontSize: 48 }}>📦</div><div style={{ marginTop: 12 }}>No orders yet for this branch</div></div>
              : [...brOrders].reverse().map(o => (
                <div key={o.id} style={{ background: '#fff', borderRadius: 14, padding: 16, marginBottom: 12, border: '1px solid #f0f0f0', boxShadow: '0 1px 6px rgba(0,0,0,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
                    <div>
                      <span style={{ fontWeight: 900, color: '#e63946', fontSize: 15 }}>{o.id}</span>
                      <span style={{ marginLeft: 10 }}><StatusBadge status={o.status} /></span>
                    </div>
                    <div style={{ fontWeight: 800, fontSize: 16, color: '#1a1a2e' }}>{fmt(o.total)}</div>
                  </div>
                  <div style={{ fontSize: 13, color: '#555', lineHeight: 1.7, marginBottom: 10 }}>
                    <div>👤 {o.name} &nbsp;|&nbsp; 📞 {o.phone}</div>
                    <div>📍 {o.address}</div>
                    <div>💳 {o.payment?.toUpperCase()} {o.spinCode ? <span style={{ background: '#fef9c3', color: '#854d0e', borderRadius: 8, padding: '1px 8px', marginLeft: 6, fontSize: 11, fontWeight: 700 }}>🎡 Code: {o.spinCode} — {o.spinPrize}</span> : null}</div>
                    {o.notes && <div style={{ color: '#888' }}>📝 {o.notes}</div>}
                  </div>
                  <div style={{ fontSize: 12, color: '#aaa', marginBottom: 10 }}>{o.items?.map(i => `${i.emoji}${i.name}×${i.qty}`).join(', ')}</div>

                  {/* Status management */}
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#888', marginBottom: 8, letterSpacing: 0.5 }}>UPDATE STATUS:</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {ORDER_STATUSES.map(s => (
                        <button key={s.key} onClick={() => changeStatus(o.id, s.key)} style={{
                          padding: '6px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                          border: `2px solid ${o.status === s.key ? s.color : '#e5e7eb'}`,
                          background: o.status === s.key ? s.color + '20' : '#fff',
                          color: o.status === s.key ? s.color : '#888',
                        }}>{s.icon} {s.label}</button>
                      ))}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#ccc', marginTop: 8 }}>{new Date(o.placedAt).toLocaleString()}</div>
                </div>
              ))
            }
          </div>
        )}

        {/* ── MENU TAB ── */}
        {tab === 'menu' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
              <h3 style={{ margin: 0, color: '#1a1a2e' }}>Menu — {branch.name} <span style={{ color: '#888', fontWeight: 400, fontSize: 13 }}>({menu.length} items)</span></h3>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setShowCatForm(v => !v)} style={{ background: '#f0f9ff', color: '#3b82f6', border: '2px solid #3b82f6', borderRadius: 10, padding: '7px 12px', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>+ Category</button>
                <button onClick={() => setEditItem('new')} style={{ background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 10, padding: '7px 14px', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>+ Add Item</button>
              </div>
            </div>

            {showCatForm && (
              <div style={{ background: '#f0f9ff', borderRadius: 12, padding: 12, marginBottom: 14, display: 'flex', gap: 10, alignItems: 'center', border: '2px solid #bfdbfe' }}>
                <input value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="New category name..." style={{ ...IS, marginBottom: 0, flex: 1 }} onKeyDown={e => e.key === 'Enter' && handleAddCat()} />
                <button onClick={handleAddCat} style={{ background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', fontWeight: 700, cursor: 'pointer' }}>Add</button>
                <button onClick={() => setShowCatForm(false)} style={{ background: '#e5e7eb', color: '#555', border: 'none', borderRadius: 10, padding: '10px 12px', fontWeight: 700, cursor: 'pointer' }}>✕</button>
              </div>
            )}

            {/* Categories strip */}
            <div style={{ display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 14, paddingBottom: 4 }}>
              {cats.map(cat => {
                const count = menu.filter(m => m.cat === cat).length;
                const isDef = DEFAULT_CATEGORIES.includes(cat);
                return (
                  <div key={cat} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#f9f9f9', border: '1px solid #e5e7eb', borderRadius: 20, padding: '5px 10px', whiteSpace: 'nowrap', flexShrink: 0 }}>
                    <span style={{ fontSize: 12, fontWeight: 600, color: '#555' }}>{cat}</span>
                    <span style={{ background: '#e63946', color: '#fff', borderRadius: 10, padding: '1px 7px', fontSize: 10, fontWeight: 700 }}>{count}</span>
                    {!isDef && <button onClick={() => handleDelCat(cat)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ccc', fontSize: 13, padding: 0 }}>✕</button>}
                  </div>
                );
              })}
            </div>

            {/* Filters */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ position: 'relative', flex: 1, minWidth: 180 }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
                <input value={menuSearch} onChange={e => setMenuSearch(e.target.value)} placeholder="Search items..." style={{ ...IS, paddingLeft: 36, marginBottom: 0 }} />
              </div>
              <select value={filterCat} onChange={e => setFilterCat(e.target.value)} style={{ ...IS, marginBottom: 0, minWidth: 150 }}>
                <option value="All">All Categories</option>
                {cats.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>

            {/* Items list */}
            <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
              {filteredMenu.length === 0
                ? <div style={{ textAlign: 'center', padding: '50px 0', color: '#aaa' }}><div style={{ fontSize: 40 }}>🍽️</div><div style={{ marginTop: 10 }}>No items</div></div>
                : <>
                  <div style={{ display: 'grid', gridTemplateColumns: '54px 1fr 100px 80px 120px 110px', gap: 8, padding: '10px 14px', background: '#f9f9f9', borderBottom: '2px solid #f0f0f0', fontSize: 10, fontWeight: 800, color: '#aaa', letterSpacing: 0.5 }}>
                    <div>PHOTO</div><div>ITEM</div><div>CATEGORY</div><div>PRICE</div><div>STATUS</div><div>ACTIONS</div>
                  </div>
                  {filteredMenu.map((item, idx) => (
                    <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '54px 1fr 100px 80px 120px 110px', gap: 8, padding: '10px 14px', alignItems: 'center', borderBottom: idx < filteredMenu.length - 1 ? '1px solid #f5f5f5' : 'none', background: item.available === false ? '#fffbf0' : '#fff' }}>
                      <div style={{ width: 44, height: 44, borderRadius: 8, overflow: 'hidden' }}>
                        {item.image ? <img src={item.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <div style={{ width: '100%', height: '100%', background: '#1a1a2e', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>{item.emoji}</div>}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: 13, color: '#1a1a2e' }}>{item.name}</div>
                        <div style={{ fontSize: 11, color: '#aaa' }}>{item.desc?.slice(0, 40)}{item.desc?.length > 40 ? '…' : ''}</div>
                        {item.badge && <div style={{ fontSize: 10, color: '#e63946' }}>{item.badge}</div>}
                      </div>
                      <div style={{ fontSize: 11, background: '#f0f9ff', color: '#3b82f6', padding: '3px 8px', borderRadius: 20, fontWeight: 600, textAlign: 'center' }}>{item.cat}</div>
                      <div style={{ fontWeight: 800, color: '#e63946', fontSize: 13 }}>{fmt(item.price)}</div>
                      <button onClick={() => toggleAvail(item.id)} style={{ background: item.available === false ? '#fef2f2' : '#f0fdf4', color: item.available === false ? '#ef4444' : '#22c55e', border: `1px solid ${item.available === false ? '#fca5a5' : '#86efac'}`, borderRadius: 20, padding: '4px 8px', fontSize: 10, fontWeight: 700, cursor: 'pointer' }}>
                        {item.available === false ? '⛔ Out of Stock' : '✅ In Stock'}
                      </button>
                      <div style={{ display: 'flex', gap: 5 }}>
                        <button onClick={() => setEditItem(item)} style={{ background: '#f0f9ff', color: '#3b82f6', border: '1px solid #bfdbfe', borderRadius: 8, padding: '5px 9px', fontWeight: 700, cursor: 'pointer', fontSize: 11 }}>✏️</button>
                        <button onClick={() => setConfirmDel({ id: item.id, label: item.name })} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: 8, padding: '5px 9px', fontWeight: 700, cursor: 'pointer', fontSize: 11 }}>🗑️</button>
                      </div>
                    </div>
                  ))}
                </>
              }
            </div>
          </div>
        )}

        {/* ── STATS TAB ── */}
        {tab === 'stats' && (
          <div>
            <h3 style={{ margin: '0 0 16px', color: '#1a1a2e' }}>Stats — {branch.name}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14, marginBottom: 20 }}>
              <StatCard label="Today's Revenue" value={fmt(todayRev)} icon="💰" color="#22c55e" />
              <StatCard label="Total Revenue" value={fmt(totalRev)} icon="📈" color="#3b82f6" />
              <StatCard label="Today's Orders" value={todayOrders.length} icon="📦" color="#f59e0b" />
              <StatCard label="Total Orders" value={brOrders.length} icon="🗂️" color="#8b5cf6" />
              <StatCard label="Menu Items" value={menu.length} icon="🍕" color="#e63946" />
              <StatCard label="In Stock" value={menu.filter(m => m.available !== false).length} icon="✅" color="#10b981" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ADMIN SETTINGS PANEL ─────────────────────────────────────────────────────
function SettingsPanel({ onToast }) {
  const s = getAdminSettings();
  const [f, setF] = useState({ name: s.name, email: s.email, password: '', newPassword: '', confirmPassword: '' });
  const [err, setErr] = useState('');

  const save = () => {
    if (f.password !== s.password) { setErr('Current password incorrect'); return; }
    if (!f.name.trim() || !f.email.trim()) { setErr('Name and email required'); return; }
    if (f.newPassword) {
      if (f.newPassword.length < 6) { setErr('New password min 6 characters'); return; }
      if (f.newPassword !== f.confirmPassword) { setErr("New passwords don't match"); return; }
    }
    setAdminSettings({ name: f.name, email: f.email, password: f.newPassword || s.password });
    setErr(''); setF(x => ({ ...x, password: '', newPassword: '', confirmPassword: '' }));
    onToast('✅ Settings saved!');
  };

  return (
    <div style={{ maxWidth: 480, margin: '0 auto' }}>
      <h2 style={{ margin: '0 0 24px', color: '#1a1a2e' }}>⚙️ Admin Settings</h2>
      {err && <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: 8, marginBottom: 16, fontSize: 13 }}>{err}</div>}
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 16px', color: '#1a1a2e', fontSize: 15 }}>Profile</h3>
        <label style={LS}>Display Name</label><input value={f.name} onChange={e => setF(x => ({ ...x, name: e.target.value }))} style={IS} />
        <label style={LS}>Admin Email</label><input value={f.email} onChange={e => setF(x => ({ ...x, email: e.target.value }))} style={IS} />
      </div>
      <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', marginBottom: 20 }}>
        <h3 style={{ margin: '0 0 16px', color: '#1a1a2e', fontSize: 15 }}>Change Password</h3>
        <label style={LS}>Current Password *</label><input type="password" value={f.password} onChange={e => setF(x => ({ ...x, password: e.target.value }))} placeholder="Enter current password" style={IS} />
        <label style={LS}>New Password</label><input type="password" value={f.newPassword} onChange={e => setF(x => ({ ...x, newPassword: e.target.value }))} placeholder="Leave blank to keep current" style={IS} />
        <label style={LS}>Confirm New Password</label><input type="password" value={f.confirmPassword} onChange={e => setF(x => ({ ...x, confirmPassword: e.target.value }))} placeholder="Repeat new password" style={{ ...IS, marginBottom: 0 }} />
      </div>
      <button onClick={save} style={{ width: '100%', background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 14, padding: '14px 0', fontWeight: 800, fontSize: 15, cursor: 'pointer' }}>Save Settings</button>
    </div>
  );
}

// ─── SPIN CODES PANEL ─────────────────────────────────────────────────────────
function SpinCodesPanel({ onToast }) {
  const codes = getSpinCodes();
  const entries = Object.entries(codes).sort((a, b) => new Date(b[1].createdAt) - new Date(a[1].createdAt));
  const [search, setSearch] = useState('');
  const filtered = search ? entries.filter(([c]) => c.includes(search.toUpperCase())) : entries;

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', color: '#1a1a2e' }}>🎡 Spin & Win Codes</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 14, marginBottom: 20 }}>
        <StatCard label="Total Codes" value={entries.length} icon="🎟️" color="#8b5cf6" />
        <StatCard label="Used" value={entries.filter(([, v]) => v.usedAt).length} icon="✅" color="#22c55e" />
        <StatCard label="Unused" value={entries.filter(([, v]) => !v.usedAt).length} icon="⏳" color="#f59e0b" />
      </div>
      <div style={{ position: 'relative', marginBottom: 16 }}>
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}>🔍</span>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by code..." style={{ ...IS, paddingLeft: 38, marginBottom: 0 }} />
      </div>
      <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        {filtered.length === 0
          ? <div style={{ textAlign: 'center', padding: '50px 0', color: '#aaa' }}><div style={{ fontSize: 40 }}>🎟️</div><div style={{ marginTop: 10 }}>No codes yet</div></div>
          : filtered.map(([code, data]) => (
            <div key={code} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: '1px solid #f5f5f5', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <div style={{ fontFamily: 'monospace', fontWeight: 800, fontSize: 15, color: '#1a1a2e', letterSpacing: 1 }}>{code}</div>
                <div style={{ fontSize: 12, color: '#e63946', fontWeight: 700 }}>🎁 {data.prize?.label || 'Prize'}</div>
                <div style={{ fontSize: 11, color: '#aaa' }}>{new Date(data.createdAt).toLocaleString()}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {data.usedAt
                  ? <span style={{ background: '#f0fdf4', color: '#22c55e', border: '1px solid #86efac', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700 }}>✅ Used</span>
                  : <span style={{ background: '#fffbeb', color: '#f59e0b', border: '1px solid #fde68a', borderRadius: 20, padding: '4px 12px', fontSize: 11, fontWeight: 700 }}>⏳ Unused</span>
                }
                {!data.usedAt && (
                  <button onClick={() => { markSpinCodeUsed(code); onToast(`Code ${code} marked as used`); }} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: 8, padding: '5px 10px', fontWeight: 700, cursor: 'pointer', fontSize: 11 }}>Mark Used</button>
                )}
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ─── OVERALL DASHBOARD ────────────────────────────────────────────────────────
function OverallDashboard({ branches, onSelectBranch }) {
  const allOrders = getAllOrders();
  const users = getUsers();
  const today = allOrders.filter(o => new Date(o.placedAt).toDateString() === new Date().toDateString());
  const todayRev = today.reduce((s, o) => s + o.total, 0);
  const totalRev = allOrders.reduce((s, o) => s + o.total, 0);

  return (
    <div style={{ padding: 20 }}>
      <h2 style={{ margin: '0 0 20px', color: '#1a1a2e' }}>📊 Overall Dashboard</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', gap: 14, marginBottom: 24 }}>
        <StatCard label="Today's Revenue" value={fmt(todayRev)} icon="💰" color="#22c55e" />
        <StatCard label="Total Revenue" value={fmt(totalRev)} icon="📈" color="#3b82f6" />
        <StatCard label="Today's Orders" value={today.length} icon="📦" color="#f59e0b" />
        <StatCard label="Total Orders" value={allOrders.length} icon="🗂️" color="#8b5cf6" />
        <StatCard label="Branches" value={branches.length} icon="🏪" color="#e63946" />
        <StatCard label="Users" value={users.length} icon="👥" color="#ec4899" />
      </div>

      {/* Per-branch summary */}
      <h3 style={{ margin: '0 0 14px', color: '#1a1a2e' }}>Branch Summary</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 16, marginBottom: 24 }}>
        {branches.map(b => {
          const bOrders = getBranchOrders(b.id);
          const bToday = bOrders.filter(o => new Date(o.placedAt).toDateString() === new Date().toDateString());
          const bRev = bOrders.reduce((s, o) => s + o.total, 0);
          const scColors = { open: '#22c55e', closed: '#ef4444', soon: '#f59e0b' };
          return (
            <div key={b.id} onClick={() => onSelectBranch(b)} style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 14px rgba(0,0,0,0.07)', cursor: 'pointer', transition: 'transform 0.15s, box-shadow 0.15s' }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(230,57,70,0.12)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = '0 2px 14px rgba(0,0,0,0.07)'; }}
            >
              <div style={{ height: 5, background: scColors[b.status] || '#e63946' }} />
              <div style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div><div style={{ fontSize: 22, marginBottom: 6 }}>🏪</div><div style={{ fontWeight: 800, fontSize: 15, color: '#1a1a2e' }}>{b.name}</div></div>
                  <span style={{ background: scColors[b.status] + '20', color: scColors[b.status], border: `1px solid ${scColors[b.status]}`, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>
                    {b.status === 'open' ? '🟢' : b.status === 'closed' ? '🔴' : '🟡'} {b.status}
                  </span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
                  {[['Total Orders', bOrders.length, '#8b5cf6'], ["Today's", bToday.length, '#f59e0b'], ['Revenue', fmt(bRev), '#22c55e']].map(([l, v, c]) => (
                    <div key={l} style={{ background: '#f9f9f9', borderRadius: 10, padding: '8px 10px', textAlign: 'center' }}>
                      <div style={{ fontSize: 13, fontWeight: 900, color: c }}>{v}</div>
                      <div style={{ fontSize: 10, color: '#aaa', fontWeight: 600 }}>{l}</div>
                    </div>
                  ))}
                </div>
                <button style={{ width: '100%', background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 0', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Open Branch →</button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent orders across all branches */}
      <h3 style={{ margin: '0 0 14px', color: '#1a1a2e' }}>All Recent Orders</h3>
      <div style={{ background: '#fff', borderRadius: 14, overflow: 'hidden', boxShadow: '0 2px 10px rgba(0,0,0,0.05)' }}>
        {allOrders.length === 0
          ? <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>No orders yet</div>
          : [...allOrders].sort((a, b) => new Date(b.placedAt) - new Date(a.placedAt)).slice(0, 15).map((o, idx, arr) => (
            <div key={o.id + o.branchId} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 16px', borderBottom: idx < arr.length - 1 ? '1px solid #f5f5f5' : 'none', flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ fontWeight: 800, color: '#e63946', fontSize: 14 }}>{o.id}</span>
                <span style={{ marginLeft: 8 }}><StatusBadge status={o.status} /></span>
                <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{o.name} • {o.branchName}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 700, color: '#1a1a2e' }}>{fmt(o.total)}</div>
                <div style={{ fontSize: 11, color: '#aaa' }}>{new Date(o.placedAt).toLocaleString()}</div>
              </div>
            </div>
          ))
        }
      </div>
    </div>
  );
}

// ─── MAIN ADMIN DASHBOARD ─────────────────────────────────────────────────────
export default function AdminDashboard({ onClose }) {
  const [auth, setAuth] = useState(() => {
    const s = getAdminSettings();
    const saved = typeof localStorage !== 'undefined' ? localStorage.getItem('cc_admin_auth') : null;
    return saved === 'true';
  });
  const [creds, setCreds] = useState({ email: '', password: '' });
  const [tab, setTab] = useState('dashboard');        // dashboard | branches | spincodes | settings
  const [branches, setBranchesState] = useState(getBranches);
  const [selectedBranch, setSelectedBranch] = useState(null);
  const [editBranch, setEditBranch] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3500); };

  const doLogin = () => {
    const s = getAdminSettings();
    if (creds.email === s.email && creds.password === s.password) {
      localStorage.setItem('cc_admin_auth', 'true');
      setAuth(true);
    } else {
      showToast('Wrong credentials!', 'error');
    }
  };

  const saveBranches = (list) => { setBranches(list); setBranchesState(list); };

  const handleSaveBranch = (b) => {
    const exists = branches.find(x => x.id === b.id);
    const updated = exists ? branches.map(x => x.id === b.id ? b : x) : [...branches, b];
    saveBranches(updated); setEditBranch(null);
    showToast(exists ? '✅ Branch updated!' : '✅ Branch added!');
  };
  const handleDelBranch = (id) => { saveBranches(branches.filter(b => b.id !== id)); setConfirmDel(null); showToast('🗑️ Branch deleted', 'error'); };

  if (!auth) {
    return (
      <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.92)', zIndex: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
        <div style={{ background: '#1a1a2e', borderRadius: 20, padding: 36, maxWidth: 380, width: '100%', color: '#fff', textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🔐</div>
          <h2 style={{ margin: '0 0 4px', fontSize: 22 }}>Admin Login</h2>
          <p style={{ color: '#888', fontSize: 13, margin: '0 0 24px' }}>The Crispy Corner</p>
          <input placeholder="Email" value={creds.email} onChange={e => setCreds(c => ({ ...c, email: e.target.value }))} style={{ ...IS, background: '#2d2d4e', border: '2px solid #444', color: '#fff', marginBottom: 12 }} />
          <input placeholder="Password" type="password" value={creds.password} onChange={e => setCreds(c => ({ ...c, password: e.target.value }))} onKeyDown={e => e.key === 'Enter' && doLogin()} style={{ ...IS, background: '#2d2d4e', border: '2px solid #444', color: '#fff', marginBottom: 20 }} />
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={doLogin} style={{ flex: 1, background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 0', fontWeight: 700, cursor: 'pointer', fontSize: 15 }}>Login</button>
            <button onClick={onClose} style={{ flex: 1, background: '#333', color: '#fff', border: 'none', borderRadius: 12, padding: '14px 0', fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
          </div>
          <p style={{ color: '#555', fontSize: 11, marginTop: 16 }}>admin@crispycorner.com / Admin@123</p>
        </div>
      </div>
    );
  }

  const adminName = getAdminSettings().name;
  const mainTabs = [
    { key: 'dashboard', label: '📊 Dashboard' },
    { key: 'branches', label: '🏪 Branches' },
    { key: 'spincodes', label: '🎡 Spin Codes' },
    { key: 'settings', label: '⚙️ Settings' },
  ];

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#f0f2f5', zIndex: 9999, display: 'flex', flexDirection: 'column', fontFamily: "'Segoe UI',system-ui,sans-serif" }}>
      {toast && <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 99999, background: toast.type === 'error' ? '#ef4444' : '#22c55e', color: '#fff', padding: '12px 20px', borderRadius: 12, fontWeight: 600, fontSize: 14, maxWidth: 300, boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>{toast.msg}</div>}
      {confirmDel && <ConfirmDialog title="Delete Branch?" msg={`"${confirmDel.label}" and all its data will be removed.`} onConfirm={() => handleDelBranch(confirmDel.id)} onCancel={() => setConfirmDel(null)} />}
      {editBranch && <BranchForm branch={editBranch === 'new' ? null : editBranch} onSave={handleSaveBranch} onClose={() => setEditBranch(null)} />}

      {/* Sidebar + Content layout */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* Sidebar */}
        <div style={{ width: 220, background: '#1a1a2e', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' }}>
          {/* Logo */}
          <div style={{ padding: '20px 16px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: 28, marginBottom: 6 }}>🍕</div>
            <div style={{ color: '#fff', fontWeight: 900, fontSize: 14 }}>Admin Panel</div>
            <div style={{ color: '#e63946', fontSize: 11 }}>The Crispy Corner</div>
            <div style={{ color: '#555', fontSize: 11, marginTop: 6 }}>👤 {adminName}</div>
          </div>

          {/* Main nav */}
          <div style={{ padding: '12px 8px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: 10, color: '#555', fontWeight: 700, letterSpacing: 1, padding: '4px 10px', marginBottom: 4 }}>MAIN</div>
            {mainTabs.map(t => (
              <button key={t.key} onClick={() => { setTab(t.key); setSelectedBranch(null); }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '10px 12px', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: tab === t.key && !selectedBranch ? 700 : 500, fontSize: 13, color: tab === t.key && !selectedBranch ? '#fff' : '#aaa', background: tab === t.key && !selectedBranch ? 'rgba(230,57,70,0.2)' : 'none', marginBottom: 2, textAlign: 'left' }}>{t.label}</button>
            ))}
          </div>

          {/* Branches quick access */}
          <div style={{ padding: '12px 8px', flex: 1 }}>
            <div style={{ fontSize: 10, color: '#555', fontWeight: 700, letterSpacing: 1, padding: '4px 10px', marginBottom: 4 }}>BRANCHES</div>
            {branches.map(b => {
              const scC = { open: '#22c55e', closed: '#ef4444', soon: '#f59e0b' };
              const isActive = selectedBranch?.id === b.id;
              return (
                <button key={b.id} onClick={() => { setSelectedBranch(b); setTab(null); }} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 12px', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: isActive ? 700 : 400, fontSize: 12, color: isActive ? '#fff' : '#888', background: isActive ? 'rgba(230,57,70,0.2)' : 'none', marginBottom: 2, textAlign: 'left' }}>
                  <span style={{ width: 8, height: 8, borderRadius: '50%', background: scC[b.status] || '#aaa', flexShrink: 0 }} />
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{b.name}</span>
                </button>
              );
            })}
            <button onClick={() => setEditBranch('new')} style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%', padding: '10px 12px', border: '1px dashed #333', borderRadius: 10, cursor: 'pointer', fontSize: 12, color: '#555', background: 'none', marginTop: 4 }}>
              ➕ Add Branch
            </button>
          </div>

          {/* Logout */}
          <div style={{ padding: '12px 8px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
            <button onClick={() => { localStorage.removeItem('cc_admin_auth'); setAuth(false); }} style={{ width: '100%', padding: '10px 12px', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 13, color: '#aaa', background: 'none', textAlign: 'left' }}>🚪 Logout</button>
            <button onClick={onClose} style={{ width: '100%', padding: '10px 12px', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 13, color: '#e63946', background: 'none', textAlign: 'left', fontWeight: 700 }}>✕ Close Panel</button>
          </div>
        </div>

        {/* Main content */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          {selectedBranch
            ? <BranchPanel key={selectedBranch.id} branch={selectedBranch} onBack={() => setSelectedBranch(null)} onToast={showToast} />
            : tab === 'dashboard' ? <OverallDashboard branches={branches} onSelectBranch={b => { setSelectedBranch(b); setTab(null); }} />
            : tab === 'branches'
              ? (
                <div style={{ padding: 20 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                    <h2 style={{ margin: 0, color: '#1a1a2e' }}>🏪 Branch Management</h2>
                    <button onClick={() => setEditBranch('new')} style={{ background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 20px', fontWeight: 700, cursor: 'pointer' }}>+ Add Branch</button>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 18 }}>
                    {branches.map(b => {
                      const scC = { open: '#22c55e', closed: '#ef4444', soon: '#f59e0b' };
                      return (
                        <div key={b.id} style={{ background: '#fff', borderRadius: 18, overflow: 'hidden', boxShadow: '0 2px 14px rgba(0,0,0,0.07)' }}>
                          <div style={{ height: 5, background: scC[b.status] || '#e63946' }} />
                          <div style={{ padding: '18px 20px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                              <div><div style={{ fontSize: 20, marginBottom: 4 }}>🏪</div><div style={{ fontWeight: 800, fontSize: 15, color: '#1a1a2e' }}>{b.name}</div></div>
                              <span style={{ background: scC[b.status] + '20', color: scC[b.status], border: `1px solid ${scC[b.status]}`, borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 700, alignSelf: 'flex-start' }}>{b.status === 'open' ? '🟢' : b.status === 'closed' ? '🔴' : '🟡'} {b.status}</span>
                            </div>
                            <div style={{ fontSize: 13, color: '#666', marginBottom: 6 }}>📍 {b.address}</div>
                            <div style={{ fontSize: 13, color: '#3b82f6', fontWeight: 600, marginBottom: 4 }}>📞 {b.phone}</div>
                            {b.hours && <div style={{ fontSize: 12, color: '#22c55e', fontWeight: 700, marginBottom: 14 }}>⏰ {b.hours}</div>}
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button onClick={() => { setSelectedBranch(b); setTab(null); }} style={{ flex: 1, background: 'linear-gradient(135deg,#e63946,#c1121f)', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 0', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>Open →</button>
                              <button onClick={() => setEditBranch(b)} style={{ background: '#f0f9ff', color: '#3b82f6', border: '1px solid #bfdbfe', borderRadius: 10, padding: '9px 12px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>✏️</button>
                              <button onClick={() => setConfirmDel({ id: b.id, label: b.name })} style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5', borderRadius: 10, padding: '9px 12px', fontWeight: 700, cursor: 'pointer', fontSize: 13 }}>🗑️</button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    <div onClick={() => setEditBranch('new')} style={{ background: '#f9f9f9', borderRadius: 18, border: '2px dashed #d1d5db', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px', cursor: 'pointer', color: '#aaa', minHeight: 180 }}>
                      <div style={{ fontSize: 36, marginBottom: 8 }}>➕</div>
                      <div style={{ fontWeight: 700 }}>Add New Branch</div>
                    </div>
                  </div>
                </div>
              )
            : tab === 'spincodes' ? <div style={{ padding: 20 }}><SpinCodesPanel onToast={showToast} /></div>
            : tab === 'settings' ? <div style={{ padding: 20 }}><SettingsPanel onToast={showToast} /></div>
            : null
          }
        </div>
      </div>
    </div>
  );
}