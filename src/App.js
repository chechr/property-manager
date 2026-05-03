import React, { useState, useEffect } from 'react';
import {
  Home, DollarSign, Wrench, Users, Plus, X, Check, AlertCircle,
  Clock, ChevronDown, ChevronRight, Building2, TrendingUp, FileText,
  Calendar, Edit2, Trash2, CheckCircle2, Circle, AlertTriangle, Menu
} from 'lucide-react';

// ─── SEED DATA ────────────────────────────────────────────────────────────────
const PROPERTIES = [
  { id: 'arlington', name: 'Arlington', address: '214 Arlington Ave' },
  { id: 'wilbrod', name: 'Wilbrod', address: '285 Wilbrod Street' },
];

const APARTMENTS = [
  { id: 'A1', propertyId: 'arlington', unit: '1', beds: 5, baths: 2, rent: 3600 },
  { id: 'W1', propertyId: 'wilbrod', unit: '1', beds: 5, baths: 3, rent: 4800 },
  { id: 'W2', propertyId: 'wilbrod', unit: '2', beds: 4, baths: 2, rent: 3750 },
  { id: 'W3', propertyId: 'wilbrod', unit: '3', beds: 4, baths: 2, rent: 3750 },
  { id: 'W4', propertyId: 'wilbrod', unit: '4', beds: 4, baths: 2, rent: 3200 },
  { id: 'W5', propertyId: 'wilbrod', unit: '5', beds: 1, baths: 1, rent: 1300 },
  { id: 'W6', propertyId: 'wilbrod', unit: '6', beds: 1, baths: 1, rent: 1400 },
];

const TOTAL_MONTHLY = APARTMENTS.reduce((s, a) => s + a.rent, 0);

function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; }
    catch { return init; }
  });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(val)); }, [key, val]);
  return [val, setVal];
}

