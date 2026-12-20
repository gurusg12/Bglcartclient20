import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Star, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { ProductImage } from '../../components/common/ProductImage';

export function StoresPage() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/sellers/public')
      .then((res) => setSellers(res.data.data || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-[1280px] mx-auto px-5 py-12">
      <div className="pb-6 border-b border-[#00E995]/15">
        <p className="text-xs font-medium text-[#00E995]">Verified Partners</p>
        <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-1">Independent Storefronts</h1>
        <p className="text-sm text-[#9CB7A8] mt-1.5 max-w-xl">
          Every BGLCart vendor undergoes manual Super Admin review before listing products. Shop directly from individual studio catalogues.
        </p>
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#9CB7A8]">Loading storefronts…</div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sellers.map((s) => (
            <Link
              key={s.id}
              to={`/store/${s.store_slug}`}
              className="group rounded-2xl overflow-hidden bg-[#10291D] border border-[#00E995]/15 hover:border-[#00E995]/40 transition-all flex flex-col"
            >
              <div className="h-36 bg-[#0B1D14] overflow-hidden relative">
                <ProductImage src={s.banner_url || s.logo_url} alt={s.firm_name} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#10291D] via-transparent to-transparent" />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-[#00C878] inline-flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                  <span className="text-xs text-[#9CB7A8] font-mono-num inline-flex items-center gap-1">
                    <Star className="w-3 h-3 text-[#FFB84D]" fill="#FFB84D" /> {Number(s.rating_avg || 0).toFixed(1)}
                  </span>
                </div>
                <h2 className="font-display text-xl font-bold text-[#F2FFF7] mt-2 group-hover:text-[#00E995] transition-colors">
                  {s.firm_name}
                </h2>
                <p className="text-xs text-[#9CB7A8] mt-0.5">{s.business_category} · {s.city}, {s.state}</p>
                <p className="text-sm text-[#9CB7A8] mt-3 line-clamp-2">{s.business_description}</p>
                <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#00E995]/10 text-xs">
                  <span className="font-mono-num text-[#F2FFF7]">{s.product_count} products</span>
                  <span className="text-[#00E995] inline-flex items-center gap-1 font-medium">
                    Visit store <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
