import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../../services/api';
import { ProductCard } from '../../components/products/ProductCard';
import { formatPaise } from '../../utils/format';

export function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [facets, setFacets] = useState({ brands: [], sellers: [] });
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || '');
  const [seller, setSeller] = useState(searchParams.get('seller') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popularity');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [minRating, setMinRating] = useState(searchParams.get('minRating') || '');
  const [inStock, setInStock] = useState(searchParams.get('inStock') === 'true');
  const [discounted, setDiscounted] = useState(searchParams.get('discounted') === 'true');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (q.trim()) params.set('q', q.trim());
        if (category) params.set('category', category);
        if (brand) params.set('brand', brand);
        if (seller) params.set('seller', seller);
        if (sort) params.set('sort', sort);
        if (maxPrice) params.set('maxPrice', maxPrice);
        if (minRating) params.set('minRating', minRating);
        if (inStock) params.set('inStock', 'true');
        if (discounted) params.set('discounted', 'true');
        setSearchParams(params, { replace: true });

        const res = await api.get(`/products?${params.toString()}`);
        setProducts(res.data.data || []);
        setTotal(res.data.meta?.total || 0);
        if (res.data.meta?.facets) setFacets(res.data.meta.facets);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [q, category, brand, seller, sort, maxPrice, minRating, inStock, discounted, setSearchParams]);

  useEffect(() => {
    if (q.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    const t = setTimeout(() => {
      api.get(`/products/suggestions?q=${encodeURIComponent(q.trim())}`)
        .then((res) => setSuggestions(res.data.data || []))
        .catch(() => setSuggestions([]));
    }, 200);
    return () => clearTimeout(t);
  }, [q]);

  const clearFilters = () => {
    setQ('');
    setCategory('');
    setBrand('');
    setSeller('');
    setMaxPrice('');
    setMinRating('');
    setInStock(false);
    setDiscounted(false);
    setSort('popularity');
  };

  return (
    <div className="max-w-[1280px] mx-auto px-5 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#00E995]/15">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7]">Marketplace Catalogue</h1>
          <p className="text-sm text-[#9CB7A8] mt-1 font-mono-num">{total} verified product(s)</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="w-4 h-4 text-[#9CB7A8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={q}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products, brands, or SKU..."
              className="w-full pl-9 pr-8 py-2.5 text-sm bg-[#0B1D14] border border-[#00E995]/20 rounded-lg text-[#F2FFF7] placeholder-[#9CB7A8]/60 focus:outline-none focus:border-[#00E995]"
            />
            {q && (
              <button
                type="button"
                onClick={() => setQ('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9CB7A8] hover:text-[#F2FFF7]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}

            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute left-0 right-0 mt-1.5 z-30 bg-[#0B1D14] border border-[#00E995]/25 rounded-xl overflow-hidden shadow-2xl">
                {suggestions.map((s) => (
                  <Link
                    key={s.id}
                    to={`/product/${s.slug}`}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 hover:bg-[#10291D] text-sm transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[#F2FFF7] truncate">{s.name}</p>
                      <p className="text-xs text-[#9CB7A8] truncate">{s.brand} · {s.category_name}</p>
                    </div>
                    <span className="font-mono-num text-xs text-[#00E995] shrink-0">
                      {formatPaise(s.effective_price_paise)}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="px-3 py-2.5 text-sm bg-[#0B1D14] border border-[#00E995]/20 rounded-lg text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
          >
            <option value="popularity">Sort: Popular</option>
            <option value="newest">Sort: Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filters
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Filter Rail */}
        <aside className={`${filtersOpen ? 'block' : 'hidden'} lg:block lg:col-span-3 space-y-6`}>
          <div className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#F2FFF7]">Filters</h2>
              <button type="button" onClick={clearFilters} className="text-xs text-[#00E995] hover:underline cursor-pointer">
                Reset
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CB7A8] mb-2">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/15 rounded-lg text-[#F2FFF7]"
              >
                <option value="">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.slug}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CB7A8] mb-2">Brand</label>
              <select
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/15 rounded-lg text-[#F2FFF7]"
              >
                <option value="">All Brands</option>
                {facets.brands.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CB7A8] mb-2">Seller</label>
              <select
                value={seller}
                onChange={(e) => setSeller(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/15 rounded-lg text-[#F2FFF7]"
              >
                <option value="">All Verified Stores</option>
                {facets.sellers.map((s) => (
                  <option key={s.id} value={s.store_slug}>{s.firm_name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CB7A8] mb-2">Max Price (₹)</label>
              <input
                type="number"
                min="0"
                value={maxPrice}
                onChange={(e) => setMaxPrice(e.target.value)}
                placeholder="e.g. 20000"
                className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/15 rounded-lg text-[#F2FFF7]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#9CB7A8] mb-2">Minimum Rating</label>
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/15 rounded-lg text-[#F2FFF7]"
              >
                <option value="">Any rating</option>
                <option value="4.5">4.5★ and up</option>
                <option value="4">4.0★ and up</option>
                <option value="3">3.0★ and up</option>
              </select>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#00E995]/10">
              <label className="flex items-center gap-2.5 text-sm text-[#F2FFF7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={inStock}
                  onChange={(e) => setInStock(e.target.checked)}
                  className="accent-[#00C878]"
                />
                In stock only
              </label>
              <label className="flex items-center gap-2.5 text-sm text-[#F2FFF7] cursor-pointer">
                <input
                  type="checkbox"
                  checked={discounted}
                  onChange={(e) => setDiscounted(e.target.checked)}
                  className="accent-[#00C878]"
                />
                Discounted offers
              </label>
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 rounded-xl bg-[#10291D]/60 animate-pulse border border-[#00E995]/10" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="p-16 text-center rounded-2xl bg-[#0B1D14] border border-[#00E995]/15">
              <p className="text-base font-medium text-[#F2FFF7]">No matching products found.</p>
              <p className="text-sm text-[#9CB7A8] mt-1">Try adjusting your search keywords or clearing filters.</p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 px-5 py-2.5 text-xs font-semibold bg-[#00C878] text-[#04140D] rounded-lg hover:bg-[#00E995]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
