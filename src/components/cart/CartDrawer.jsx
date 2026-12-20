import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Minus, Plus, Trash2, ArrowRight } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { ProductImage } from '../common/ProductImage';
import { formatPaise } from '../../utils/format';

export function CartDrawer() {
  const { cart, cartOpen, setCartOpen, updateCartQty, removeCartItem } = useStore();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [navigating, setNavigating] = useState(false);

  const handleCheckout = () => {
    setNavigating(true);
    setCartOpen(false);
    if (!isAuthenticated) {
      navigate('/login?next=/checkout');
    } else {
      navigate('/checkout');
    }
    setNavigating(false);
  };

  return (
    <AnimatePresence>
      {cartOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setCartOpen(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 right-0 z-50 h-full w-full max-w-md bg-[#0B1D14] border-l border-[#00E995]/20 flex flex-col"
            aria-label="Shopping bag"
          >
            <div className="px-6 py-4 border-b border-[#00E995]/15 flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-[#F2FFF7]">Your Bag</h2>
                <p className="text-xs text-[#9CB7A8] font-mono-num">{cart.item_count} item(s)</p>
              </div>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="p-2 text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              {cart.items.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-sm text-[#9CB7A8]">Your shopping bag is currently empty.</p>
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      navigate('/shop');
                    }}
                    className="mt-4 px-4 py-2 text-xs font-semibold bg-[#00C878] text-[#04140D] rounded-lg hover:bg-[#00E995] transition-colors cursor-pointer"
                  >
                    Browse Products
                  </button>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div key={item.id} className="flex gap-3.5 pb-4 border-b border-[#00E995]/10">
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#10291D] shrink-0">
                      <ProductImage src={item.primary_image} alt={item.name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#9CB7A8] truncate">{item.seller_name}</p>
                      <p className="text-sm font-medium text-[#F2FFF7] truncate">{item.name}</p>
                      {item.variant_name && (
                        <p className="text-[11px] text-[#00C878]">{item.variant_name}</p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#00E995]/20 rounded-md overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateCartQty(item, item.quantity - 1)}
                            disabled={item.quantity <= 1}
                            className="p-1.5 text-[#9CB7A8] hover:text-[#F2FFF7] disabled:opacity-40 cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono-num text-[#F2FFF7]">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateCartQty(item, item.quantity + 1)}
                            className="p-1.5 text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono-num font-semibold text-[#F2FFF7]">
                            {formatPaise(item.line_total_paise ?? (item.unit_price_paise * item.quantity))}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeCartItem(item)}
                            className="p-1 text-[#9CB7A8] hover:text-[#FF5263] cursor-pointer"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="p-6 border-t border-[#00E995]/15 bg-[#06130D]/90 space-y-3">
                <div className="flex justify-between text-sm text-[#9CB7A8]">
                  <span>Subtotal</span>
                  <span className="font-mono-num text-[#F2FFF7]">{formatPaise(cart.subtotal_paise)}</span>
                </div>
                <div className="flex justify-between text-sm text-[#9CB7A8]">
                  <span>Shipping</span>
                  <span className="font-mono-num text-[#F2FFF7]">
                    {cart.shipping_fee_paise === 0 ? 'Free' : formatPaise(cart.shipping_fee_paise)}
                  </span>
                </div>
                <div className="flex justify-between text-sm text-[#9CB7A8]">
                  <span>Estimated GST ({cart.tax_percent || 12}%)</span>
                  <span className="font-mono-num text-[#F2FFF7]">{formatPaise(cart.tax_paise)}</span>
                </div>
                <div className="pt-2 border-t border-[#00E995]/15 flex justify-between text-base font-semibold text-[#F2FFF7]">
                  <span>Total</span>
                  <span className="font-mono-num text-[#00E995]">{formatPaise(cart.total_paise)}</span>
                </div>
                <button
                  type="button"
                  disabled={navigating}
                  onClick={handleCheckout}
                  className="w-full py-3 px-4 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isAuthenticated ? 'Proceed to Checkout' : 'Sign In to Checkout'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
