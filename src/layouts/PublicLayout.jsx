import { SiteHeader } from '../components/layout/SiteHeader';
import { SiteFooter } from '../components/layout/SiteFooter';
import { CartDrawer } from '../components/cart/CartDrawer';

export function PublicLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#06130D] text-[#F2FFF7]">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <CartDrawer />
    </div>
  );
}
