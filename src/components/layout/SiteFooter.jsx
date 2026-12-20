import { Link } from 'react-router-dom';
import { BrandLogo } from '../common/BrandLogo';
import { BRAND } from '../../constants/theme';

export function SiteFooter() {
  return (
    <footer className="border-t border-[#00E995]/15 bg-[#06130D] mt-20">
      <div className="max-w-[1280px] mx-auto px-5 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-1">
          <BrandLogo />
          <p className="mt-3 text-xs tracking-[0.14em] text-[#00C878] font-medium">
            {BRAND.tagline}
          </p>
          <p className="mt-4 text-sm text-[#9CB7A8] leading-relaxed">
            Multi-vendor marketplace powered by verified storefronts, atomic order fulfillment, and transparent seller ledgers.
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#F2FFF7] mb-3">Marketplace</h4>
          <ul className="space-y-2.5 text-sm text-[#9CB7A8]">
            <li><Link to="/shop" className="hover:text-[#00E995] transition-colors">All Products</Link></li>
            <li><Link to="/stores" className="hover:text-[#00E995] transition-colors">Verified Stores</Link></li>
            <li><Link to="/compare" className="hover:text-[#00E995] transition-colors">Compare Products</Link></li>
            <li><Link to="/assistant" className="hover:text-[#00E995] transition-colors">AI Shopping Assistant</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#F2FFF7] mb-3">Portals</h4>
          <ul className="space-y-2.5 text-sm text-[#9CB7A8]">
            <li><Link to="/login" className="hover:text-[#00E995] transition-colors">Customer Sign In</Link></li>
            <li><Link to="/register" className="hover:text-[#00E995] transition-colors">Create Account</Link></li>
            <li><Link to="/sell" className="hover:text-[#00E995] transition-colors">Become a Seller</Link></li>
            <li><Link to="/admin/login" className="hover:text-[#00E995] transition-colors">Super Admin Portal</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-[#F2FFF7] mb-3">Information</h4>
          <ul className="space-y-2.5 text-sm text-[#9CB7A8]">
            <li><Link to="/about" className="hover:text-[#00E995] transition-colors">About BGLCart</Link></li>
            <li><Link to="/policies/returns" className="hover:text-[#00E995] transition-colors">Return Policy</Link></li>
            <li><Link to="/policies/privacy" className="hover:text-[#00E995] transition-colors">Privacy Policy</Link></li>
            <li><Link to="/policies/terms" className="hover:text-[#00E995] transition-colors">Terms of Service</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#00E995]/10">
        <div className="max-w-[1280px] mx-auto px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#9CB7A8]">
          <span>© {new Date().getFullYear()} BGLCart. All rights reserved.</span>
          <span>INR paise precision · Verified multi-vendor fulfillment</span>
        </div>
      </div>
    </footer>
  );
}
