import { useState } from 'react';
import { Sparkles, Send } from 'lucide-react';
import { api } from '../../services/api';
import { ProductCard } from '../../components/products/ProductCard';
import { formatPaise, getApiError } from '../../utils/format';

const QUICK_PROMPTS = [
  'Find a good smartphone under ₹20,000 with a good camera',
  'Wireless audio gear under ₹15,000',
  'Handmade coffee or home linen under ₹6,000',
  'Botanical skincare under ₹3,000',
];

export function AssistantPage() {
  const [prompt, setPrompt] = useState('');
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const runQuery = async (text) => {
    const queryText = text.trim();
    if (!queryText) return;
    setLoading(true);
    setPrompt('');
    try {
      const res = await api.post('/assistant/query', { prompt: queryText });
      setHistory((prev) => [res.data.data, ...prev]);
    } catch (err) {
      setHistory((prev) => [{
        prompt: queryText,
        summary: getApiError(err),
        products: [],
        ai_powered: false,
      }, ...prev]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-5 py-12">
      <div className="max-w-2xl">
        <p className="text-xs font-medium text-[#00E995] inline-flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5" /> Live Catalogue Search Assistant
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F2FFF7] mt-1.5">
          BGLCart Shopping Assistant
        </h1>
        <p className="text-sm text-[#9CB7A8] mt-2 leading-relaxed">
          Every recommendation is grounded strictly in real products, pricing, specifications, and stock from the BGLCart SQLite database—zero invented listings.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runQuery(prompt);
        }}
        className="mt-8 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Example: Find a smartphone under ₹20,000 with OIS camera..."
          className="flex-1 px-4 py-3.5 text-sm bg-[#0B1D14] border border-[#00E995]/25 rounded-xl text-[#F2FFF7] placeholder-[#9CB7A8]/60 focus:outline-none focus:border-[#00E995]"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 cursor-pointer whitespace-nowrap"
        >
          <Send className="w-4 h-4" />
          {loading ? 'Searching…' : 'Find Products'}
        </button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((qp) => (
          <button
            key={qp}
            type="button"
            onClick={() => runQuery(qp)}
            className="px-3 py-1.5 text-xs bg-[#10291D] border border-[#00E995]/15 rounded-lg text-[#9CB7A8] hover:text-[#F2FFF7] hover:border-[#00E995]/40 transition-colors cursor-pointer"
          >
            {qp}
          </button>
        ))}
      </div>

      <div className="mt-10 space-y-10">
        {history.map((entry, idx) => (
          <section key={idx} className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#00E995]/10">
              <p className="text-base font-semibold text-[#F2FFF7]">“{entry.prompt}”</p>
              <span className="text-xs text-[#9CB7A8] font-mono-num">
                {entry.budget_paise ? `Budget ≤ ${formatPaise(entry.budget_paise)}` : 'All budgets'} · {entry.products?.length || 0} match(es)
              </span>
            </div>
            <p className="text-sm text-[#F2FFF7]/90 leading-relaxed">{entry.summary}</p>
            {entry.products?.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {entry.products.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            )}
          </section>
        ))}
      </div>
    </div>
  );
}