function fmt(n) { return new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', maximumFractionDigits: 0 }).format(n); }
function fmtDate(d) { if (!d) return '—'; return new Date(d + 'T12:00:00').toLocaleDateString('en-CA', { month: 'short', day: 'numeric', year: 'numeric' }); }
function today() { return new Date().toISOString().split('T')[0]; }
function currentMonth() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`; }

const STATUS_COLORS = {
  paid:    { bg: '#e6f4ea', text: '#1a7c3e', label: 'Paid' },
  partial: { bg: '#fff8e1', text: '#b45309', label: 'Partial' },
  unpaid:  { bg: '#fde8e8', text: '#b91c1c', label: 'Unpaid' },
  late:    { bg: '#fce7f3', text: '#9d174d', label: 'Late' },
};

const TICKET_PRIORITY = {
  low:    { bg: '#e6f4ea', text: '#1a7c3e' },
  medium: { bg: '#fff8e1', text: '#b45309' },
  high:   { bg: '#fde8e8', text: '#b91c1c' },
};

const TICKET_STATUS = {
  open:        { bg: '#dbeafe', text: '#1e40af', label: 'Open' },
  in_progress: { bg: '#fef3c7', text: '#92400e', label: 'In Progress' },
  resolved:    { bg: '#d1fae5', text: '#065f46', label: 'Resolved' },
};

const EXPENSE_CATS = ['Repairs', 'Utilities', 'Insurance', 'Property Tax', 'Management', 'Landscaping', 'Cleaning', 'Capital', 'Other'];

// ─── SHARED UI ────────────────────────────────────────────────────────────────
function Badge({ text, bg, color }) {
  return <span style={{ background: bg, color, fontSize: 11, fontWeight: 500, padding: '2px 8px', borderRadius: 20, display: 'inline-block' }}>{text}</span>;
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 16 }}>
      <div style={{ background: '#fff', borderRadius: 16, padding: 28, width: '100%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontFamily: "'DM Serif Display', serif", color: '#1a1a2e' }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#6b7280' }}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 12, fontWeight: 500, color: '#6b7280', marginBottom: 5, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = { width: '100%', padding: '8px 12px', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 14, fontFamily: "'Outfit', sans-serif", outline: 'none', boxSizing: 'border-box', background: '#fafafa' };
const btnPrimary = { background: '#1a1a2e', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontFamily: "'Outfit', sans-serif", fontWeight: 500 };
const btnSecondary = { background: 'none', color: '#6b7280', border: '1px solid #e5e7eb', borderRadius: 8, padding: '10px 20px', cursor: 'pointer', fontSize: 14, fontFamily: "'Outfit', sans-serif" };

// ─── DASHBOARD ────────────────────────────────────────────────────────────────
function Dashboard({ tenants, payments, expenses, tickets }) {
  const month = currentMonth();
  const monthPayments = payments.filter(p => p.month === month);
  const collected = monthPayments.filter(p => p.status === 'paid').reduce((s, p) => s + p.amount, 0);
  const openTickets = tickets.filter(t => t.status !== 'resolved').length;
  const monthExpenses = expenses.filter(e => e.date.startsWith(month)).reduce((s, e) => s + e.amount, 0);
  const occupiedUnits = new Set(tenants.filter(t => t.active).map(t => t.apartmentId)).size;

  const stats = [
    { label: 'Monthly Revenue', value: fmt(TOTAL_MONTHLY), sub: 'Total potential', icon: TrendingUp, accent: '#1a1a2e' },
    { label: 'Collected This Month', value: fmt(collected), sub: `${Math.round(collected/TOTAL_MONTHLY*100)||0}% of target`, icon: DollarSign, accent: '#1a7c3e' },
    { label: 'Expenses This Month', value: fmt(monthExpenses), sub: 'All properties', icon: FileText, accent: '#b45309' },
    { label: 'Open Tickets', value: openTickets, sub: `${tickets.filter(t=>t.status==='in_progress').length} in progress`, icon: Wrench, accent: '#1e40af' },
    { label: 'Occupancy', value: `${occupiedUnits}/${APARTMENTS.length}`, sub: 'Units occupied', icon: Users, accent: '#7c3aed' },
  ];

  const unpaidApts = APARTMENTS.filter(apt => {
    const p = monthPayments.find(p => p.apartmentId === apt.id);
    return !p || p.status !== 'paid';
  });

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 30, color: '#1a1a2e', margin: 0 }}>Good day</h1>
        <p style={{ color: '#6b7280', margin: '4px 0 0', fontSize: 14 }}>{new Date().toLocaleDateString('en-CA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 14, marginBottom: 28 }}>
        {stats.map(s => (
          <div key={s.label} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 14, padding: '16px 18px', borderLeft: `4px solid ${s.accent}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: '#6b7280', fontWeight: 500 }}>{s.label}</p>
                <p style={{ margin: '6px 0 2px', fontSize: 22, fontWeight: 600, color: '#1a1a2e', fontFamily: "'DM Mono', monospace" }}>{s.value}</p>
                <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>{s.sub}</p>
              </div>
              <s.icon size={18} style={{ color: s.accent, opacity: 0.7, marginTop: 2 }} />
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 14, padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: '#1a1a2e', display: 'flex', alignItems: 'center', gap: 8 }}><AlertCircle size={15} color="#b91c1c" /> Unpaid This Month ({unpaidApts.length})</h3>
          {unpaidApts.length === 0 ? <p style={{ color: '#6b7280', fontSize: 13 }}>All units paid!</p> : unpaidApts.map(apt => {
            const p = monthPayments.find(p => p.apartmentId === apt.id);
            const s = p ? STATUS_COLORS[p.status] : STATUS_COLORS.unpaid;
            const tenant = tenants.find(t => t.apartmentId === apt.id && t.active);
            return (
              <div key={apt.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
                <div>
                  <p style={{ margin: 0, fontWeight: 500, fontSize: 13 }}>{apt.id} — {tenant ? tenant.name : 'Vacant'}</p>
                  <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>{fmt(apt.rent)}/mo</p>
                </div>
                <Badge text={s.label} bg={s.bg} color={s.text} />
              </div>
            );
          })}
        </div>

        <div style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 14, padding: 20 }}>
          <h3 style={{ margin: '0 0 16px', fontSize: 14, fontWeight: 600, color: '#1a1a2e', display: 'flex', alignItems: 'center', gap: 8 }}><Wrench size={15} color="#1e40af" /> Recent Tickets</h3>
          {tickets.length === 0 ? <p style={{ color: '#6b7280', fontSize: 13 }}>No tickets yet.</p> : tickets.slice(-5).reverse().map(t => {
            const s = TICKET_STATUS[t.status];
            const p = TICKET_PRIORITY[t.priority];
            return (
              <div key={t.id} style={{ padding: '8px 0', borderBottom: '1px solid #f5f5f5' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{t.title}</p>
                  <Badge text={s.label} bg={s.bg} color={s.text} />
                </div>
                <p style={{ margin: '2px 0 0', fontSize: 11, color: '#9ca3af' }}>{t.apartmentId} · <span style={{ background: p.bg, color: p.text, padding: '0 5px', borderRadius: 4, fontSize: 10 }}>{t.priority}</span></p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────
function Payments({ tenants, payments, setPayments }) {
  const [month, setMonth] = useState(currentMonth());
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});

  const openAdd = (apt) => {
    const existing = payments.find(p => p.apartmentId === apt.id && p.month === month);
    setForm(existing || { apartmentId: apt.id, month, amount: apt.rent, status: 'paid', date: today(), notes: '' });
    setModal(apt);
  };

  const save = () => {
    setPayments(prev => {
      const filtered = prev.filter(p => !(p.apartmentId === form.apartmentId && p.month === form.month));
      return [...filtered, { ...form, id: form.id || Date.now().toString(), amount: Number(form.amount) }];
    });
    setModal(null);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#1a1a2e', margin: 0 }}>Rent Payments</h2>
        <input type="month" value={month} onChange={e => setMonth(e.target.value)} style={{ ...inputStyle, width: 'auto', padding: '7px 12px' }} />
      </div>

      {PROPERTIES.map(prop => {
        const apts = APARTMENTS.filter(a => a.propertyId === prop.id);
        const propTotal = apts.reduce((s, a) => s + a.rent, 0);
        const collected = apts.reduce((s, a) => {
          const p = payments.find(p => p.apartmentId === a.id && p.month === month);
          return p && p.status === 'paid' ? s + p.amount : s;
        }, 0);

        return (
          <div key={prop.id} style={{ marginBottom: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Building2 size={16} color="#6b7280" />
                <span style={{ fontWeight: 600, fontSize: 15, color: '#1a1a2e' }}>{prop.name}</span>
                <span style={{ fontSize: 12, color: '#9ca3af' }}>{prop.address}</span>
              </div>
              <span style={{ fontSize: 13, fontFamily: "'DM Mono', monospace", color: '#1a7c3e', fontWeight: 500 }}>{fmt(collected)} / {fmt(propTotal)}</span>
            </div>

            <div style={{ border: '1px solid #f0f0f0', borderRadius: 12, overflow: 'hidden' }}>
              {apts.map((apt, i) => {
                const payment = payments.find(p => p.apartmentId === apt.id && p.month === month);
                const tenant = tenants.find(t => t.apartmentId === apt.id && t.active);
                const sc = payment ? STATUS_COLORS[payment.status] : STATUS_COLORS.unpaid;
                return (
                  <div key={apt.id} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 100px 100px 120px 40px', alignItems: 'center', padding: '12px 16px', background: i % 2 === 0 ? '#fff' : '#fafafa', borderBottom: i < apts.length - 1 ? '1px solid #f0f0f0' : 'none', gap: 12 }}>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, fontWeight: 500, color: '#1a1a2e' }}>{apt.id}</span>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{tenant ? tenant.name : <span style={{ color: '#9ca3af', fontStyle: 'italic' }}>Vacant</span>}</p>
                      <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>{apt.beds}bd · {apt.baths}ba</p>
                    </div>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: '#374151' }}>{fmt(apt.rent)}</span>
                    <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, color: payment ? '#1a7c3e' : '#9ca3af' }}>{payment ? fmt(payment.amount) : '—'}</span>
                    <Badge text={sc.label} bg={sc.bg} color={sc.text} />
                    <button onClick={() => openAdd(apt)} style={{ background: 'none', border: '1px solid #e5e7eb', borderRadius: 6, padding: '4px 8px', cursor: 'pointer', fontSize: 11, color: '#374151' }}>{payment ? 'Edit' : 'Add'}</button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {modal && (
        <Modal title={`Payment — Unit ${modal.id}`} onClose={() => setModal(null)}>
          <Field label="Month"><input style={inputStyle} type="month" value={form.month} onChange={e => setForm(f => ({ ...f, month: e.target.value }))} /></Field>
          <Field label="Amount (CAD)"><input style={inputStyle} type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} /></Field>
          <Field label="Status">
            <select style={inputStyle} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
              {Object.entries(STATUS_COLORS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </Field>
          <Field label="Date Received"><input style={inputStyle} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></Field>
          <Field label="Notes"><textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></Field>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button onClick={() => setModal(null)} style={btnSecondary}>Cancel</button>
            <button onClick={save} style={btnPrimary}>Save Payment</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── EXPENSES ─────────────────────────────────────────────────────────────────
function Expenses({ expenses, setExpenses }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [filter, setFilter] = useState('all');
  const [form, setForm] = useState({ date: today(), amount: '', category: 'Repairs', propertyId: 'arlington', apartmentId: '', description: '', vendor: '' });

  const openNew = () => { setForm({ date: today(), amount: '', category: 'Repairs', propertyId: 'arlington', apartmentId: '', description: '', vendor: '' }); setEditItem(null); setModal(true); };
  const openEdit = (e) => { setForm({ ...e }); setEditItem(e.id); setModal(true); };

  const save = () => {
    const item = { ...form, amount: Number(form.amount), id: editItem || Date.now().toString() };
    setExpenses(prev => editItem ? prev.map(e => e.id === editItem ? item : e) : [...prev, item]);
    setModal(false);
  };

  const del = (id) => setExpenses(prev => prev.filter(e => e.id !== id));

  const filtered = filter === 'all' ? expenses : expenses.filter(e => e.propertyId === filter);
  const total = filtered.reduce((s, e) => s + e.amount, 0);

  const byCategory = EXPENSE_CATS.map(c => ({
    cat: c, total: filtered.filter(e => e.category === c).reduce((s, e) => s + e.amount, 0)
  })).filter(c => c.total > 0).sort((a, b) => b.total - a.total);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#1a1a2e', margin: 0 }}>Expenses</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <select style={{ ...inputStyle, width: 'auto' }} value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="all">All Properties</option>
            {PROPERTIES.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <button onClick={openNew} style={{ ...btnPrimary, display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={14} /> Add Expense</button>
        </div>
      </div>

      {byCategory.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: 24 }}>
          {byCategory.map(c => (
            <div key={c.cat} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 10, padding: '12px 14px' }}>
              <p style={{ margin: 0, fontSize: 11, color: '#9ca3af', fontWeight: 500 }}>{c.cat}</p>
              <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 600, fontFamily: "'DM Mono', monospace", color: '#1a1a2e' }}>{fmt(c.total)}</p>
            </div>
          ))}
          <div style={{ background: '#1a1a2e', border: '1px solid #1a1a2e', borderRadius: 10, padding: '12px 14px' }}>
            <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>Total</p>
            <p style={{ margin: '4px 0 0', fontSize: 16, fontWeight: 600, fontFamily: "'DM Mono', monospace", color: '#fff' }}>{fmt(total)}</p>
          </div>
        </div>
      )}

      <div style={{ border: '1px solid #f0f0f0', borderRadius: 12, overflow: 'hidden' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: 40, textAlign: 'center', color: '#9ca3af', fontSize: 14 }}>No expenses recorded yet. Add your first one!</div>
        ) : [...filtered].sort((a, b) => b.date.localeCompare(a.date)).map((e, i) => (
          <div key={e.id} style={{ display: 'grid', gridTemplateColumns: '100px 1fr 100px 90px 80px 70px', alignItems: 'center', padding: '12px 16px', background: i % 2 === 0 ? '#fff' : '#fafafa', borderBottom: i < filtered.length - 1 ? '1px solid #f0f0f0' : 'none', gap: 12 }}>
            <span style={{ fontSize: 12, color: '#6b7280', fontFamily: "'DM Mono', monospace" }}>{fmtDate(e.date)}</span>
            <div>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 500 }}>{e.description || e.category}</p>
              <p style={{ margin: 0, fontSize: 11, color: '#9ca3af' }}>{e.vendor || ''} · {PROPERTIES.find(p => p.id === e.propertyId)?.name}{e.apartmentId ? ` · ${e.apartmentId}` : ''}</p>
            </div>
            <Badge text={e.category} bg="#f3f4f6" color="#374151" />
            <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, fontWeight: 500, color: '#b91c1c' }}>{fmt(e.amount)}</span>
            <button onClick={() => openEdit(e)} style={{ ...btnSecondary, padding: '4px 10px', fontSize: 12 }}>Edit</button>
            <button onClick={() => del(e.id)} style={{ background: 'none', border: '1px solid #fde8e8', color: '#b91c1c', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 12 }}>Delete</button>
          </div>
        ))}
      </div>

      {modal && (
        <Modal title={editItem ? 'Edit Expense' : 'New Expense'} onClose={() => setModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Date"><input style={inputStyle} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></Field>
            <Field label="Amount (CAD)"><input style={inputStyle} type="number" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} /></Field>
            <Field label="Category">
              <select style={inputStyle} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                {EXPENSE_CATS.map(c => <option key={c}>{c}</option>)}
              </select>
            </Field>
            <Field label="Property">
              <select style={inputStyle} value={form.propertyId} onChange={e => setForm(f => ({ ...f, propertyId: e.target.value, apartmentId: '' }))}>
                {PROPERTIES.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </Field>
          </div>
          <Field label="Unit (optional)">
            <select style={inputStyle} value={form.apartmentId} onChange={e => setForm(f => ({ ...f, apartmentId: e.target.value }))}>
              <option value="">Whole Property</option>
              {APARTMENTS.filter(a => a.propertyId === form.propertyId).map(a => <option key={a.id} value={a.id}>{a.id}</option>)}
            </select>
          </Field>
          <Field label="Description"><input style={inputStyle} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="What was this for?" /></Field>
          <Field label="Vendor / Payee"><input style={inputStyle} value={form.vendor} onChange={e => setForm(f => ({ ...f, vendor: e.target.value }))} placeholder="Who was paid?" /></Field>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button onClick={() => setModal(false)} style={btnSecondary}>Cancel</button>
            <button onClick={save} style={btnPrimary}>Save Expense</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── MAINTENANCE TICKETS ──────────────────────────────────────────────────────
function Tickets({ tenants, tickets, setTickets }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [form, setForm] = useState({ title: '', description: '', apartmentId: 'A1', priority: 'medium', status: 'open', date: today(), resolvedDate: '', notes: '' });

  const openNew = () => { setForm({ title: '', description: '', apartmentId: 'A1', priority: 'medium', status: 'open', date: today(), resolvedDate: '', notes: '' }); setEditItem(null); setModal(true); };
  const openEdit = (t) => { setForm({ ...t }); setEditItem(t.id); setModal(true); };

  const save = () => {
    const item = { ...form, id: editItem || Date.now().toString() };
    setTickets(prev => editItem ? prev.map(t => t.id === editItem ? item : t) : [...prev, item]);
    setModal(false);
  };

  const del = (id) => setTickets(prev => prev.filter(t => t.id !== id));
  const quickStatus = (id, status) => setTickets(prev => prev.map(t => t.id === id ? { ...t, status, resolvedDate: status === 'resolved' ? today() : t.resolvedDate } : t));

  const filtered = filterStatus === 'all' ? tickets : tickets.filter(t => t.status === filterStatus);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#1a1a2e', margin: 0 }}>Maintenance</h2>
        <div style={{ display: 'flex', gap: 10 }}>
          <select style={{ ...inputStyle, width: 'auto' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="all">All Tickets</option>
            {Object.entries(TICKET_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button onClick={openNew} style={{ ...btnPrimary, display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={14} /> New Ticket</button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 12 }}>
        {filtered.length === 0 && <div style={{ textAlign: 'center', padding: 48, color: '#9ca3af', fontSize: 14 }}>No tickets {filterStatus !== 'all' ? `with status "${TICKET_STATUS[filterStatus]?.label}"` : ''}.</div>}
        {[...filtered].sort((a, b) => {
          const order = { high: 0, medium: 1, low: 2 };
          const so = { open: 0, in_progress: 1, resolved: 2 };
          return (so[a.status] - so[b.status]) || (order[a.priority] - order[b.priority]);
        }).map(t => {
          const ss = TICKET_STATUS[t.status];
          const pp = TICKET_PRIORITY[t.priority];
          const tenant = tenants.find(tn => tn.apartmentId === t.apartmentId && tn.active);
          return (
            <div key={t.id} style={{ background: '#fff', border: '1px solid #f0f0f0', borderRadius: 12, padding: '16px 20px', borderLeft: `4px solid ${t.priority === 'high' ? '#b91c1c' : t.priority === 'medium' ? '#b45309' : '#1a7c3e'}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontWeight: 600, fontSize: 15, color: '#1a1a2e' }}>{t.title}</span>
                    <Badge text={ss.label} bg={ss.bg} color={ss.text} />
                    <span style={{ background: pp.bg, color: pp.text, fontSize: 10, padding: '2px 7px', borderRadius: 20, fontWeight: 500, textTransform: 'capitalize' }}>{t.priority}</span>
                  </div>
                  <p style={{ margin: '0 0 6px', fontSize: 13, color: '#6b7280' }}>{t.description}</p>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12, color: '#9ca3af' }}>
                    <span>Unit {t.apartmentId}{tenant ? ` · ${tenant.name}` : ''}</span>
                    <span>Opened {fmtDate(t.date)}</span>
                    {t.resolvedDate && <span>Resolved {fmtDate(t.resolvedDate)}</span>}
                  </div>
                  {t.notes && <p style={{ margin: '8px 0 0', fontSize: 12, background: '#fafafa', padding: '6px 10px', borderRadius: 6, color: '#6b7280', borderLeft: '2px solid #e5e7eb' }}>{t.notes}</p>}
                </div>
                <div style={{ display: 'flex', gap: 6, marginLeft: 16, flexShrink: 0 }}>
                  {t.status === 'open' && <button onClick={() => quickStatus(t.id, 'in_progress')} style={{ fontSize: 11, background: '#fff8e1', color: '#b45309', border: '1px solid #fbbf24', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}>Start</button>}
                  {t.status === 'in_progress' && <button onClick={() => quickStatus(t.id, 'resolved')} style={{ fontSize: 11, background: '#d1fae5', color: '#065f46', border: '1px solid #34d399', borderRadius: 6, padding: '4px 10px', cursor: 'pointer' }}>Resolve</button>}
                  <button onClick={() => openEdit(t)} style={{ ...btnSecondary, padding: '4px 10px', fontSize: 11 }}>Edit</button>
                  <button onClick={() => del(t.id)} style={{ background: 'none', border: '1px solid #fde8e8', color: '#b91c1c', borderRadius: 6, padding: '4px 10px', cursor: 'pointer', fontSize: 11 }}>Delete</button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal title={editItem ? 'Edit Ticket' : 'New Maintenance Ticket'} onClose={() => setModal(false)}>
          <Field label="Title"><input style={inputStyle} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} placeholder="e.g. Leaking faucet in kitchen" /></Field>
          <Field label="Description"><textarea style={{ ...inputStyle, minHeight: 70, resize: 'vertical' }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Details about the issue..." /></Field>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Field label="Unit">
              <select style={inputStyle} value={form.apartmentId} onChange={e => setForm(f => ({ ...f, apartmentId: e.target.value }))}>
                {APARTMENTS.map(a => <option key={a.id} value={a.id}>{a.id}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select style={inputStyle} value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}>
                <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
              </select>
            </Field>
            <Field label="Status">
              <select style={inputStyle} value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}>
                {Object.entries(TICKET_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Date Opened"><input style={inputStyle} type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></Field>
            {form.status === 'resolved' && <Field label="Date Resolved"><input style={inputStyle} type="date" value={form.resolvedDate} onChange={e => setForm(f => ({ ...f, resolvedDate: e.target.value }))} /></Field>}
          </div>
          <Field label="Internal Notes"><textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} placeholder="Notes for contractors, follow-ups, etc." /></Field>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button onClick={() => setModal(false)} style={btnSecondary}>Cancel</button>
            <button onClick={save} style={btnPrimary}>Save Ticket</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── TENANTS ──────────────────────────────────────────────────────────────────
function Tenants({ tenants, setTenants }) {
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const emptyForm = { name: '', email: '', phone: '', apartmentId: 'A1', leaseStart: today(), leaseEnd: '', active: true, notes: '' };
  const [form, setForm] = useState(emptyForm);

  const openNew = () => { setForm(emptyForm); setEditItem(null); setModal(true); };
  const openEdit = (t) => { setForm({ ...t }); setEditItem(t.id); setModal(true); };
  const save = () => {
    const item = { ...form, id: editItem || Date.now().toString() };
    setTenants(prev => editItem ? prev.map(t => t.id === editItem ? item : t) : [...prev, item]);
    setModal(false);
  };
  const del = (id) => setTenants(prev => prev.filter(t => t.id !== id));

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 style={{ fontFamily: "'DM Serif Display', serif", fontSize: 26, color: '#1a1a2e', margin: 0 }}>Tenants</h2>
        <button onClick={openNew} style={{ ...btnPrimary, display: 'flex', alignItems: 'center', gap: 6 }}><Plus size={14} /> Add Tenant</button>
      </div>

      {PROPERTIES.map(prop => {
        const apts = APARTMENTS.filter(a => a.propertyId === prop.id);
        return (
          <div key={prop.id} style={{ marginBottom: 28 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <Building2 size={16} color="#6b7280" />
              <span style={{ fontWeight: 600, fontSize: 15, color: '#1a1a2e' }}>{prop.name}</span>
              <span style={{ fontSize: 12, color: '#9ca3af' }}>{prop.address}</span>
            </div>
            <div style={{ border: '1px solid #f0f0f0', borderRadius: 12, overflow: 'hidden' }}>
              {apts.map((apt, i) => {
                const tenant = tenants.find(t => t.apartmentId === apt.id && t.active);
                const allTenants = tenants.filter(t => t.apartmentId === apt.id);
                return (
                  <div key={apt.id} style={{ padding: '14px 18px', background: i % 2 === 0 ? '#fff' : '#fafafa', borderBottom: i < apts.length - 1 ? '1px solid #f0f0f0' : 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 13, fontWeight: 500, color: '#1a1a2e', minWidth: 32 }}>{apt.id}</span>
                        <div>
                          <p style={{ margin: 0, fontSize: 13 }}><span style={{ fontWeight: 500 }}>{apt.beds}bd / {apt.baths}ba</span> · <span style={{ fontFamily: "'DM Mono', monospace", color: '#1a7c3e' }}>{fmt(apt.rent)}/mo</span></p>
                          {tenant ? (
                            <p style={{ margin: '2px 0 0', fontSize: 12, color: '#6b7280' }}>
                              <span style={{ fontWeight: 500 }}>{tenant.name}</span>
                              {tenant.email && ` · ${tenant.email}`}
                              {tenant.phone && ` · ${tenant.phone}`}
                              {tenant.leaseEnd && ` · Lease ends ${fmtDate(tenant.leaseEnd)}`}
                            </p>
                          ) : <p style={{ margin: '2px 0 0', fontSize: 12, color: '#9ca3af', fontStyle: 'italic' }}>Vacant</p>}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        {tenant && <button onClick={() => openEdit(tenant)} style={{ ...btnSecondary, padding: '4px 12px', fontSize: 12 }}>Edit</button>}
                        <button onClick={openNew} style={{ ...btnPrimary, padding: '4px 12px', fontSize: 12 }} onClick={() => { setForm({ ...emptyForm, apartmentId: apt.id }); setEditItem(null); setModal(true); }}>
                          {tenant ? 'New Tenant' : '+ Add Tenant'}
                        </button>
                      </div>
                    </div>
                    {allTenants.filter(t => !t.active).length > 0 && (
                      <p style={{ margin: '6px 0 0 46px', fontSize: 11, color: '#9ca3af' }}>
                        {allTenants.filter(t => !t.active).length} past tenant(s) on record
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}

      {modal && (
        <Modal title={editItem ? 'Edit Tenant' : 'Add Tenant'} onClose={() => setModal(false)}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="Full Name"><input style={inputStyle} value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} /></Field>
            <Field label="Unit">
              <select style={inputStyle} value={form.apartmentId} onChange={e => setForm(f => ({ ...f, apartmentId: e.target.value }))}>
                {APARTMENTS.map(a => <option key={a.id} value={a.id}>{a.id} – {PROPERTIES.find(p => p.id === a.propertyId)?.name}</option>)}
              </select>
            </Field>
            <Field label="Email"><input style={inputStyle} type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} /></Field>
            <Field label="Phone"><input style={inputStyle} type="tel" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} /></Field>
            <Field label="Lease Start"><input style={inputStyle} type="date" value={form.leaseStart} onChange={e => setForm(f => ({ ...f, leaseStart: e.target.value }))} /></Field>
            <Field label="Lease End"><input style={inputStyle} type="date" value={form.leaseEnd} onChange={e => setForm(f => ({ ...f, leaseEnd: e.target.value }))} /></Field>
          </div>
          <Field label="Status">
            <select style={inputStyle} value={form.active ? 'active' : 'past'} onChange={e => setForm(f => ({ ...f, active: e.target.value === 'active' }))}>
              <option value="active">Active Tenant</option>
              <option value="past">Past Tenant</option>
            </select>
          </Field>
          <Field label="Notes"><textarea style={{ ...inputStyle, minHeight: 60, resize: 'vertical' }} value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} /></Field>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
            <button onClick={() => setModal(false)} style={btnSecondary}>Cancel</button>
            <button onClick={save} style={btnPrimary}>Save Tenant</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─── APP SHELL ────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: Home },
  { id: 'payments', label: 'Payments', icon: DollarSign },
  { id: 'expenses', label: 'Expenses', icon: FileText },
  { id: 'tickets', label: 'Maintenance', icon: Wrench },
  { id: 'tenants', label: 'Tenants', icon: Users },
];

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [menuOpen, setMenuOpen] = useState(false);
  const [tenants, setTenants] = useLocalStorage('cmc_tenants', []);
  const [payments, setPayments] = useLocalStorage('cmc_payments', []);
  const [expenses, setExpenses] = useLocalStorage('cmc_expenses', []);
  const [tickets, setTickets] = useLocalStorage('cmc_tickets', []);

  const openTickets = tickets.filter(t => t.status !== 'resolved').length;

  return (
    <div style={{ display: 'flex', minHeight: '100vh', fontFamily: "'Outfit', sans-serif", background: '#f8f7f4', color: '#1a1a2e' }}>
      {/* Sidebar */}
      <div style={{ width: 220, background: '#1a1a2e', display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh', zIndex: 100 }}>
        <div style={{ padding: '24px 20px 20px' }}>
          <p style={{ margin: 0, fontFamily: "'DM Serif Display', serif", fontSize: 18, color: '#fff', lineHeight: 1.2 }}>CMC</p>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>Property Manager</p>
        </div>
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '12px 10px', flex: 1 }}>
          {NAV_ITEMS.map(item => (
            <button key={item.id} onClick={() => setPage(item.id)} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '9px 12px', borderRadius: 8, background: page === item.id ? 'rgba(255,255,255,0.12)' : 'none', border: 'none', cursor: 'pointer', color: page === item.id ? '#fff' : 'rgba(255,255,255,0.5)', fontSize: 14, textAlign: 'left', marginBottom: 2, position: 'relative', transition: 'all 0.15s' }}>
              <item.icon size={16} />
              <span>{item.label}</span>
              {item.id === 'tickets' && openTickets > 0 && (
                <span style={{ marginLeft: 'auto', background: '#ef4444', color: '#fff', fontSize: 10, fontWeight: 600, padding: '1px 6px', borderRadius: 20 }}>{openTickets}</span>
              )}
            </button>
          ))}
        </div>
        <div style={{ padding: '14px 16px', borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>2 properties · 7 units</p>
          <p style={{ margin: '2px 0 0', fontSize: 11, color: 'rgba(255,255,255,0.3)', fontFamily: "'DM Mono', monospace" }}>{fmt(TOTAL_MONTHLY)}/mo potential</p>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: 220, flex: 1, padding: '32px 36px', maxWidth: 'calc(100vw - 220px)' }}>
        {page === 'dashboard' && <Dashboard tenants={tenants} payments={payments} expenses={expenses} tickets={tickets} />}
        {page === 'payments' && <Payments tenants={tenants} payments={payments} setPayments={setPayments} />}
        {page === 'expenses' && <Expenses expenses={expenses} setExpenses={setExpenses} />}
        {page === 'tickets' && <Tickets tenants={tenants} tickets={tickets} setTickets={setTickets} />}
        {page === 'tenants' && <Tenants tenants={tenants} setTenants={setTenants} />}
      </div>
    </div>
  );
}
