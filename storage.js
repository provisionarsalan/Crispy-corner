import { DEFAULT_BRANCHES, DEFAULT_CATEGORIES, buildDefaultBranchMenu } from './data.js';

// ─── CORE STORAGE ─────────────────────────────────────────────────────────────
export const S = {
  get: (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) { console.warn('Storage full', e); } },
  del: (k) => { try { localStorage.removeItem(k); } catch {} },
};

// ─── BRANCHES ─────────────────────────────────────────────────────────────────
export const getBranches = () => S.get('cc_branches') || DEFAULT_BRANCHES;
export const setBranches = (b) => S.set('cc_branches', b);

// ─── BRANCH MENU (per-branch) ─────────────────────────────────────────────────
const branchMenuKey = (bid) => `cc_menu_${bid}`;
export const getBranchMenu = (bid) => S.get(branchMenuKey(bid)) || buildDefaultBranchMenu();
export const setBranchMenu = (bid, items) => S.set(branchMenuKey(bid), items);

// ─── BRANCH CATEGORIES (per-branch) ──────────────────────────────────────────
const branchCatKey = (bid) => `cc_cats_${bid}`;
export const getBranchCats = (bid) => S.get(branchCatKey(bid)) || DEFAULT_CATEGORIES;
export const setBranchCats = (bid, cats) => S.set(branchCatKey(bid), cats);

// ─── ORDERS (per-branch) ──────────────────────────────────────────────────────
const branchOrderKey = (bid) => `cc_orders_${bid}`;
export const getBranchOrders = (bid) => S.get(branchOrderKey(bid)) || [];
export const setBranchOrders = (bid, orders) => S.set(branchOrderKey(bid), orders);
export const addOrder = (bid, order) => {
  const orders = getBranchOrders(bid);
  setBranchOrders(bid, [...orders, order]);
};
export const updateOrderStatus = (bid, orderId, status) => {
  const orders = getBranchOrders(bid);
  setBranchOrders(bid, orders.map(o => o.id === orderId ? { ...o, status } : o));
};

// Get ALL orders across ALL branches
export const getAllOrders = () => {
  const branches = getBranches();
  return branches.flatMap(b => getBranchOrders(b.id).map(o => ({ ...o, branchId: b.id, branchName: b.name })));
};

// ─── USERS ────────────────────────────────────────────────────────────────────
export const getUsers = () => S.get('cc_users') || [];
export const setUsers = (u) => S.set('cc_users', u);
export const addUser = (u) => setUsers([...getUsers(), u]);
export const updateUser = (id, patch) => setUsers(getUsers().map(u => u.id === id ? { ...u, ...patch } : u));

// ─── ADMIN SETTINGS ───────────────────────────────────────────────────────────
export const getAdminSettings = () => S.get('cc_admin') || { email: 'admin@crispycorner.com', password: 'Admin@123', name: 'Admin' };
export const setAdminSettings = (s) => S.set('cc_admin', s);

// ─── SPIN CODES ───────────────────────────────────────────────────────────────
export const getSpinCodes = () => S.get('cc_spin_codes') || {};
export const saveSpinCode = (code, prize) => {
  const codes = getSpinCodes();
  S.set('cc_spin_codes', { ...codes, [code]: { prize, usedAt: null, createdAt: new Date().toISOString() } });
};
export const markSpinCodeUsed = (code) => {
  const codes = getSpinCodes();
  if (codes[code]) {
    codes[code].usedAt = new Date().toISOString();
    S.set('cc_spin_codes', codes);
  }
};
export const validateSpinCode = (code) => {
  const codes = getSpinCodes();
  const entry = codes[code?.toUpperCase()];
  if (!entry) return { valid: false, msg: 'Invalid code' };
  if (entry.usedAt) return { valid: false, msg: 'Code already used' };
  return { valid: true, prize: entry.prize };
};

// ─── UTILS ────────────────────────────────────────────────────────────────────
export const genOrderId = () => 'CC-' + Math.random().toString(36).substr(2, 6).toUpperCase();
export const genSpinCode = () => 'SP-' + Math.random().toString(36).substr(2, 8).toUpperCase();
export const fmt = (p) => `Rs. ${Number(p || 0).toLocaleString()}`;
export const readImage = (file) => new Promise((res) => {
  const r = new FileReader();
  r.onload = e => res(e.target.result);
  r.readAsDataURL(file);
});