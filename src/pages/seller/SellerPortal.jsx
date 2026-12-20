import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard, Package, ShoppingCart, Wallet, Tag, Store,
  Trash2, Upload, Plus,
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { StatusText } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';
import { formatDate, formatPaise, getApiError } from '../../utils/format';

const NAV = [
  { to: '/seller', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/seller/products', label: 'Products & Inventory', icon: Package },
  { to: '/seller/orders', label: 'Seller Orders', icon: ShoppingCart },
  { to: '/seller/payouts', label: 'Ledger & Payouts', icon: Wallet },
  { to: '/seller/coupons', label: 'Coupons', icon: Tag },
  { to: '/seller/storefront', label: 'Storefront Profile', icon: Store },
];

function SellerOverview() {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get('/sellers/me/dashboard').then((r) => setData(r.data.data));
  }, []);
  if (!data) return <p className="text-sm text-[#9CB7A8]">Loading seller analytics…</p>;
  const m = data.metrics;
  const chartData = (data.monthlyRevenue || []).map((r) => ({
    month: r.month,
    Gross: Math.round((r.gross_paise || 0) / 100),
    Net: Math.round((r.net_paise || 0) / 100),
  }));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">{data.seller.firm_name}</h1>
          <p className="text-sm text-[#9CB7A8] mt-0.5">
            Verification: <StatusText status={data.seller.verification_status} /> · Commission: <span className="font-mono-num text-[#F2FFF7]">{data.seller.commission_percent}%</span>
          </p>
        </div>
        {data.seller.verification_status === 'APPROVED' && (
          <Link to={`/store/${data.seller.store_slug}`} className="text-xs font-medium text-[#00E995] hover:underline">
            View Public Storefront →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Gross Sales</p>
          <p className="font-mono-num text-2xl font-bold text-[#F2FFF7] mt-1">{formatPaise(m.gross_sales_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Net Earnings</p>
          <p className="font-mono-num text-2xl font-bold text-[#00E995] mt-1">{formatPaise(m.net_earnings_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Available Payout</p>
          <p className="font-mono-num text-2xl font-bold text-[#00C878] mt-1">{formatPaise(m.available_balance_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Low / Out of Stock</p>
          <p className="font-mono-num text-2xl font-bold text-[#FFB84D] mt-1">{(m.low_stock || 0) + (m.out_of_stock || 0)}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7] mb-4">Monthly Sales vs Net Earnings (₹)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,233,149,0.08)" />
                <XAxis dataKey="month" stroke="#9CB7A8" fontSize={12} />
                <YAxis stroke="#9CB7A8" fontSize={12} />
                <Tooltip contentStyle={{ backgroundColor: '#06130D', borderColor: 'rgba(0,233,149,0.3)', color: '#F2FFF7' }} />
                <Bar dataKey="Gross" fill="#376C52" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Net" fill="#00C878" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7] mb-4">Order Breakdown</h2>
          <div className="space-y-3 text-sm">
            {[
              ['Active Products', m.active_products],
              ['Pending Approval', m.pending_approval],
              ['New Orders', m.new_orders],
              ['Accepted / Processing', (m.accepted_orders || 0) + (m.processing_orders || 0)],
              ['Shipped', m.shipped_orders],
              ['Delivered', m.delivered_orders],
              ['Platform Commission', formatPaise(m.commission_paise)],
            ].map(([label, val]) => (
              <div key={label} className="flex justify-between py-2 border-b border-[#00E995]/10">
                <span className="text-[#9CB7A8]">{label}</span>
                <span className="font-mono-num font-semibold text-[#F2FFF7]">{val ?? 0}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SellerProductsView() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    category_id: '', name: '', brand: '', sku: '', description: '',
    price_rupees: '', discount_price_rupees: '', stock_quantity: 10,
    highlights: '', warranty: '1 Year Standard Warranty',
  });
  const [imageFiles, setImageFiles] = useState([]);

  const load = useCallback(() => {
    api.get('/products/seller/mine').then((r) => setProducts(r.data.data || []));
  }, []);

  useEffect(() => {
    load();
    api.get('/categories').then((r) => {
      const list = r.data.data || [];
      setCategories(list);
      if (list[0]) setForm((prev) => ({ ...prev, category_id: prev.category_id || String(list[0].id) }));
    });
  }, [load]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        category_id: Number(form.category_id),
        price_rupees: Number(form.price_rupees),
        discount_price_rupees: form.discount_price_rupees ? Number(form.discount_price_rupees) : null,
        stock_quantity: Number(form.stock_quantity),
      };
      let productId;
      if (editing) {
        const res = await api.put(`/products/${editing.id}`, payload);
        productId = res.data.data.id;
        toast.success('Product updated');
      } else {
        const res = await api.post('/products', payload);
        productId = res.data.data.id;
        toast.success('Product created & submitted for review');
      }

      if (imageFiles.length > 0 && productId) {
        const fd = new FormData();
        Array.from(imageFiles).forEach((f) => fd.append('images', f));
        await api.post(`/products/${productId}/images`, fd);
      }

      setShowForm(false);
      setEditing(null);
      setImageFiles([]);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const startEdit = (p) => {
    setEditing(p);
    setForm({
      category_id: String(p.category_id),
      name: p.name,
      brand: p.brand,
      sku: p.sku,
      description: p.description,
      price_rupees: String(p.price_paise / 100),
      discount_price_rupees: p.discount_price_paise ? String(p.discount_price_paise / 100) : '',
      stock_quantity: p.stock_quantity,
      highlights: (p.highlights || []).join('\n'),
      warranty: p.warranty || '',
    });
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Products & Inventory</h1>
        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowForm((v) => !v);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#00C878] text-[#04140D] text-xs font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSave} className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/20 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <h2 className="sm:col-span-2 font-display text-lg font-semibold text-[#F2FFF7]">
            {editing ? `Edit: ${editing.name}` : 'Create New Product'}
          </h2>
          <input required placeholder="Product Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required placeholder="Brand *" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <select value={form.category_id} onChange={(e) => setForm({ ...form, category_id: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]">
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input required placeholder="SKU *" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required type="number" step="0.01" placeholder="Price (₹) *" value={form.price_rupees} onChange={(e) => setForm({ ...form, price_rupees: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input type="number" step="0.01" placeholder="Discount Price (₹)" value={form.discount_price_rupees} onChange={(e) => setForm({ ...form, discount_price_rupees: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required type="number" min={0} placeholder="Stock Quantity *" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input placeholder="Warranty" value={form.warranty} onChange={(e) => setForm({ ...form, warranty: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <textarea required rows={3} placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <textarea rows={2} placeholder="Highlights (one per line)" value={form.highlights} onChange={(e) => setForm({ ...form, highlights: e.target.value })} className="sm:col-span-2 px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <div className="sm:col-span-2">
            <label className="text-xs text-[#9CB7A8] flex items-center gap-1.5 mb-1"><Upload className="w-3.5 h-3.5" /> Upload Product Images (Multer, max 6)</label>
            <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/avif" onChange={(e) => setImageFiles(e.target.files || [])} className="w-full text-xs text-[#9CB7A8] file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-[#10291D] file:text-[#00E995]" />
          </div>
          <div className="sm:col-span-2 flex gap-3">
            <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save Product</button>
            <button type="button" onClick={() => setShowForm(false)} className="px-4 py-2.5 rounded-lg border border-[#00E995]/20 text-sm text-[#9CB7A8] cursor-pointer">Cancel</button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
            <tr>
              <th className="text-left p-3.5">Product</th>
              <th className="text-left p-3.5">SKU</th>
              <th className="text-right p-3.5">Price</th>
              <th className="text-right p-3.5">Stock</th>
              <th className="text-left p-3.5">Approval</th>
              <th className="text-right p-3.5">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#00E995]/10">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-[#10291D]/60">
                <td className="p-3.5 flex items-center gap-3">
                  <div className="w-12 h-9 rounded overflow-hidden bg-[#10291D] shrink-0">
                    <ProductImage src={p.primary_image} alt={p.name} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[#F2FFF7] font-medium truncate max-w-[240px]">{p.name}</p>
                    <p className="text-xs text-[#9CB7A8]">{p.category_name}</p>
                  </div>
                </td>
                <td className="p-3.5 font-mono-num text-xs text-[#9CB7A8]">{p.sku}</td>
                <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{formatPaise(p.effective_price_paise)}</td>
                <td className={`p-3.5 text-right font-mono-num font-semibold ${p.stock_quantity <= p.low_stock_threshold ? 'text-[#FFB84D]' : 'text-[#00C878]'}`}>{p.stock_quantity}</td>
                <td className="p-3.5"><StatusText status={p.approval_status} /></td>
                <td className="p-3.5 text-right space-x-3">
                  <button type="button" onClick={() => startEdit(p)} className="text-xs text-[#00E995] hover:underline cursor-pointer">Edit</button>
                  <button type="button" onClick={() => api.delete(`/products/${p.id}`).then(load).catch((e) => toast.error(getApiError(e)))} className="text-xs text-[#FF5263] hover:underline cursor-pointer">
                    <Trash2 className="w-3.5 h-3.5 inline" />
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

function SellerOrdersView() {
  const [orders, setOrders] = useState([]);
  const [trackingDraft, setTrackingDraft] = useState({});
  const load = () => api.get('/orders/seller/mine').then((r) => setOrders(r.data.data || []));
  useEffect(() => { load(); }, []);

  const updateStatus = async (subId, status) => {
    try {
      const draft = trackingDraft[subId] || {};
      await api.patch(`/orders/seller/${subId}/status`, {
        status,
        delivery_partner: draft.partner || undefined,
        tracking_id: draft.tracking || undefined,
      });
      toast.success(`Updated to ${status}`);
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Seller Suborders</h1>
      {orders.length === 0 ? (
        <p className="text-sm text-[#9CB7A8] p-6 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">No orders assigned to your storefront yet.</p>
      ) : orders.map((so) => (
        <div key={so.id} className="p-5 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
          <div className="flex flex-wrap justify-between gap-3 pb-3 border-b border-[#00E995]/10 text-xs">
            <div className="space-x-2">
              <span className="font-mono-num text-sm font-semibold text-[#F2FFF7]">{so.suborder_number}</span>
              <span className="text-[#9CB7A8]">· {so.customer_name} ({so.customer_mobile})</span>
              <span className="text-[#9CB7A8]">· {so.shipping_city}, {so.shipping_state}</span>
            </div>
            <div className="flex items-center gap-3">
              <StatusText status={so.status} />
              <span className="font-mono-num font-bold text-[#00E995]">{formatPaise(so.net_earning_paise)} net</span>
            </div>
          </div>

          <div className="space-y-1.5 text-sm">
            {so.items?.map((it) => (
              <div key={it.id} className="flex justify-between">
                <span className="text-[#9CB7A8]">{it.quantity}× {it.product_name} <span className="font-mono-num text-xs">({it.product_sku})</span></span>
                <span className="font-mono-num text-[#F2FFF7]">{formatPaise(it.line_total_paise)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#00E995]/10">
            <input
              placeholder="Delivery Partner"
              defaultValue={so.delivery_partner || ''}
              onChange={(e) => setTrackingDraft((p) => ({ ...p, [so.id]: { ...p[so.id], partner: e.target.value } }))}
              className="px-3 py-1.5 text-xs bg-[#10291D] border border-[#00E995]/20 rounded text-[#F2FFF7]"
            />
            <input
              placeholder="Tracking ID"
              defaultValue={so.tracking_id || ''}
              onChange={(e) => setTrackingDraft((p) => ({ ...p, [so.id]: { ...p[so.id], tracking: e.target.value } }))}
              className="px-3 py-1.5 text-xs font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded text-[#F2FFF7]"
            />
            {['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => updateStatus(so.id, st)}
                className="px-2.5 py-1.5 text-[11px] font-medium bg-[#10291D] border border-[#00E995]/20 text-[#F2FFF7] hover:bg-[#00C878] hover:text-[#04140D] rounded cursor-pointer"
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SellerPayoutsView() {
  const [data, setData] = useState(null);
  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const load = () => api.get('/sellers/me/ledger').then((r) => setData(r.data.data));
  useEffect(() => { load(); }, []);

  const requestPayout = async (e) => {
    e.preventDefault();
    try {
      await api.post('/sellers/me/payouts', { amount_rupees: Number(amount), notes });
      toast.success('Payout request submitted');
      setAmount('');
      setNotes('');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (!data) return <p className="text-sm text-[#9CB7A8]">Loading ledger…</p>;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Request Bank Payout</h2>
          <p className="text-xs text-[#9CB7A8]">
            Current Settled Ledger Balance: <span className="font-mono-num text-base font-bold text-[#00E995] ml-1">{formatPaise(data.balance_paise)}</span>
          </p>
          <form onSubmit={requestPayout} className="space-y-3">
            <input required type="number" min={1} step="0.01" placeholder="Amount in ₹" value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            <input placeholder="Notes (optional)" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            <button type="submit" className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Request Payout</button>
          </form>
        </div>

        <div className="lg:col-span-7 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7] mb-3">Payout History</h2>
          <div className="divide-y divide-[#00E995]/10 text-sm">
            {data.payouts.length === 0 ? <p className="text-[#9CB7A8] py-4">No payouts yet.</p> : data.payouts.map((p) => (
              <div key={p.id} className="py-3 flex justify-between items-center">
                <div>
                  <p className="font-mono-num text-[#F2FFF7] font-semibold">{formatPaise(p.amount_paise)}</p>
                  <p className="text-xs text-[#9CB7A8]">{formatDate(p.requested_at)} {p.bank_reference ? `· ${p.bank_reference}` : ''}</p>
                </div>
                <StatusText status={p.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#00E995]/15 text-sm font-semibold text-[#F2FFF7]">Financial Ledger</div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[#00E995]/10 text-xs text-[#9CB7A8]">
              <tr>
                <th className="text-left p-3.5">Description</th>
                <th className="text-left p-3.5">Type</th>
                <th className="text-left p-3.5">Date</th>
                <th className="text-right p-3.5">Amount</th>
                <th className="text-right p-3.5">Balance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00E995]/10">
              {data.entries.map((e) => (
                <tr key={e.id}>
                  <td className="p-3.5 text-[#F2FFF7]">{e.description}</td>
                  <td className="p-3.5 text-xs text-[#9CB7A8]">{e.entry_type}</td>
                  <td className="p-3.5 text-xs font-mono-num text-[#9CB7A8]">{formatDate(e.created_at)}</td>
                  <td className={`p-3.5 text-right font-mono-num font-semibold ${e.amount_paise >= 0 ? 'text-[#00E995]' : 'text-[#FF5263]'}`}>{formatPaise(e.amount_paise)}</td>
                  <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{formatPaise(e.balance_after_paise)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SellerCouponsView() {
  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState({ code: '', description: '', discount_type: 'PERCENT', discount_value: 10, min_cart_rupees: 1000 });
  const load = () => api.get('/coupons').then((r) => setCoupons(r.data.data || []));
  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      await api.post('/coupons', form);
      toast.success('Coupon created');
      setForm({ code: '', description: '', discount_type: 'PERCENT', discount_value: 10, min_cart_rupees: 1000 });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-7 space-y-3">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Store Coupons</h1>
        {coupons.map((c) => (
          <div key={c.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 flex justify-between items-center">
            <div>
              <p className="font-mono-num font-bold text-[#00E995]">{c.code}</p>
              <p className="text-xs text-[#9CB7A8]">{c.description || c.discount_type} · Used {c.used_count}/{c.usage_limit}</p>
            </div>
            <button onClick={() => api.patch(`/coupons/${c.id}/toggle`).then(load)} className="text-xs text-[#F2FFF7] border border-[#00E995]/20 px-3 py-1 rounded cursor-pointer">
              {c.is_active ? 'Active' : 'Paused'}
            </button>
          </div>
        ))}
      </div>
      <form onSubmit={create} className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3 h-fit">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Create Coupon</h2>
        <input required placeholder="Code (e.g. SORA10)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <div className="grid grid-cols-2 gap-3">
          <select value={form.discount_type} onChange={(e) => setForm({ ...form, discount_type: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]">
            <option value="PERCENT">Percent %</option>
            <option value="FIXED">Fixed ₹</option>
          </select>
          <input required type="number" min={1} value={form.discount_value} onChange={(e) => setForm({ ...form, discount_value: Number(e.target.value) })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <input type="number" min={0} placeholder="Min Cart ₹" value={form.min_cart_rupees} onChange={(e) => setForm({ ...form, min_cart_rupees: Number(e.target.value) })} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <button type="submit" className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Create Coupon</button>
      </form>
    </div>
  );
}

function SellerStorefrontSettings() {
  const [form, setForm] = useState(null);
  useEffect(() => { api.get('/sellers/me/profile').then((r) => setForm(r.data.data)); }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put('/sellers/me/profile', form);
      toast.success('Storefront updated');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const uploadMedia = async (type, file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('type', type);
    fd.append('file', file);
    try {
      const res = await api.post('/sellers/me/media', fd);
      setForm((prev) => ({ ...prev, ...res.data.data }));
      toast.success(`${type} uploaded`);
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (!form) return <p className="text-sm text-[#9CB7A8]">Loading profile…</p>;

  return (
    <form onSubmit={save} className="max-w-2xl p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Storefront Profile & Branding</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <input required value={form.firm_name} onChange={(e) => setForm({ ...form, firm_name: e.target.value })} placeholder="Firm Name" className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input required value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} placeholder="Owner Name" className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input required value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} placeholder="Mobile" className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input value={form.email || ''} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input value={form.city || ''} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="City" className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input value={form.gstin || ''} onChange={(e) => setForm({ ...form, gstin: e.target.value })} placeholder="GSTIN" className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
      </div>
      <textarea rows={3} value={form.business_description || ''} onChange={(e) => setForm({ ...form, business_description: e.target.value })} placeholder="Business description" className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#00E995]/10">
        <label className="text-xs text-[#9CB7A8] space-y-1">
          <span>Upload Logo</span>
          <input type="file" accept="image/*" onChange={(e) => uploadMedia('logo', e.target.files?.[0])} className="block w-full text-xs" />
        </label>
        <label className="text-xs text-[#9CB7A8] space-y-1">
          <span>Upload Banner</span>
          <input type="file" accept="image/*" onChange={(e) => uploadMedia('banner', e.target.files?.[0])} className="block w-full text-xs" />
        </label>
      </div>
      <button type="submit" className="px-6 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save Storefront</button>
    </form>
  );
}

export function SellerPortal() {
  const { user } = useAuth();
  return (
    <DashboardLayout
      title="Seller Console"
      subtitle={user?.firm_name || user?.username}
      navItems={NAV}
      headerAction={
        user?.store_slug ? (
          <Link to={`/store/${user.store_slug}`} className="px-3.5 py-1.5 rounded-lg border border-[#00E995]/30 text-[#00E995] text-xs font-medium">
            Public Store
          </Link>
        ) : null
      }
    >
      <Routes>
        <Route index element={<SellerOverview />} />
        <Route path="products" element={<SellerProductsView />} />
        <Route path="orders" element={<SellerOrdersView />} />
        <Route path="payouts" element={<SellerPayoutsView />} />
        <Route path="coupons" element={<SellerCouponsView />} />
        <Route path="storefront" element={<SellerStorefrontSettings />} />
      </Routes>
    </DashboardLayout>
  );
}
