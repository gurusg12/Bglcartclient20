import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CheckCircle2, ShieldCheck } from 'lucide-react';
import { api } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { formatPaise, getApiError } from '../../utils/format';

export function CheckoutPage() {
  const { cart, loadCart } = useStore();
  const { user } = useAuth();
  const [addresses, setAddresses] = useState([]);
  const [rewards, setRewards] = useState(null);

  const [form, setForm] = useState({
    customer_name: user?.full_name || '',
    customer_mobile: user?.mobile || '',
    shipping_address: '',
    shipping_city: '',
    shipping_state: '',
    shipping_pin_code: '',
    order_notes: '',
    payment_method: 'COD',
  });
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [redeemPoints, setRedeemPoints] = useState(0);
  const [placing, setPlacing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    api.get('/users/addresses').then((res) => {
      const list = res.data.data || [];
      setAddresses(list);
      const def = list.find((a) => a.is_default === 1) || list[0];
      if (def) {
        setForm((prev) => ({
          ...prev,
          customer_name: def.full_name,
          customer_mobile: def.mobile,
          shipping_address: def.address_line,
          shipping_city: def.city,
          shipping_state: def.state,
          shipping_pin_code: def.pin_code,
        }));
      }
    }).catch(() => {});
    api.get('/rewards/me').then((res) => setRewards(res.data.data)).catch(() => {});
  }, []);

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      const res = await api.post('/coupons/validate', {
        code: couponInput.trim(),
        subtotal_paise: cart.subtotal_paise,
      });
      setAppliedCoupon(res.data.data);
      toast.success(`Coupon ${res.data.data.code} applied`);
    } catch (err) {
      setAppliedCoupon(null);
      toast.error(getApiError(err));
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const res = await api.post('/orders/checkout', {
        ...form,
        coupon_code: appliedCoupon?.code || '',
        redeem_points: Number(redeemPoints || 0),
      });
      let order = res.data.data;

      // If Razorpay Test Mode selected, execute intent creation + verification flow on backend
      if (form.payment_method === 'RAZORPAY_TEST') {
        const intentRes = await api.post('/payments/create-intent', { order_id: order.id });
        const intent = intentRes.data.data;
        await api.post('/payments/verify', {
          order_id: order.id,
          provider_order_id: intent.provider_order_id,
          provider_payment_id: `pay_test_${Date.now()}`,
          signature: '',
        });
        const refreshed = await api.get(`/orders/${order.id}`);
        order = refreshed.data.data;
      }

      setConfirmedOrder(order);
      await loadCart();
      toast.success(`Order ${order.order_number} placed!`);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setPlacing(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-14">
        <div className="p-8 rounded-2xl bg-[#0B1D14] border border-[#00E995]/25 space-y-6">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-7 h-7 text-[#00E995] shrink-0 mt-0.5" />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#F2FFF7]">Order Confirmed</h1>
              <p className="text-sm text-[#9CB7A8] mt-1">
                Order <span className="font-mono-num text-[#00E995]">{confirmedOrder.order_number}</span> · Payment Status: <span className="text-[#F2FFF7]">{confirmedOrder.payment_status}</span>
              </p>
            </div>
          </div>

          <div className="space-y-3 border-t border-[#00E995]/15 pt-5">
            <h2 className="text-sm font-semibold text-[#F2FFF7]">Multi-Vendor Fulfillment Split</h2>
            {confirmedOrder.suborders?.map((sub) => (
              <div key={sub.id} className="p-4 rounded-xl bg-[#10291D] border border-[#00E995]/15 space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="font-semibold text-[#F2FFF7]">{sub.seller_name} · <span className="font-mono-num text-[#9CB7A8]">{sub.suborder_number}</span></span>
                  <span className="text-[#00E995] font-medium">{sub.status}</span>
                </div>
                {sub.items?.map((it) => (
                  <div key={it.id} className="flex justify-between text-sm text-[#9CB7A8]">
                    <span>{it.quantity}× {it.product_name}</span>
                    <span className="font-mono-num text-[#F2FFF7]">{formatPaise(it.line_total_paise)}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center border-t border-[#00E995]/15 pt-4">
            <span className="text-sm font-semibold text-[#F2FFF7]">Total Paid / Due</span>
            <span className="font-mono-num text-xl font-bold text-[#00E995]">{formatPaise(confirmedOrder.total_paise)}</span>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link to="/customer/orders" className="px-5 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995]">
              Track My Orders
            </Link>
            <Link to="/shop" className="px-5 py-2.5 rounded-lg border border-[#00E995]/25 text-[#F2FFF7] text-sm hover:bg-[#10291D]">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-2xl text-[#F2FFF7]">Your bag is empty</h1>
        <Link to="/shop" className="mt-4 inline-flex px-5 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm">
          Explore Products
        </Link>
      </div>
    );
  }

  const couponDiscount = appliedCoupon?.discount_paise || 0;
  const pointDiscount = Math.min(
    Number(redeemPoints || 0) * (rewards?.point_value_paise || 100),
    Math.round((cart.subtotal_paise - couponDiscount) * ((rewards?.max_redeem_percent || 20) / 100))
  );
  const taxable = Math.max(0, cart.subtotal_paise - couponDiscount - pointDiscount);
  const ship = taxable >= (cart.free_shipping_threshold_paise || 249900) ? 0 : 9900;
  const tax = Math.round(taxable * ((cart.tax_percent || 12) / 100));
  const estTotal = taxable + ship + tax;

  return (
    <div className="max-w-[1200px] mx-auto px-5 py-10">
      <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mb-8">Checkout</h1>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {addresses.length > 0 && (
            <div className="p-5 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3">
              <h2 className="text-sm font-semibold text-[#F2FFF7]">Saved Addresses</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {addresses.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        customer_name: a.full_name,
                        customer_mobile: a.mobile,
                        shipping_address: a.address_line,
                        shipping_city: a.city,
                        shipping_state: a.state,
                        shipping_pin_code: a.pin_code,
                      }))
                    }
                    className="p-3 text-left rounded-xl bg-[#10291D] border border-[#00E995]/15 hover:border-[#00E995]/50 text-xs cursor-pointer"
                  >
                    <p className="font-semibold text-[#F2FFF7]">{a.full_name} · {a.label}</p>
                    <p className="text-[#9CB7A8] mt-1">{a.address_line}, {a.city} - {a.pin_code}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <h2 className="sm:col-span-2 text-base font-semibold text-[#F2FFF7]">Delivery Details</h2>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Full Name *</label>
              <input required value={form.customer_name} onChange={(e) => setForm({ ...form, customer_name: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Mobile *</label>
              <input required value={form.customer_mobile} onChange={(e) => setForm({ ...form, customer_mobile: e.target.value })} className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-[#9CB7A8] mb-1">Street Address *</label>
              <input required value={form.shipping_address} onChange={(e) => setForm({ ...form, shipping_address: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">City *</label>
              <input required value={form.shipping_city} onChange={(e) => setForm({ ...form, shipping_city: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">State *</label>
              <input required value={form.shipping_state} onChange={(e) => setForm({ ...form, shipping_state: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">PIN Code *</label>
              <input required value={form.shipping_pin_code} onChange={(e) => setForm({ ...form, shipping_pin_code: e.target.value })} className="w-full px-3 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Order Notes (optional)</label>
              <input value={form.order_notes} onChange={(e) => setForm({ ...form, order_notes: e.target.value })} className="w-full px-3 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            </div>
          </div>

          <div className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-3">
            <h2 className="text-base font-semibold text-[#F2FFF7]">Payment Method</h2>
            {[
              { id: 'COD', title: 'Cash on Delivery (COD)', desc: 'Pay securely when your package arrives.' },
              { id: 'UPI_TEST', title: 'UPI Instant (Test Mode)', desc: 'Simulated instant settlement with seller ledger credit.' },
              { id: 'RAZORPAY_TEST', title: 'Razorpay Checkout (Test Mode)', desc: 'Prepared gateway architecture with backend verification.' },
            ].map((pm) => (
              <label key={pm.id} className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer ${form.payment_method === pm.id ? 'bg-[#10291D] border-[#00E995]' : 'border-[#00E995]/15 hover:border-[#00E995]/40'}`}>
                <input
                  type="radio"
                  name="payment_method"
                  checked={form.payment_method === pm.id}
                  onChange={() => setForm({ ...form, payment_method: pm.id })}
                  className="mt-1 accent-[#00C878]"
                />
                <div>
                  <p className="text-sm font-medium text-[#F2FFF7]">{pm.title}</p>
                  <p className="text-xs text-[#9CB7A8]">{pm.desc}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/20 space-y-4 lg:sticky lg:top-24">
            <h2 className="text-base font-semibold text-[#F2FFF7]">Order Summary</h2>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {cart.items.map((it) => (
                <div key={it.id} className="flex justify-between gap-3 text-sm">
                  <span className="text-[#9CB7A8] truncate">{it.quantity}× {it.name}</span>
                  <span className="font-mono-num text-[#F2FFF7] shrink-0">{formatPaise(it.line_total_paise)}</span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-[#00E995]/10 flex gap-2">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="Coupon (e.g. BGL10)"
                className="flex-1 px-3 py-2 text-xs font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              />
              <button type="button" onClick={handleApplyCoupon} className="px-3.5 py-2 text-xs font-semibold bg-[#10291D] border border-[#00E995]/30 text-[#00E995] rounded-lg cursor-pointer">
                Apply
              </button>
            </div>

            {rewards?.account?.points_balance >= (rewards?.min_redeem_points || 50) && (
              <div className="p-3 rounded-xl bg-[#10291D] border border-[#00E995]/15 space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#9CB7A8]">Redeem Reward Points</span>
                  <span className="font-mono-num text-[#00E995]">{rewards.account.points_balance} pts available</span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={rewards.account.points_balance}
                  value={redeemPoints}
                  onChange={(e) => setRedeemPoints(Number(e.target.value))}
                  className="w-full px-3 py-1.5 text-xs font-mono-num bg-[#06130D] border border-[#00E995]/20 rounded text-[#F2FFF7]"
                />
              </div>
            )}

            <div className="pt-3 border-t border-[#00E995]/15 space-y-2 text-sm">
              <div className="flex justify-between text-[#9CB7A8]">
                <span>Subtotal</span>
                <span className="font-mono-num text-[#F2FFF7]">{formatPaise(cart.subtotal_paise)}</span>
              </div>
              {couponDiscount > 0 && (
                <div className="flex justify-between text-[#00E995]">
                  <span>Coupon ({appliedCoupon.code})</span>
                  <span className="font-mono-num">−{formatPaise(couponDiscount)}</span>
                </div>
              )}
              {pointDiscount > 0 && (
                <div className="flex justify-between text-[#00E995]">
                  <span>Reward Points</span>
                  <span className="font-mono-num">−{formatPaise(pointDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#9CB7A8]">
                <span>Shipping</span>
                <span className="font-mono-num text-[#F2FFF7]">{ship === 0 ? 'Free' : formatPaise(ship)}</span>
              </div>
              <div className="flex justify-between text-[#9CB7A8]">
                <span>GST ({cart.tax_percent || 12}%)</span>
                <span className="font-mono-num text-[#F2FFF7]">{formatPaise(tax)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#F2FFF7] pt-2 border-t border-[#00E995]/15">
                <span>Estimated Total</span>
                <span className="font-mono-num text-[#00E995]">{formatPaise(estTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full py-3 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 cursor-pointer"
            >
              {placing ? 'Processing Order…' : 'Place Order'}
            </button>

            <p className="text-[11px] text-[#9CB7A8] flex items-center gap-1.5 justify-center">
              <ShieldCheck className="w-3.5 h-3.5 text-[#00C878]" />
              Prices, stock & discounts re-verified on server
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
