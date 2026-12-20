import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useStore } from '../../context/StoreContext';

export function SiteHeader() {
  const { user } = useAuth();
  const { cart, setCartOpen } = useStore();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardPath =
    user?.role === 'SUPER_ADMIN'
      ? '/admin'
      : user?.role === 'SELLER'
        ? '/seller'
        : user
          ? '/customer'
          : '/login';

  const primaryLabel = user
    ? user.role === 'SUPER_ADMIN'
      ? 'Admin'
      : user.role === 'SELLER'
        ? 'Seller'
        : 'Account'
    : 'Sign In';

  return (
    <header className="sticky top-0 z-40 bg-[#06130D]/90 backdrop-blur-md border-b border-[#00E995]/15">
      <div className="max-w-[1280px] mx-auto px-5 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <Link to="/" className="shrink-0 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00E995] rounded">
          <BrandLogo />
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9CB7A8]">
          <Link to="/shop" className="hover:text-[#F2FFF7] transition-colors whitespace-nowrap shrink-0">Shop</Link>
          <Link to="/stores" className="hover:text-[#F2FFF7] transition-colors whitespace-nowrap shrink-0">Stores</Link>
          <Link to="/compare" className="hover:text-[#F2FFF7] transition-colors whitespace-nowrap shrink-0">Compare</Link>
          <Link to="/assistant" className="hover:text-[#F2FFF7] transition-colors whitespace-nowrap shrink-0">Assistant</Link>
          <Link to="/sell" className="hover:text-[#F2FFF7] transition-colors whitespace-nowrap shrink-0">Sell</Link>
        </nav>

        {/* Zone 3: Single primary action cluster (Bag trigger + Account/Sign In CTA) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label="Open shopping bag"
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[#F2FFF7] hover:text-[#00E995] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono-num text-xs">{cart.item_count || 0}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate(dashboardPath)}
            className="hidden sm:inline-flex items-center px-4 py-2 text-xs font-semibold tracking-wide bg-[#00C878] text-[#04140D] rounded-lg hover:bg-[#00E995] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {primaryLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2 text-[#9CB7A8] hover:text-[#F2FFF7]"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#00E995]/15 bg-[#0B1D14] px-5 py-4 flex flex-col gap-3 text-sm">
          <Link to="/shop" onClick={() => setMobileOpen(false)} className="text-[#F2FFF7] py-1">Shop</Link>
          <Link to="/stores" onClick={() => setMobileOpen(false)} className="text-[#F2FFF7] py-1">Stores</Link>
          <Link to="/compare" onClick={() => setMobileOpen(false)} className="text-[#F2FFF7] py-1">Compare</Link>
          <Link to="/assistant" onClick={() => setMobileOpen(false)} className="text-[#F2FFF7] py-1">Assistant</Link>
          <Link to="/sell" onClick={() => setMobileOpen(false)} className="text-[#F2FFF7] py-1">Sell on BGLCart</Link>
          <Link
            to={dashboardPath}
            onClick={() => setMobileOpen(false)}
            className="mt-2 inline-flex justify-center px-4 py-2.5 bg-[#00C878] text-[#04140D] font-semibold rounded-lg"
          >
            {primaryLabel}
          </Link>
        </div>
      )}
    </header>
  );
}
