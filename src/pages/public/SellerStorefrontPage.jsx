import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ShieldCheck, Star, MapPin } from 'lucide-react';
import { api } from '../../services/api';
import { ProductImage } from '../../components/common/ProductImage';
import { ProductCard } from '../../components/products/ProductCard';
import { formatDate } from '../../utils/format';

export function SellerStorefrontPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get(`/sellers/store/${slug}`)
      .then((res) => setData(res.data.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="max-w-[1280px] mx-auto px-5 py-20 text-center text-sm text-[#9CB7A8]">Loading storefront…</div>;
  if (!data?.seller) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-2xl text-[#F2FFF7]">Storefront unavailable</h1>
        <Link to="/stores" className="mt-4 inline-block text-sm text-[#00E995] hover:underline">Browse all stores</Link>
      </div>
    );
  }

  const { seller, products, reviews } = data;

  return (
    <div>
      <section className="relative border-b border-[#00E995]/15 bg-[#0B1D14]">
        <div className="h-52 sm:h-64 overflow-hidden relative">
          <ProductImage src={seller.banner_url || seller.logo_url} alt={seller.firm_name} />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06130D] via-[#06130D]/60 to-transparent" />
        </div>
        <div className="max-w-[1280px] mx-auto px-5 pb-8 -mt-12 relative z-10 flex flex-col sm:flex-row sm:items-end gap-5">
          <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#10291D] border-2 border-[#00E995]/40 shrink-0">
            <ProductImage src={seller.logo_url} alt={seller.firm_name} />
          </div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#9CB7A8]">
              <span className="text-[#00E995] font-medium inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Verified Seller
              </span>
              <span>·</span>
              <span>{seller.business_category}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3 h-3" /> {seller.city}, {seller.state}
              </span>
              <span>·</span>
              <span className="inline-flex items-center gap-1 font-mono-num text-[#F2FFF7]">
                <Star className="w-3 h-3 text-[#FFB84D]" fill="#FFB84D" /> {Number(seller.rating_avg || 0).toFixed(1)}
              </span>
            </div>
            <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-1">{seller.firm_name}</h1>
            <p className="text-sm text-[#9CB7A8] mt-1 max-w-2xl">{seller.business_description}</p>
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-5 py-12 space-y-12">
        <section>
          <h2 className="font-display text-2xl font-bold text-[#F2FFF7] mb-6">Catalogue ({products.length})</h2>
          {products.length === 0 ? (
            <p className="text-sm text-[#9CB7A8]">No active products listed by this storefront yet.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </section>

        {reviews.length > 0 && (
          <section className="pt-8 border-t border-[#00E995]/15">
            <h2 className="font-display text-xl font-bold text-[#F2FFF7] mb-5">Customer Store Reviews</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((r) => (
                <div key={r.id} className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
                  <div className="flex justify-between text-xs text-[#9CB7A8]">
                    <span className="font-semibold text-[#F2FFF7]">{r.author_name}</span>
                    <span className="font-mono-num">{formatDate(r.created_at)}</span>
                  </div>
                  <p className="text-xs text-[#00C878] mt-1">{r.product_name}</p>
                  <p className="text-sm text-[#9CB7A8] mt-2">{r.comment}</p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
