import { useCallback, useEffect, useState } from 'react';
import { Link, Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard, Package, Heart, MapPin, Award, Bell,
  LifeBuoy, User, Check, Trash2, ShoppingBag,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';
import { StatusText } from '../../components/common/StatusBadge';
import { ProductImage } from '../../components/common/ProductImage';
import { ORDER_STEPS } from '../../constants/theme';
import { formatDate, formatDateTime, formatPaise, getApiError } from '../../utils/format';

const NAV = [
  { to: '/customer', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/customer/orders', label: 'Orders & Tracking', icon: Package },
  { to: '/customer/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/customer/addresses', label: 'Addresses', icon: MapPin },
  { to: '/customer/rewards', label: 'Rewards & Referrals', icon: Award },
  { to: '/customer/notifications', label: 'Notifications', icon: Bell },
  { to: '/customer/support', label: 'Support', icon: LifeBuoy },
  { to: '/customer/settings', label: 'Profile & Settings', icon: User },
];

function CustomerOverview() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [rewards, setRewards] = useState(null);
  const [recent, setRecent] = useState([]);

  useEffect(() => {
    api.get('/orders/my').then((r) => setOrders(r.data.data || [])).catch(() => {});
    api.get('/rewards/me').then((r) => setRewards(r.data.data)).catch(() => {});
    api.get('/users/recently-viewed').then((r) => setRecent(r.data.data || [])).catch(() => {});
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Welcome, {user?.full_name}</h1>
        <p className="text-sm text-[#9CB7A8] mt-1">Manage your orders, tracking, rewards, and delivery details.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Total Orders</p>
          <p className="font-mono-num text-2xl font-bold text-[#F2FFF7] mt-1">{orders.length}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Reward Points</p>
          <p className="font-mono-num text-2xl font-bold text-[#00E995] mt-1">{rewards?.account?.points_balance ?? 0}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Loyalty Tier</p>
          <p className="font-display text-xl font-bold text-[#F2FFF7] mt-1">{rewards?.account?.tier || 'BRONZE'}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Referral Code</p>
          <p className="font-mono-num text-lg font-bold text-[#00C878] mt-1">{user?.referral_code || '—'}</p>
        </div>
      </div>

      <section className="space-y-3">
        <div className="flex justify-between items-center">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Recent Orders</h2>
          <Link to="/customer/orders" className="text-xs text-[#00E995] hover:underline">View all</Link>
        </div>
        {orders.length === 0 ? (
          <p className="text-sm text-[#9CB7A8] p-6 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-[#00E995]/15 bg-[#0B1D14]">
            <table className="w-full text-sm">
              <thead className="border-b border-[#00E995]/15 text-xs text-[#9CB7A8]">
                <tr>
                  <th className="text-left p-3.5">Order</th>
                  <th className="text-left p-3.5">Date</th>
                  <th className="text-left p-3.5">Status</th>
                  <th className="text-left p-3.5">Payment</th>
                  <th className="text-right p-3.5">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#00E995]/10">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-[#10291D]/60">
                    <td className="p-3.5 font-mono-num text-[#F2FFF7]">{o.order_number}</td>
                    <td className="p-3.5 text-[#9CB7A8] font-mono-num text-xs">{formatDate(o.created_at)}</td>
                    <td className="p-3.5"><StatusText status={o.overall_status} /></td>
                    <td className="p-3.5"><StatusText status={o.payment_status} /></td>
                    <td className="p-3.5 text-right font-mono-num text-[#F2FFF7]">{formatPaise(o.total_paise)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {recent.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Recently Viewed</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {recent.slice(0, 4).map((p) => (
              <Link key={p.id} to={`/product/${p.slug}`} className="p-3 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 hover:border-[#00E995]/40">
                <div className="aspect-[4/3] rounded-lg overflow-hidden mb-2 bg-[#10291D]">
                  <ProductImage src={p.primary_image} alt={p.name} />
                </div>
                <p className="text-xs font-medium text-[#F2FFF7] truncate">{p.name}</p>
                <p className="text-xs font-mono-num text-[#00E995] mt-0.5">{formatPaise(p.discount_price_paise ?? p.price_paise)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function CustomerOrdersView() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    api.get('/orders/my')
      .then((r) => setOrders(r.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    load();
    const id = setInterval(load, 20000);
    return () => clearInterval(id);
  }, [load]);

  const handleCancel = async (orderId) => {
    try {
      await api.post(`/orders/${orderId}/cancel`, { reason: 'Cancelled from customer dashboard' });
      toast.success('Order cancelled and stock restored.');
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) return <p className="text-sm text-[#9CB7A8]">Loading orders…</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Orders & Live Tracking</h1>
      {orders.length === 0 ? (
        <div className="p-10 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 text-center">
          <p className="text-sm text-[#9CB7A8]">You have not placed any orders yet.</p>
          <Link to="/shop" className="mt-4 inline-flex px-4 py-2 rounded-lg bg-[#00C878] text-[#04140D] text-xs font-semibold">Start Shopping</Link>
        </div>
      ) : (
        orders.map((order) => {
          const canCancel = order.suborders?.every((s) => ['PENDING', 'CONFIRMED', 'PROCESSING'].includes(s.status));
          return (
            <div key={order.id} className="rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 overflow-hidden">
              <div className="px-5 py-4 bg-[#10291D]/60 border-b border-[#00E995]/15 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#9CB7A8]">
                  <span className="font-mono-num text-sm font-semibold text-[#F2FFF7]">{order.order_number}</span>
                  <span>·</span>
                  <span className="font-mono-num">{formatDateTime(order.created_at)}</span>
                  <span>·</span>
                  <span>{order.payment_method}</span>
                  <span>·</span>
                  <StatusText status={order.payment_status} />
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono-num text-base font-bold text-[#00E995]">{formatPaise(order.total_paise)}</span>
                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancel(order.id)}
                      className="text-xs text-[#FF5263] hover:underline cursor-pointer"
                    >
                      Cancel Order
                    </button>
                  )}
                </div>
              </div>

              <div className="p-5 space-y-5">
                {order.suborders?.map((sub) => {
                  const stepIdx = ORDER_STEPS.findIndex((st) => st.key === sub.status);
                  const isStopped = ['CANCELLED', 'REJECTED', 'REFUNDED'].includes(sub.status);
                  return (
                    <div key={sub.id} className="p-4 rounded-xl bg-[#06130D] border border-[#00E995]/10 space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div>
                          <Link to={`/store/${sub.seller_slug}`} className="font-semibold text-[#F2FFF7] hover:text-[#00E995]">{sub.seller_name}</Link>
                          <span className="text-[#9CB7A8] ml-2 font-mono-num">{sub.suborder_number}</span>
                        </div>
                        <StatusText status={sub.status} />
                      </div>

                      {!isStopped && (
                        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2 pt-1">
                          {ORDER_STEPS.map((st, idx) => {
                            const done = stepIdx >= idx;
                            return (
                              <div key={st.key} className="flex flex-col gap-1">
                                <div className={`h-1.5 rounded-full ${done ? 'bg-[#00C878]' : 'bg-[#10291D]'}`} />
                                <span className={`text-[10px] leading-tight ${done ? 'text-[#00E995]' : 'text-[#9CB7A8]/60'}`}>
                                  {st.label}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {(sub.delivery_partner || sub.tracking_id) && (
                        <p className="text-xs text-[#9CB7A8]">
                          Courier: <span className="text-[#F2FFF7]">{sub.delivery_partner || 'Assigned soon'}</span>
                          {sub.tracking_id && <> · Tracking ID: <span className="font-mono-num text-[#00E995]">{sub.tracking_id}</span></>}
                        </p>
                      )}

                      <div className="space-y-2">
                        {sub.items?.map((it) => (
                          <div key={it.id} className="flex items-center justify-between gap-3 text-sm">
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-11 h-9 rounded overflow-hidden bg-[#10291D] shrink-0">
                                <ProductImage src={it.product_image} alt={it.product_name} />
                              </div>
                              <div className="min-w-0">
                                <p className="text-[#F2FFF7] truncate">{it.product_name}</p>
                                <p className="text-xs text-[#9CB7A8]">Qty {it.quantity} {it.variant_label ? `· ${it.variant_label}` : ''}</p>
                              </div>
                            </div>
                            <span className="font-mono-num text-[#F2FFF7] shrink-0">{formatPaise(it.line_total_paise)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}

function CustomerWishlistView() {
  const { wishlist, toggleWishlist, addToCart } = useStore();
  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">My Wishlist</h1>
      {wishlist.length === 0 ? (
        <p className="text-sm text-[#9CB7A8] p-8 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">Your wishlist is empty.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {wishlist.map((w) => (
            <div key={w.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 flex flex-col gap-3">
              <div className="aspect-[4/3] rounded-lg overflow-hidden bg-[#10291D]">
                <ProductImage src={w.primary_image} alt={w.name} />
              </div>
              <div>
                <Link to={`/product/${w.slug}`} className="font-semibold text-[#F2FFF7] hover:text-[#00E995]">{w.name}</Link>
                <p className="text-xs text-[#9CB7A8]">{w.seller_name}</p>
                <p className="font-mono-num text-sm font-semibold text-[#00E995] mt-1">{formatPaise(w.effective_price_paise)}</p>
                {w.price_dropped && <p className="text-xs text-[#FFB84D]">Price dropped since saved!</p>}
              </div>
              <div className="mt-auto flex gap-2">
                <button
                  type="button"
                  onClick={() => addToCart({ ...w, id: w.product_id }, 1)}
                  className="flex-1 py-2 text-xs font-semibold bg-[#00C878] text-[#04140D] rounded-lg inline-flex items-center justify-center gap-1 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" /> Move to Bag
                </button>
                <button type="button" onClick={() => toggleWishlist(w.product_id)} className="p-2 border border-[#00E995]/20 rounded-lg text-[#FF5263] cursor-pointer">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomerAddressesView() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ full_name: '', mobile: '', address_line: '', city: '', state: '', pin_code: '', label: 'Home', is_default: false });

  const load = () => api.get('/users/addresses').then((r) => setItems(r.data.data || []));
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/addresses', form);
      toast.success('Address saved');
      setForm({ full_name: '', mobile: '', address_line: '', city: '', state: '', pin_code: '', label: 'Home', is_default: false });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Saved Addresses</h1>
        {items.map((a) => (
          <div key={a.id} className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 flex justify-between gap-4">
            <div className="text-sm">
              <p className="font-semibold text-[#F2FFF7]">{a.full_name} · {a.label} {a.is_default === 1 && <span className="text-[#00E995] text-xs ml-1">Default</span>}</p>
              <p className="text-[#9CB7A8] mt-1">{a.address_line}</p>
              <p className="text-[#9CB7A8]">{a.city}, {a.state} - <span className="font-mono-num">{a.pin_code}</span></p>
              <p className="text-xs font-mono-num text-[#9CB7A8] mt-1">{a.mobile}</p>
            </div>
            <button onClick={() => api.delete(`/users/addresses/${a.id}`).then(load)} className="text-[#FF5263] h-fit p-1 cursor-pointer">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={submit} className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3 h-fit">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Add New Address</h2>
        <input required placeholder="Full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input required placeholder="Mobile number" value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input required placeholder="Address line" value={form.address_line} onChange={(e) => setForm({ ...form, address_line: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <div className="grid grid-cols-2 gap-3">
          <input required placeholder="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input required placeholder="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <input required placeholder="PIN Code" value={form.pin_code} onChange={(e) => setForm({ ...form, pin_code: e.target.value })} className="px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          <input placeholder="Label (Home/Work)" value={form.label} onChange={(e) => setForm({ ...form, label: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <label className="flex items-center gap-2 text-xs text-[#9CB7A8]">
          <input type="checkbox" checked={form.is_default} onChange={(e) => setForm({ ...form, is_default: e.target.checked })} className="accent-[#00C878]" />
          Set as default address
        </label>
        <button type="submit" className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save Address</button>
      </form>
    </div>
  );
}

function CustomerRewardsView() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/rewards/me').then((r) => setData(r.data.data)); }, []);
  if (!data) return <p className="text-sm text-[#9CB7A8]">Loading rewards ledger…</p>;

  return (
    <div className="space-y-6">
      <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Rewards & Referrals</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Available Balance</p>
          <p className="font-mono-num text-3xl font-bold text-[#00E995] mt-1">{data.account.points_balance} pts</p>
          <p className="text-xs text-[#9CB7A8] mt-1">Worth {formatPaise(data.account.points_balance * data.point_value_paise)}</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Current Tier</p>
          <p className="font-display text-2xl font-bold text-[#F2FFF7] mt-1">{data.account.tier}</p>
          <p className="text-xs text-[#9CB7A8] mt-1 font-mono-num">Lifetime earned: {data.account.lifetime_earned} pts</p>
        </div>
        <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
          <p className="text-xs text-[#9CB7A8]">Your Referral Code</p>
          <p className="font-mono-num text-xl font-bold text-[#00C878] mt-1">{data.referral_code}</p>
          <p className="text-xs text-[#9CB7A8] mt-1">Earn {data.referral_bonus_points} pts per invite</p>
        </div>
      </div>

      <div className="rounded-xl bg-[#0B1D14] border border-[#00E995]/15 overflow-hidden">
        <div className="px-5 py-3 border-b border-[#00E995]/15 text-sm font-semibold text-[#F2FFF7]">Points Ledger</div>
        <div className="divide-y divide-[#00E995]/10">
          {data.transactions.length === 0 ? (
            <p className="p-5 text-sm text-[#9CB7A8]">No reward transactions recorded yet.</p>
          ) : data.transactions.map((t) => (
            <div key={t.id} className="px-5 py-3 flex justify-between items-center text-sm">
              <div>
                <p className="text-[#F2FFF7]">{t.description}</p>
                <p className="text-xs text-[#9CB7A8]">{t.type} · {formatDate(t.created_at)}</p>
              </div>
              <span className={`font-mono-num font-semibold ${t.points_delta >= 0 ? 'text-[#00E995]' : 'text-[#FF5263]'}`}>
                {t.points_delta >= 0 ? '+' : ''}{t.points_delta}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CustomerNotificationsView() {
  const [items, setItems] = useState([]);
  const { loadNotificationsCount } = useStore();
  const load = async () => {
    const res = await api.get('/notifications');
    setItems(res.data.data.items || []);
    loadNotificationsCount();
  };
  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Notifications</h1>
        <button onClick={() => api.post('/notifications/read-all').then(load)} className="text-xs text-[#00E995] hover:underline cursor-pointer">
          Mark all read
        </button>
      </div>
      <div className="space-y-3">
        {items.length === 0 ? (
          <p className="text-sm text-[#9CB7A8] p-6 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">No notifications yet.</p>
        ) : items.map((n) => (
          <div key={n.id} className={`p-4 rounded-xl border flex justify-between gap-4 ${n.is_read ? 'bg-[#0B1D14] border-[#00E995]/10 opacity-75' : 'bg-[#10291D] border-[#00E995]/30'}`}>
            <div>
              <p className="text-sm font-semibold text-[#F2FFF7]">{n.title}</p>
              <p className="text-xs text-[#9CB7A8] mt-1">{n.message}</p>
              <p className="text-[11px] font-mono-num text-[#9CB7A8]/70 mt-1">{formatDateTime(n.created_at)}</p>
            </div>
            {!n.is_read && (
              <button onClick={() => api.patch(`/notifications/${n.id}/read`).then(load)} className="text-xs text-[#00E995] h-fit inline-flex items-center gap-1 cursor-pointer">
                <Check className="w-3.5 h-3.5" /> Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function CustomerSupportView() {
  const [tickets, setTickets] = useState([]);
  const [form, setForm] = useState({ subject: '', category: 'ORDER', priority: 'MEDIUM', message: '' });
  const load = () => api.get('/support/my').then((r) => setTickets(r.data.data || []));
  useEffect(() => { load(); }, []);

  const createTicket = async (e) => {
    e.preventDefault();
    try {
      await api.post('/support', form);
      toast.success('Support ticket opened');
      setForm({ subject: '', category: 'ORDER', priority: 'MEDIUM', message: '' });
      load();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-7 space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Support Tickets</h1>
        {tickets.map((t) => (
          <div key={t.id} className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="font-mono-num text-[#00E995]">{t.ticket_number} · {t.category}</span>
              <StatusText status={t.status} />
            </div>
            <p className="font-semibold text-[#F2FFF7] text-sm">{t.subject}</p>
            <div className="space-y-2 border-t border-[#00E995]/10 pt-3">
              {t.messages?.map((m) => (
                <div key={m.id} className="text-xs">
                  <span className="font-semibold text-[#F2FFF7]">{m.sender_name} ({m.sender_role}):</span>{' '}
                  <span className="text-[#9CB7A8]">{m.message}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <form onSubmit={createTicket} className="lg:col-span-5 p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3 h-fit">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Open Support Ticket</h2>
        <input required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <div className="grid grid-cols-2 gap-3">
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]">
            <option value="ORDER">Order</option>
            <option value="RETURN">Return</option>
            <option value="REPLACEMENT">Replacement</option>
            <option value="PAYMENT">Payment</option>
            <option value="GENERAL">General</option>
          </select>
          <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]">
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
        <textarea required rows={4} placeholder="Describe your request..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <button type="submit" className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Submit Ticket</button>
      </form>
    </div>
  );
}

function CustomerSettingsView() {
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState({ full_name: user?.full_name || '', email: user?.email || '', mobile: user?.mobile || '' });
  const [pwd, setPwd] = useState({ current_password: '', new_password: '' });

  const saveProfile = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/profile', profile);
      await refreshUser();
      toast.success('Profile updated');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    try {
      await api.put('/auth/password', pwd);
      setPwd({ current_password: '', new_password: '' });
      toast.success('Password changed');
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <form onSubmit={saveProfile} className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Profile Details</h2>
        <input required value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} placeholder="Full name" className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input value={profile.mobile} onChange={(e) => setProfile({ ...profile, mobile: e.target.value })} placeholder="Mobile" className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="Email" className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Save Changes</button>
      </form>

      <form onSubmit={savePassword} className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
        <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Change Password</h2>
        <input type="password" required value={pwd.current_password} onChange={(e) => setPwd({ ...pwd, current_password: e.target.value })} placeholder="Current password" className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <input type="password" required minLength={6} value={pwd.new_password} onChange={(e) => setPwd({ ...pwd, new_password: e.target.value })} placeholder="New password (min 6 chars)" className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        <button type="submit" className="px-5 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm cursor-pointer">Update Password</button>
      </form>
    </div>
  );
}

export function CustomerPortal() {
  const { user } = useAuth();
  return (
    <DashboardLayout
      title="Customer Account"
      subtitle={user?.mobile || user?.email}
      navItems={NAV}
      headerAction={
        <Link to="/shop" className="px-3.5 py-1.5 rounded-lg bg-[#00C878] text-[#04140D] text-xs font-semibold">
          Continue Shopping
        </Link>
      }
    >
      <Routes>
        <Route index element={<CustomerOverview />} />
        <Route path="orders" element={<CustomerOrdersView />} />
        <Route path="wishlist" element={<CustomerWishlistView />} />
        <Route path="addresses" element={<CustomerAddressesView />} />
        <Route path="rewards" element={<CustomerRewardsView />} />
        <Route path="notifications" element={<CustomerNotificationsView />} />
        <Route path="support" element={<CustomerSupportView />} />
        <Route path="settings" element={<CustomerSettingsView />} />
      </Routes>
    </DashboardLayout>
  );
}
