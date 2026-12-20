import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, Store } from 'lucide-react';
import { BrandLogo } from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';

export function DashboardLayout({ title, subtitle, navItems, children, headerAction = null }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#06130D] text-[#F2FFF7] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 bg-[#0B1D14] border-r border-[#00E995]/15 sticky top-0 h-screen">
        <div className="px-5 h-16 flex items-center border-b border-[#00E995]/15">
          <Link to="/" className="focus-visible:outline-none">
            <BrandLogo compact />
          </Link>
        </div>

        <div className="px-5 py-4 border-b border-[#00E995]/10">
          <p className="text-xs font-medium text-[#00C878] tracking-wide">{title}</p>
          <p className="mt-0.5 text-sm font-semibold text-[#F2FFF7] truncate">{user?.full_name || user?.username}</p>
          {subtitle && <p className="text-xs text-[#9CB7A8] truncate mt-0.5">{subtitle}</p>}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.end
              ? location.pathname === item.to
              : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-[#00C878]/15 text-[#00E995] border border-[#00E995]/25'
                    : 'text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D]/70 border border-transparent'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-[#00E995]/15 space-y-1">
          <Link
            to="/shop"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#9CB7A8] hover:text-[#F2FFF7] hover:bg-[#10291D]/70 transition-colors"
          >
            <Store className="w-4 h-4 shrink-0" />
            <span>View Storefront</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-[#FF5263] hover:bg-[#FF5263]/10 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/65" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-[#0B1D14] border-r border-[#00E995]/15 flex flex-col h-full">
            <div className="px-5 h-16 flex items-center justify-between border-b border-[#00E995]/15">
              <BrandLogo compact />
              <button onClick={() => setSidebarOpen(false)} className="text-[#9CB7A8] p-1">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.end
                  ? location.pathname === item.to
                  : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active ? 'bg-[#00C878]/15 text-[#00E995]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="p-3 border-t border-[#00E995]/15">
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 text-sm text-[#FF5263]">
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-[#06130D]/90 backdrop-blur-md border-b border-[#00E995]/15 px-5 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-[#9CB7A8] hover:text-[#F2FFF7]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-[#9CB7A8] truncate">{title}</span>
          </div>
          <div className="flex items-center gap-3 shrink-0">{headerAction}</div>
        </header>

        <main className="flex-1 p-5 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
