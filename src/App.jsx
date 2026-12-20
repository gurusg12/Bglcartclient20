import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { StoreProvider } from './context/StoreContext';
import { PublicLayout } from './layouts/PublicLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

import { HomePage } from './pages/public/HomePage';
import { ShopPage } from './pages/public/ShopPage';
import { ProductDetailPage } from './pages/public/ProductDetailPage';
import { StoresPage } from './pages/public/StoresPage';
import { SellerStorefrontPage } from './pages/public/SellerStorefrontPage';
import { ComparePage } from './pages/public/ComparePage';
import { AssistantPage } from './pages/public/AssistantPage';
import { InfoPage } from './pages/public/InfoPage';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { SellPage } from './pages/auth/SellPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { CustomerPortal } from './pages/customer/CustomerPortal';
import { SellerPortal } from './pages/seller/SellerPortal';
import { AdminPortal } from './pages/admin/AdminPortal';
import { NotFoundPage } from './pages/errors/NotFoundPage';

const POLICY_COPY = {
  about: {
    kicker: 'Marketplace Architecture',
    title: 'About BGLCart',
    sections: [
      { heading: 'Multi-Vendor by Design', body: 'BGLCart connects verified independent studios directly with shoppers through a single unified checkout that splits fulfillment into seller-specific suborders.' },
      { heading: 'Precision Ledger Accounting', body: 'Every product price, commission debit, discount, shipping fee, tax, and payout balance is stored and calculated in integer paise (INR) inside a relational SQLite database.' },
    ],
  },
  returns: {
    kicker: 'Buyer Protection',
    title: 'Return & Replacement Policy',
    sections: [
      { heading: '7-Day Window', body: 'Eligible items may be cancelled before packing or requested for replacement within 7 days of delivery in original packaging.' },
      { heading: 'Atomic Stock & Refunds', body: 'Cancelled orders automatically restore seller inventory and reverse ledger credits inside SQLite transactions.' },
    ],
  },
  privacy: {
    kicker: 'Data Stewardship',
    title: 'Privacy Policy',
    sections: [
      { heading: 'Minimal Data Storage', body: 'BGLCart stores only required account, order fulfillment, and ledger records. Payment card numbers and CVV codes are never stored.' },
      { heading: 'Role Isolation', body: 'Strict backend authorization guarantees sellers can only access their assigned suborders and customers can only view their own orders.' },
    ],
  },
  terms: {
    kicker: 'Platform Governance',
    title: 'Terms of Service',
    sections: [
      { heading: 'Verified Listings', body: 'All seller applications and new product listings undergo Super Admin moderation prior to public activation.' },
      { heading: 'Transparent Commission', body: 'Platform commissions are applied per seller suborder and logged visibly inside each seller’s financial ledger.' },
    ],
  },
};

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <StoreProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Storefront Routes */}
              <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
              <Route path="/shop" element={<PublicLayout><ShopPage /></PublicLayout>} />
              <Route path="/categories" element={<PublicLayout><ShopPage /></PublicLayout>} />
              <Route path="/product/:slug" element={<PublicLayout><ProductDetailPage /></PublicLayout>} />
              <Route path="/stores" element={<PublicLayout><StoresPage /></PublicLayout>} />
              <Route path="/store/:slug" element={<PublicLayout><SellerStorefrontPage /></PublicLayout>} />
              <Route path="/compare" element={<PublicLayout><ComparePage /></PublicLayout>} />
              <Route path="/assistant" element={<PublicLayout><AssistantPage /></PublicLayout>} />
              <Route path="/about" element={<PublicLayout><InfoPage {...POLICY_COPY.about} /></PublicLayout>} />
              <Route path="/policies/returns" element={<PublicLayout><InfoPage {...POLICY_COPY.returns} /></PublicLayout>} />
              <Route path="/policies/privacy" element={<PublicLayout><InfoPage {...POLICY_COPY.privacy} /></PublicLayout>} />
              <Route path="/policies/terms" element={<PublicLayout><InfoPage {...POLICY_COPY.terms} /></PublicLayout>} />

              {/* Auth Routes */}
              <Route path="/login" element={<PublicLayout><LoginPage defaultRole="CUSTOMER" /></PublicLayout>} />
              <Route path="/admin/login" element={<PublicLayout><LoginPage defaultRole="SUPER_ADMIN" /></PublicLayout>} />
              <Route path="/register" element={<PublicLayout><RegisterPage /></PublicLayout>} />
              <Route path="/sell" element={<PublicLayout><SellPage /></PublicLayout>} />

              {/* Checkout (requires authentication) */}
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'SELLER', 'SUPER_ADMIN']}>
                    <PublicLayout><CheckoutPage /></PublicLayout>
                  </ProtectedRoute>
                }
              />

              {/* Independent Role Dashboards */}
              <Route
                path="/customer/*"
                element={
                  <ProtectedRoute allowedRoles={['CUSTOMER', 'SELLER', 'SUPER_ADMIN']}>
                    <CustomerPortal />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/seller/*"
                element={
                  <ProtectedRoute allowedRoles={['SELLER']}>
                    <SellerPortal />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/*"
                element={
                  <ProtectedRoute allowedRoles={['SUPER_ADMIN']}>
                    <AdminPortal />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<PublicLayout><NotFoundPage /></PublicLayout>} />
            </Routes>
          </BrowserRouter>

          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#0B1D14',
                color: '#F2FFF7',
                border: '1px solid rgba(0,233,149,0.28)',
                fontSize: '13px',
              },
            }}
          />
        </StoreProvider>
      </AuthProvider>
    </MotionConfig>
  );
}
