import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Truck, Layers, Sparkles } from 'lucide-react';
import { api } from '../../services/api';
import { ProductCard } from '../../components/products/ProductCard';
import { ProductImage } from '../../components/common/ProductImage';
import { BRAND } from '../../constants/theme';
import { formatPaise } from '../../utils/format';

export function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [categories, setCategories] = useState([]);
  const [flashSales, setFlashSales] = useState([]);
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [prodRes, catRes, flashRes, sellerRes] = await Promise.all([
          api.get('/products?featured=true&limit=6'),
          api.get('/categories'),
          api.get('/products/flash-sales'),
          api.get('/sellers/public'),
        ]);
        setFeatured(prodRes.data.data || []);
        setCategories(catRes.data.data || []);
        setFlashSales(flashRes.data.data || []);
        setSellers(sellerRes.data.data || []);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const activeFlash = flashSales[0];

  return (
    <div>
      {/* 1. Cinematic Hero */}
      <section className="bgl-hero-gradient border-b border-[#00E995]/15">
        <div className="max-w-[1280px] mx-auto px-5 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-6 flex flex-col justify-center"
            >
              <p className="text-xs font-medium tracking-[0.2em] text-[#00E995] mb-4">
                {BRAND.tagline}
              </p>
              <h1
                className="font-display font-bold text-[#F2FFF7] leading-[1.08] tracking-tight max-w-xl"
                style={{ fontSize: 'clamp(2.35rem, 4.4vw, 3.85rem)', textWrap: 'balance' }}
              >
                Verified multi-vendor commerce, built for permanence.
              </h1>
              <p className="mt-5 text-base text-[#9CB7A8] leading-relaxed max-w-lg">
                Shop precision audio, stoneware craft, linen textiles, and modern mobile hardware directly from verified independent sellers with atomic order tracking and INR paise precision.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] transition-colors whitespace-nowrap"
                >
                  Explore Catalogue
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/sell"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#00E995]/30 text-[#F2FFF7] font-medium text-sm hover:border-[#00E995] hover:bg-[#10291D] transition-colors whitespace-nowrap"
                >
                  Open a Storefront
                </Link>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.08 }}
              className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#00E995]/20 bgl-emerald-glow min-h-[300px] lg:min-h-[420px]"
            >
              <ProductImage
                src="/assets/images/hero_bglcart_showcase_1797757491687.jpg"
                alt="BGLCart curated multi-vendor collection"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#06130D]/80 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#00E995] font-medium">Featured Vault Edit</p>
                  <p className="font-display text-lg font-semibold text-[#F2FFF7]">Direct from {sellers.length || 3} Verified Studios</p>
                </div>
                <Link
                  to="/stores"
                  className="text-xs font-medium text-[#F2FFF7] underline underline-offset-4 hover:text-[#00E995] whitespace-nowrap"
                >
                  View Stores
                </Link>
              </div>
            </motion.div>
          </div>

          {/* 4-Column Full-Width Marketplace Pillars below Hero */}
          <div className="mt-12 pt-8 border-t border-[#00E995]/15 grid grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#00C878] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#F2FFF7]">Verified Sellers</p>
                <p className="text-xs text-[#9CB7A8] mt-0.5">Admin-approved storefronts & products</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Layers className="w-5 h-5 text-[#00C878] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#F2FFF7]">Split Multi-Vendor Orders</p>
                <p className="text-xs text-[#9CB7A8] mt-0.5">Independent suborders per studio</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Truck className="w-5 h-5 text-[#00C878] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#F2FFF7]">Live Status Tracking</p>
                <p className="text-xs text-[#9CB7A8] mt-0.5">Free shipping over ₹2,499</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Sparkles className="w-5 h-5 text-[#00C878] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-semibold text-[#F2FFF7]">Emerald Rewards</p>
                <p className="text-xs text-[#9CB7A8] mt-0.5">Earn & redeem loyalty points</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Collection Grid */}
      <section className="max-w-[1280px] mx-auto px-5 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-medium text-[#00C878]">Curated Selection</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#F2FFF7] mt-1">
              Featured Products
            </h2>
          </div>
          <Link to="/shop" className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00E995] hover:underline whitespace-nowrap">
            View all products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-80 rounded-xl bg-[#10291D]/60 animate-pulse border border-[#00E995]/10" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      {/* 3. Active Flash Sale & Categories Split */}
      <section className="max-w-[1280px] mx-auto px-5 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {activeFlash && (
          <div className="lg:col-span-5 bg-[#0B1D14] border border-[#00E995]/20 rounded-2xl p-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#FFB84D]">Limited Time Event</p>
              <h3 className="font-display text-2xl font-bold text-[#F2FFF7] mt-1">{activeFlash.title}</h3>
              <p className="text-sm text-[#9CB7A8] mt-2">
                Verified seller markdowns active right now. Use code <span className="font-mono-num text-[#00E995]">BGL10</span> at checkout for extra savings.
              </p>
            </div>
            <div className="mt-6 space-y-3">
              {activeFlash.products?.slice(0, 2).map((fp) => (
                <Link
                  key={fp.id}
                  to={`/product/${fp.slug}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-[#10291D] border border-[#00E995]/10 hover:border-[#00E995]/35 transition-colors"
                >
                  <div className="w-16 h-12 rounded-lg overflow-hidden bg-[#06130D] shrink-0">
                    <ProductImage src={fp.primary_image} alt={fp.name} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#F2FFF7] truncate">{fp.name}</p>
                    <p className="text-xs text-[#9CB7A8]">{fp.seller_name}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono-num text-sm font-semibold text-[#00E995]">{formatPaise(fp.sale_price_paise)}</p>
                    <p className="font-mono-num text-[11px] text-[#9CB7A8] line-through">{formatPaise(fp.price_paise)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className={activeFlash ? 'lg:col-span-7' : 'lg:col-span-12'}>
          <h3 className="font-display text-2xl font-bold text-[#F2FFF7] mb-5">Shop by Department</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/shop?category=${cat.slug}`}
                className="p-5 rounded-xl bg-[#10291D] border border-[#00E995]/15 hover:border-[#00E995]/40 transition-colors flex flex-col justify-between"
              >
                <div>
                  <p className="text-base font-semibold text-[#F2FFF7]">{cat.name}</p>
                  <p className="text-xs text-[#9CB7A8] mt-1 line-clamp-2">{cat.description}</p>
                </div>
                <p className="mt-4 text-xs font-mono-num text-[#00C878]">{cat.product_count} verified products</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Assistant & Seller Callout */}
      <section className="max-w-[1280px] mx-auto px-5 py-14">
        <div className="rounded-2xl bg-[#0B1D14] border border-[#00E995]/20 p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#00E995]">Smart Discovery</p>
            <h3 className="font-display text-2xl font-bold text-[#F2FFF7] mt-1">
              Ask the BGLCart Shopping Assistant
            </h3>
            <p className="text-sm text-[#9CB7A8] mt-2">
              Describe what you need—like “Find a smartphone under ₹20,000 with a good camera”—and compare real verified products directly from our SQLite catalogue.
            </p>
          </div>
          <Link
            to="/assistant"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] transition-colors whitespace-nowrap shrink-0"
          >
            Launch Assistant
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
