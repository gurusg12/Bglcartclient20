import { useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard, Store, Users, Package, ShoppingCart,
  Wallet, Layers, Tag, Settings, FileText, MessageSquare,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { api } from '../../services/api';
import { StatusText } from '../../components/common/StatusBadge';
import { formatDate, formatDateTime, formatPaise, getApiError } from '../../utils/format';

const NAV = [
  { to: '/admin', label: 'Platform Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/sellers', label: 'Sellers', icon: Store },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/products', label: 'Product Moderation', icon: Package },
  { to: '/admin/orders', label: 'Orders & Payments', icon: ShoppingCart },
  { to: '/admin/payouts', label: 'Payouts', icon: Wallet },
  { to: '/admin/categories', label: 'Categories', icon: Layers },
  { to: '/admin/coupons', label: 'Coupons & Sales', icon: Tag },
  { to: '/admin/support', label: 'Support & Reviews', icon: MessageSquare },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
  { to: '/admin/logs', label: 'Audit Logs', icon: FileText },
];

function AdminOverview() {
  const [data, setData] = useState(null);
  const [range, setRange] = useState('monthly');

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setData(r.data.data));
  }, []);

  if (!data) return <p className="text-sm text-[#9CB7A8]">Loading platform analytics…</p>;
  const { counts, financials } = data;
  const rawSeries =
    range === 'daily' ? data.dailySales
      : range === 'weekly' ? data.weeklySales
        : range === 'yearly' ? data.yearlyRevenue
          : data.monthlyRevenue;
  const chartData = (rawSeries || []).map((r) => ({
    label: r.label,
    GMV: Math.round((r.gmv_paise || 0) / 100),
    Revenue: Math.round((r.revenue_paise || 0) / 100),
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Marketplace Command Center</h1>
        <p className="text-sm text-[#9CB7A8] mt-1">Real-time SQLite metrics across customers, sellers, products, and financial ledgers.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Gross Merchandise Value</p>
          <p className="font-mono-num text-2xl font-bold text-[#F2FFF7] mt-1">{formatPaise(financials.gmv_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Platform Revenue (Comm.)</p>
          <p className="font-mono-num text-2xl font-bold text-[#00E995] mt-1">{formatPaise(financials.platform_revenue_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Seller Net Earnings</p>
          <p className="font-mono-num text-2xl font-bold text-[#00C878] mt-1">{formatPaise(financials.seller_earnings_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Pending Payouts</p>
          <p className="font-mono-num text-2xl font-bold text-[#FFB84D] mt-1">{formatPaise(financials.pending_payouts_paise)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-center">
        {[
          ['Customers', counts.total_customers],
          ['Active Sellers', counts.active_sellers],
          ['Pending Sellers', counts.pending_sellers],
          ['Approved Products', counts.approved_products],
          ['Pending Products', counts.pending_products],
          ['Total Orders', counts.total_orders],
        ].map(([lbl, val]) => (
          <div key={lbl} className="p-3.5 rounded-xl bg-[#10291D]/70 border border-[#00E995]/10">
            <p className="font-mono-num text-lg font-bold text-[#F2FFF7]">{val}</p>
            <p className="text-[11px] text-[#9CB7A8] mt-0.5">{lbl}</p>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Sales & Revenue Trend (₹)</h2>
          <div className="inline-flex p-1 bg-[#06130D] rounded-lg border border-[#00E995]/15 gap-1">
            {['daily', 'weekly', 'monthly', 'yearly'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3 py-1 text-xs rounded capitalize cursor-pointer ${range === r ? 'bg-[#00C878] text-[#04140D] font-semibold' : 'text-[#9CB7A8]'}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,233,149,0.08)" />
              <XAxis dataKey="label" stroke="#9CB7A8" fontSize={12} />
              <YAxis stroke="#9CB7A8" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: '#06130D', borderColor: 'rgba(0,233,149,0.3)', color: '#F2FFF7' }} />
              <Area type="monotone" dataKey="GMV" stroke="#00C878" fill="#00C878" fillOpacity={0.18} />
              <Area type="monotone" dataKey="Revenue" stroke="#00E995" fill="#00E995" fillOpacity={0.1} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
          <h3 className="font-display text-base font-semibold text-[#F2FFF7] mb-3">Top Sellers</h3>
          <div className="divide-y divide-[#00E995]/10 text-sm">
            {data.topSellers.map((s) => (
              <div key={s.id} className="py-2.5 flex justify-between items-center">
                <div>
                  <p className="font-medium text-[#F2FFF7]">{s.firm_name}</p>
                  <p className="text-xs text-[#9CB7A8]">{s.order_count} orders · {s.commission_percent}% fee</p>
                </div>
                <span className="font-mono-num text-[#00E995] font-semibold">{formatPaise(s.gross_paise)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
          <h3 className="font-display text-base font-semibold text-[#F2FFF7] mb-3">Best-Selling Products</h3>
          <div className="divide-y divide-[#00E995]/10 text-sm">
            {data.bestProducts.map((p) => (
              <div key={p.id} className="py-2.5 flex justify-between items-center">
                <div className="min-w-0 pr-3">
                  <p className="font-medium text-[#F2FFF7] truncate">{p.name}</p>
                  <p className="text-xs text-[#9CB7A8]">{p.seller_name} · {p.sku}</p>
                </div>
                <span className="font-mono-num text-[#F2FFF7] shrink-0">{p.sold_count} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminSellersView() {
  const [sellers, setSellers] = useState([]);
  const [showCreate, setShowCreate] = useState(false);
  const [editingCommissionId, setEditingCommissionId] = useState(null);
  const [commissionDraft, setCommissionDraft] = useState('');
  const [form, setForm] = useState({ firm_name: '', owner_name: '', username: '', mobile: '', email: '', password: '', city: '', commission_percent: 10 });
  const load = () => api.get('/admin/sellers').then((r) => setSellers(r.data.data || []));
  useEffect(() => { load(); }, []);

  const createSeller = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/sellers', form);
      toast.success('Seller created and approved');
      setShowCreate(false);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const patchSeller = async (id, payload) => {
    try {
      await api.patch(`/admin/sellers/${id}`, payload);
      toast.success('Seller updated');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Seller Management</h1>
        <button onClick={() => setShowCreate((v) => !v)} className="px-4 py-2 rounded-lg bg-[#00C878] text-[#04140D] text-xs font-semibold cursor-pointer">
          Create Seller
        </button>
      </div>

      {showCreate && (
        <form onSubmit={createSeller} className="p-5 rounded-2xl bg-[#0B1D14] border border-[#00E995]/20 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input required placeholder="Firm Name" value={form.firm_name} onChange={(e) => setForm({ ...form, firm_name: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required placeholder="Owner Name" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required placeholder="Mobile" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required type="password" minLength={6} placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input type="number" min={0} max={50} value={form.commission_percent} onChange={(e) => setForm({ ...form, commission_percent: Number(e.target.value) })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <button type="submit" className="sm:col-span-2 lg:col-span-4 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save & Approve Seller</button>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
            <tr>
              <th className="text-left p-3.5">Firm / Owner</th>
              <th className="text-left p-3.5">Verification</th>
              <th className="text-left p-3.5">Account</th>
              <th className="text-right p-3.5">Commission</th>
              <th className="text-right p-3.5">Ledger</th>
              <th className="text-right p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00E995]/10">
            {sellers.map((s) => (
              <tr key={s.id} className="hover:bg-[#10291D]/60">
                <td className="p-3.5">
                  <p className="font-semibold text-[#F2FFF7]">{s.firm_name}</p>
                  <p className="text-xs text-[#9CB7A8]">{s.owner_name} · {s.username} · {s.city}</p>
                </td>
                <td className="p-3.5"><StatusText status={s.verification_status} /></td>
                <td className="p-3.5"><StatusText status={s.account_status} /></td>
                <td className="p-3.5 text-right font-mono-num">
                  {editingCommissionId === s.id ? (
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const num = Number(commissionDraft);
                        if (Number.isNaN(num) || num < 0 || num > 50) {
                          toast.error('Enter a commission between 0 and 50');
                          return;
                        }
                        await patchSeller(s.id, { commission_percent: num });
                        setEditingCommissionId(null);
                      }}
                      className="inline-flex items-center gap-1 justify-end"
                    >
                      <input
                        type="number"
                        min={0}
                        max={50}
                        step="0.5"
                        value={commissionDraft}
                        onChange={(e) => setCommissionDraft(e.target.value)}
                        aria-label="Commission percentage"
                        className="w-16 px-2 py-1 text-xs bg-[#10291D] border border-[#00E995]/40 rounded text-[#F2FFF7] text-right"
                        autoFocus
                      />
                      <button type="submit" className="text-[11px] px-2 py-1 rounded bg-[#00C878] text-[#04140D] font-semibold cursor-pointer">Save</button>
                      <button type="button" onClick={() => setEditingCommissionId(null)} className="text-[11px] text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer">✕</button>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCommissionId(s.id);
                        setCommissionDraft(String(s.commission_percent));
                      }}
                      title="Edit commission percentage"
                      className="text-[#00E995] hover:underline cursor-pointer"
                    >
                      {s.commission_percent}%
                    </button>
                  )}
                </td>
                <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{formatPaise(s.ledger_balance_paise)}</td>
                <td className="p-3.5 text-right space-x-2 text-xs">
                  {s.verification_status !== 'APPROVED' && (
                    <button onClick={() => patchSeller(s.id, { verification_status: 'APPROVED' })} className="text-[#00E995] hover:underline cursor-pointer">Approve</button>
                  )}
                  {s.verification_status === 'PENDING' && (
                    <button onClick={() => patchSeller(s.id, { verification_status: 'REJECTED' })} className="text-[#FF5263] hover:underline cursor-pointer">Reject</button>
                  )}
                  {s.account_status === 'ACTIVE' ? (
                    <button onClick={() => patchSeller(s.id, { account_status: 'SUSPENDED' })} className="text-[#FFB84D] hover:underline cursor-pointer">Suspend</button>
                  ) : (
                    <button onClick={() => patchSeller(s.id, { account_status: 'ACTIVE' })} className="text-[#00C878] hover:underline cursor-pointer">Reactivate</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminCustomersView() {
  const [rows, setRows] = useState([]);
  const [q, setQ] = useState('');
  const load = () => api.get(`/admin/customers?q=${encodeURIComponent(q)}`).then((r) => setRows(r.data.data || []));
  useEffect(() => { const t = setTimeout(load, 150); return () => clearTimeout(t); }, [q]);

  const toggleStatus = async (u) => {
    const next = u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await api.patch(`/admin/users/${u.id}/status`, { status: next });
    toast.success(`User marked ${next}`);
    load();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Customer Accounts</h1>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, mobile, email..." className="px-3 py-2 text-sm bg-[#0B1D14] border border-[#00E995]/20 rounded-lg text-[#F2FFF7] w-64" />
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
        <table className="w-full text-sm">
          <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
            <tr>
              <th className="text-left p-3.5">Customer</th>
              <th className="text-left p-3.5">Mobile</th>
              <th className="text-right p-3.5">Orders</th>
              <th className="text-right p-3.5">Spent</th>
              <th className="text-left p-3.5">Status</th>
              <th className="text-right p-3.5">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00E995]/10">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="p-3.5 font-medium text-[#F2FFF7]">{u.full_name}</td>
                <td className="p-3.5 font-mono-num text-[#9CB7A8]">{u.mobile}</td>
                <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{u.order_count}</td>
                <td className="p-3.5 text-right font-mono-num text-[#00E995]">{formatPaise(u.total_spent_paise)}</td>
                <td className="p-3.5"><StatusText status={u.status} /></td>
                <td className="p-3.5 text-right">
                  <button onClick={() => toggleStatus(u)} className="text-xs text-[#FFB84D] hover:underline cursor-pointer">
                    {u.status === 'ACTIVE' ? 'Suspend' : 'Reactivate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminProductsView() {
  const [products, setProducts] = useState([]);
  const load = () => api.get('/admin/products').then((r) => setProducts(r.data.data || []));
  useEffect(() => { load(); }, []);
  const mod = async (id, body) => {
    await api.patch(`/admin/products/${id}/moderate`, body);
    toast.success('Product updated');
    load();
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Product Moderation</h1>
      <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
        <table className="w-full min-w-[780px] text-sm">
          <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
            <tr>
              <th className="text-left p-3.5">Product</th>
              <th className="text-left p-3.5">Seller</th>
              <th className="text-right p-3.5">Price</th>
              <th className="text-left p-3.5">Approval</th>
              <th className="text-left p-3.5">Featured</th>
              <th className="text-right p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00E995]/10">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5 text-[#F2FFF7] font-medium">{p.name}</td>
                <td className="p-3.5 text-[#9CB7A8] text-xs">{p.seller_name}</td>
                <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{formatPaise(p.effective_price_paise)}</td>
                <td className="p-3.5"><StatusText status={p.approval_status} /></td>
                <td className="p-3.5">
                  <button onClick={() => mod(p.id, { is_featured: p.is_featured !== 1 })} className={`text-xs cursor-pointer ${p.is_featured ? 'text-[#00E995]' : 'text-[#9CB7A8]'}`}>
                    {p.is_featured ? 'Featured' : 'Standard'}
                  </button>
                </td>
                <td className="p-3.5 text-right space-x-2 text-xs">
                  {p.approval_status !== 'APPROVED' && (
                    <button onClick={() => mod(p.id, { approval_status: 'APPROVED' })} className="text-[#00E995] hover:underline cursor-pointer">Approve</button>
                  )}
                  {p.approval_status !== 'REJECTED' && (
                    <button onClick={() => mod(p.id, { approval_status: 'REJECTED' })} className="text-[#FF5263] hover:underline cursor-pointer">Reject</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminOrdersView() {
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  useEffect(() => {
    api.get('/admin/orders').then((r) => setOrders(r.data.data || []));
    api.get('/admin/payments').then((r) => setPayments(r.data.data || []));
  }, []);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7] mb-4">All Marketplace Orders</h1>
        <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
              <tr>
                <th className="text-left p-3.5">Order</th>
                <th className="text-left p-3.5">Customer</th>
                <th className="text-left p-3.5">Status</th>
                <th className="text-left p-3.5">Payment</th>
                <th className="text-right p-3.5">Vendors</th>
                <th className="text-right p-3.5">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00E995]/10">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="p-3.5 font-mono-num text-[#F2FFF7]">{o.order_number}</td>
                  <td className="p-3.5 text-[#9CB7A8]">{o.customer_name}</td>
                  <td className="p-3.5"><StatusText status={o.overall_status} /></td>
                  <td className="p-3.5"><StatusText status={o.payment_status} /></td>
                  <td className="p-3.5 text-right font-mono-num text-[#9CB7A8]">{o.vendor_count}</td>
                  <td className="p-3.5 text-right font-mono-num text-[#00E995]">{formatPaise(o.total_paise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold text-[#F2FFF7] mb-3">Payment Transactions</h2>
        <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
          <table className="w-full text-sm">
            <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
              <tr>
                <th className="text-left p-3.5">Ref</th>
                <th className="text-left p-3.5">Order</th>
                <th className="text-left p-3.5">Provider</th>
                <th className="text-left p-3.5">Status</th>
                <th className="text-right p-3.5">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00E995]/10">
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="p-3.5 font-mono-num text-xs text-[#F2FFF7]">{p.transaction_ref}</td>
                  <td className="p-3.5 font-mono-num text-xs text-[#9CB7A8]">{p.order_number}</td>
                  <td className="p-3.5 text-xs text-[#9CB7A8]">{p.provider}</td>
                  <td className="p-3.5"><StatusText status={p.status} /></td>
                  <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{formatPaise(p.amount_paise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminPayoutsView() {
  const [rows, setRows] = useState([]);
  const [payingId, setPayingId] = useState(null);
  const [bankRef, setBankRef] = useState('');
  const load = () => api.get('/admin/payouts').then((r) => setRows(r.data.data || []));
  useEffect(() => { load(); }, []);

  const act = async (id, status, bank_reference = '') => {
    try {
      await api.patch(`/admin/payouts/${id}`, { status, bank_reference });
      toast.success(`Payout ${status}`);
      setPayingId(null);
      setBankRef('');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Seller Payout Approvals</h1>
      <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
            <tr>
              <th className="text-left p-3.5">Seller</th>
              <th className="text-right p-3.5">Requested</th>
              <th className="text-right p-3.5">Current Ledger</th>
              <th className="text-left p-3.5">Status</th>
              <th className="text-left p-3.5">Date</th>
              <th className="text-right p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00E995]/10">
            {rows.map((p) => (
              <tr key={p.id}>
                <td className="p-3.5 font-medium text-[#F2FFF7]">{p.firm_name}</td>
                <td className="p-3.5 text-right font-mono-num text-[#00E995]">{formatPaise(p.amount_paise)}</td>
                <td className="p-3.5 text-right font-mono-num text-[#9CB7A8]">{formatPaise(p.current_ledger_paise)}</td>
                <td className="p-3.5"><StatusText status={p.status} /></td>
                <td className="p-3.5 text-xs font-mono-num text-[#9CB7A8]">{formatDate(p.requested_at)}</td>
                <td className="p-3.5 text-right text-xs">
                  {p.status === 'REQUESTED' && payingId === p.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        act(p.id, 'PAID', bankRef.trim() || 'NEFT-MANUAL');
                      }}
                      className="inline-flex items-center gap-1.5 justify-end"
                    >
                      <input
                        value={bankRef}
                        onChange={(e) => setBankRef(e.target.value)}
                        placeholder="NEFT / UTR Ref"
                        aria-label="Bank transfer reference"
                        className="w-36 px-2 py-1 text-xs font-mono-num bg-[#10291D] border border-[#00E995]/40 rounded text-[#F2FFF7]"
                        autoFocus
                      />
                      <button type="submit" className="px-2 py-1 rounded bg-[#00C878] text-[#04140D] font-semibold cursor-pointer">Confirm</button>
                      <button type="button" onClick={() => { setPayingId(null); setBankRef(''); }} className="text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer">✕</button>
                    </form>
                  ) : p.status === 'REQUESTED' ? (
                    <span className="space-x-2">
                      <button type="button" onClick={() => { setPayingId(p.id); setBankRef(''); }} className="text-[#00E995] hover:underline cursor-pointer">Mark Paid</button>
                      <button type="button" onClick={() => act(p.id, 'REJECTED')} className="text-[#FF5263] hover:underline cursor-pointer">Reject</button>
                    </span>
                  ) : null}
                  {p.status === 'PAID' && <span className="font-mono-num text-[#9CB7A8]">{p.bank_reference}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminCategoriesView() {
  const [rows, setRows] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const load = () => api.get('/categories').then((r) => setRows(r.data.data || []));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/categories', { name, description });
      toast.success('Category added');
      setName('');
      setDescription('');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Categories</h1>
        {rows.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 flex justify-between">
            <div>
              <p className="font-semibold text-[#F2FFF7]">{c.name}</p>
              <p className="text-xs text-[#9CB7A8]">{c.description}</p>
            </div>
            <span className="font-mono-num text-xs text-[#00E995]">{c.product_count} products</span>
          </div>
        ))}
      </div>
      <form onSubmit={add} className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3 h-fit">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Add Category</h2>
        <input required placeholder="Category Name" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <textarea rows={2} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <button type="submit" className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save Category</button>
      </form>
    </div>
  );
}

function AdminCouponsView() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: '', description: '', discount_type: 'PERCENT', discount_value: 10, min_cart_rupees: 1000 });
  const load = () => api.get('/coupons').then((r) => setCoupons(r.data.data || []));
  useEffect(() => { load(); }, []);

  const add = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      toast.success('Platform coupon created');
      setForm({ code: '', description: '', discount_type: 'PERCENT', discount_value: 10, min_cart_rupees: 1000 });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Platform Coupons</h1>
        {coupons.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 flex justify-between items-center">
            <div>
              <p className="font-mono-num font-bold text-[#00E995]">{c.code}</p>
              <p className="text-xs text-[#9CB7A8]">{c.description} · Used {c.used_count}/{c.usage_limit}</p>
            </div>
            <button onClick={() => api.patch(`/coupons/${c.id}/toggle`).then(load)} className="text-xs px-3 py-1 rounded border border-[#00E995]/20 text-[#F2FFF7] cursor-pointer">
              {c.is_active ? 'Active' : 'Paused'}
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={add} className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3 h-fit">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">New Coupon</h2>
        <input required placeholder="CODE" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <div className="grid grid-cols-2 gap-3">
          <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]">
            <option value="PERCENT">Percent %</option>
            <option value="FIXED">Fixed ₹</option>
          </select>
          <input required type="number" min={1} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <button type="submit" className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Create Coupon</button>
      </form>
    </div>
  );
}

function AdminSupportReviewsView() {
  const [tickets, setTickets] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const load = () => {
    api.get('/admin/support').then((r) => setTickets(r.data.data || []));
    api.get('/admin/reviews').then((r) => setReviews(r.data.data || []));
  };
  useEffect(() => { load(); }, []);

  const sendReply = async (e, ticketId) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    try {
      await api.post(`/support/${ticketId}/messages`, { message: replyText.trim() });
      toast.success('Reply sent');
      setReplyingId(null);
      setReplyText('');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7] mb-4">Support Tickets</h1>
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-mono-num text-[#00E995]">{t.ticket_number} · {t.customer_name}</span>
                <StatusText status={t.status} />
              </div>
              <p className="font-semibold text-[#F2FFF7] text-sm">{t.subject}</p>
              {replyingId === t.id ? (
                <form onSubmit={(e) => sendReply(e, t.id)} className="flex flex-wrap gap-2 pt-1">
                  <input
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Type reply to customer..."
                    aria-label="Reply to customer"
                    className="flex-1 min-w-[200px] px-3 py-1.5 text-xs bg-[#10291D] border border-[#00E995]/30 rounded-lg text-[#F2FFF7]"
                    autoFocus
                  />
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-[#00C878] text-[#04140D] text-xs font-semibold cursor-pointer">Send</button>
                  <button type="button" onClick={() => { setReplyingId(null); setReplyText(''); }} className="px-2 py-1.5 text-xs text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer">Cancel</button>
                </form>
              ) : (
                <div className="flex gap-3 text-xs pt-1">
                  <button type="button" onClick={() => { setReplyingId(t.id); setReplyText(''); }} className="text-[#00E995] hover:underline cursor-pointer">Reply</button>
                  <button type="button" onClick={() => api.patch(`/support/${t.id}/status`, { status: 'RESOLVED' }).then(load)} className="text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer">Mark Resolved</button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-xl font-bold text-[#F2FFF7] mb-3">Review Moderation</h2>
        <div className="space-y-2">
          {reviews.map((r) => (
            <div key={r.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 flex justify-between gap-4 text-sm">
              <div>
                <p className="font-medium text-[#F2FFF7]">{r.product_name} · {r.rating}★</p>
                <p className="text-xs text-[#9CB7A8]">{r.author_name}: {r.comment}</p>
              </div>
              <button
                onClick={() => api.patch(`/admin/reviews/${r.id}`, { status: r.status === 'APPROVED' ? 'HIDDEN' : 'APPROVED' }).then(load)}
                className="text-xs text-[#FFB84D] hover:underline shrink-0 cursor-pointer"
              >
                {r.status === 'APPROVED' ? 'Hide' : 'Restore'}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AdminSettingsView() {
  const [settings, setSettings] = useState(null);
  useEffect(() => { api.get('/admin/settings').then((r) => setSettings(r.data.data)); }, []);
  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put('/admin/settings', settings);
      toast.success('Platform settings saved');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };
  if (!settings) return <p className="text-sm text-[#9CB7A8]">Loading settings…</p>;

  return (
    <form onSubmit={save} className="max-w-2xl p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Platform Settings</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(settings).map(([k, v]) => (
          <div key={k} className={k === 'return_policy' ? 'sm:col-span-2' : ''}>
            <label className="block text-xs text-[#9CB7A8] mb-1 capitalize">{k.replace(/_/g, ' ')}</label>
            <input
              value={v}
              onChange={(e) => setSettings({ ...settings, [k]: e.target.value })}
              className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
            />
          </div>
        ))}
      </div>
      <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save Settings</button>
    </form>
  );
}

function AdminLogsView() {
  const [logs, setLogs] = useState([]);
  useEffect(() => { api.get('/admin/audit-logs').then((r) => setLogs(r.data.data || [])); }, []);
  return (
    <div className="space-y-5">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Admin Activity & Audit Logs</h1>
      <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
        <table className="w-full text-sm">
          <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
            <tr>
              <th className="text-left p-3.5">Time</th>
              <th className="text-left p-3.5">Admin</th>
              <th className="text-left p-3.5">Action</th>
              <th className="text-left p-3.5">Entity</th>
              <th className="text-left p-3.5">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00E995]/10">
            {logs.map((l) => (
              <tr key={l.id}>
                <td className="p-3.5 font-mono-num text-xs text-[#9CB7A8] whitespace-nowrap">{formatDateTime(l.created_at)}</td>
                <td className="p-3.5 text-[#F2FFF7]">{l.admin_username || 'system'}</td>
                <td className="p-3.5 font-mono-num text-xs text-[#00E995]">{l.action}</td>
                <td className="p-3.5 text-xs text-[#9CB7A8]">{l.entity_type} #{l.entity_id}</td>
                <td className="p-3.5 text-xs text-[#9CB7A8]">{l.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function AdminPortal() {
  return (
    <DashboardLayout
      title="Super Admin"
      subtitle="Platform Operations"
      navItems={NAV}
    >
      <Routes>
        <Route index element={<AdminOverview />} />
        <Route path="sellers" element={<AdminSellersView />} />
        <Route path="customers" element={<AdminCustomersView />} />
        <Route path="products" element={<AdminProductsView />} />
        <Route path="orders" element={<AdminOrdersView />} />
        <Route path="payouts" element={<AdminPayoutsView />} />
        <Route path="categories" element={<AdminCategoriesView />} />
        <Route path="coupons" element={<AdminCouponsView />} />
        <Route path="support" element={<AdminSupportReviewsView />} />
        <Route path="settings" element={<AdminSettingsView />} />
        <Route path="logs" element={<AdminLogsView />} />
      </Routes>
    </DashboardLayout>
  );
}
