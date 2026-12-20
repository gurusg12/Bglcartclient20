import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { api } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { ProductImage } from '../../components/common/ProductImage';
import { formatPaise } from '../../utils/format';

export function ComparePage() {
  const { compareIds, toggleCompare, clearCompare, addToCart } = useStore();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (compareIds.length === 0) {
      setProducts([]);
      return;
    }
    setLoading(true);
    api.get(`/compare?ids=${compareIds.join(',')}`)
      .then((res) => setProducts(res.data.data || []))
      .finally(() => setLoading(false));
  }, [compareIds]);

  const specKeys = Array.from(
    new Set(products.flatMap((p) => Object.keys(p.specifications || {})))
  );

  return (
    <div className="max-w-[1280px] mx-auto px-5 py-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#00E995]/15">
        <div>
          <p className="text-xs font-medium text-[#00E995]">Specification Matrix</p>
          <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-1">Compare Products</h1>
        </div>
        {products.length > 0 && (
          <button type="button" onClick={clearCompare} className="text-xs font-medium text-[#FF5263] hover:underline cursor-pointer">
            Clear All
          </button>
        )}
      </div>

      {loading ? (
        <div className="py-16 text-center text-sm text-[#9CB7A8]">Loading comparison…</div>
      ) : products.length === 0 ? (
        <div className="mt-8 p-14 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 text-center">
          <p className="text-base font-medium text-[#F2FFF7]">No products selected for comparison.</p>
          <p className="text-sm text-[#9CB7A8] mt-1">Tap the compare icon on any product card to evaluate up to 4 items side by side.</p>
          <Link to="/shop" className="mt-5 inline-flex px-5 py-2.5 text-xs font-semibold bg-[#00C878] text-[#04140D] rounded-lg hover:bg-[#00E995]">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#00E995]/15 bg-[#0B1D14]">
          <table className="w-full min-w-[680px] text-sm">
            <thead>
              <tr className="border-b border-[#00E995]/15">
                <th className="text-left p-4 text-xs font-medium text-[#9CB7A8] w-44">Product</th>
                {products.map((p) => (
                  <th key={p.id} className="p-4 text-left align-top border-l border-[#00E995]/10">
                    <div className="aspect-[4/3] w-full max-w-[200px] rounded-xl overflow-hidden bg-[#10291D] mb-3">
                      <ProductImage src={p.primary_image} alt={p.name} />
                    </div>
                    <Link to={`/product/${p.slug}`} className="font-semibold text-[#F2FFF7] hover:text-[#00E995] block">
                      {p.name}
                    </Link>
                    <p className="text-xs text-[#9CB7A8] mt-0.5">{p.brand} · {p.seller_name}</p>
                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#00C878] text-[#04140D] rounded-lg cursor-pointer"
                      >
                        <ShoppingBag className="w-3 h-3" /> Add
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleCompare(p.id)}
                        className="p-1.5 text-[#9CB7A8] hover:text-[#FF5263] cursor-pointer"
                        aria-label="Remove from compare"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#00E995]/10">
              <tr>
                <td className="p-4 text-[#9CB7A8]">Price</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 font-mono-num font-semibold text-[#00E995] border-l border-[#00E995]/10">
                    {formatPaise(p.effective_price_paise)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-[#9CB7A8]">MRP</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 font-mono-num text-[#9CB7A8] border-l border-[#00E995]/10">
                    {formatPaise(p.price_paise)}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-[#9CB7A8]">Rating</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 font-mono-num text-[#F2FFF7] border-l border-[#00E995]/10">
                    {Number(p.rating_avg || 0).toFixed(1)} ★ ({p.review_count})
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-[#9CB7A8]">Availability</td>
                {products.map((p) => (
                  <td key={p.id} className={`p-4 border-l border-[#00E995]/10 ${p.stock_quantity > 0 ? 'text-[#00C878]' : 'text-[#FF5263]'}`}>
                    {p.stock_quantity > 0 ? `In stock (${p.stock_quantity})` : 'Out of stock'}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-4 text-[#9CB7A8]">Warranty</td>
                {products.map((p) => (
                  <td key={p.id} className="p-4 text-[#F2FFF7] border-l border-[#00E995]/10">{p.warranty}</td>
                ))}
              </tr>
              {specKeys.map((key) => (
                <tr key={key}>
                  <td className="p-4 text-[#9CB7A8]">{key}</td>
                  {products.map((p) => (
                    <td key={p.id} className="p-4 text-[#F2FFF7] border-l border-[#00E995]/10">
                      {p.specifications?.[key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
