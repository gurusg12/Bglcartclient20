import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Scale, ShoppingBag, Star, ShieldCheck, Check, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { api } from '../../services/api';
import { useStore } from '../../context/StoreContext';
import { useAuth } from '../../context/AuthContext';
import { ProductImage } from '../../components/common/ProductImage';
import { ProductCard } from '../../components/products/ProductCard';
import { formatDate, formatPaise, getApiError } from '../../utils/format';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { addToCart, toggleWishlist, wishlist, compareIds, toggleCompare } = useStore();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [qty, setQty] = useState(1);

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewFiles, setReviewFiles] = useState([]);
  const [submittingReview, setSubmittingReview] = useState(false);

  const [questionText, setQuestionText] = useState('');

  const loadProduct = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/products/${slug}`);
      const p = res.data.data;
      setProduct(p);
      setActiveImage(p.images?.[0]?.image_url || p.primary_image || '');
      setSelectedVariant(p.variants?.[0] || null);
    } catch {
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    loadProduct();
    window.scrollTo({ top: 0 });
  }, [loadProduct]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please sign in to submit a review.');
    setSubmittingReview(true);
    try {
      const res = await api.post('/reviews', {
        product_id: product.id,
        rating: reviewRating,
        title: reviewTitle,
        comment: reviewComment,
      });
      const reviewId = res.data.data.id;
      if (reviewFiles.length > 0) {
        const fd = new FormData();
        Array.from(reviewFiles).forEach((f) => fd.append('images', f));
        await api.post(`/reviews/${reviewId}/images`, fd);
      }
      toast.success('Verified review submitted!');
      setReviewTitle('');
      setReviewComment('');
      setReviewFiles([]);
      await loadProduct();
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleAskQuestion = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) return toast.error('Please sign in to ask a question.');
    try {
      await api.post(`/products/${product.id}/questions`, { question: questionText });
      toast.success('Question submitted.');
      setQuestionText('');
      loadProduct();
    } catch (err) {
      toast.error(getApiError(err));
    }
  };

  if (loading) {
    return <div className="max-w-[1280px] mx-auto px-5 py-20 text-center text-sm text-[#9CB7A8]">Loading product details…</div>;
  }

  if (!product) {
    return (
      <div className="max-w-[1280px] mx-auto px-5 py-20 text-center">
        <h1 className="font-display text-2xl text-[#F2FFF7]">Product not found</h1>
        <Link to="/shop" className="mt-4 inline-block text-sm text-[#00E995] hover:underline">Return to catalogue</Link>
      </div>
    );
  }

  const isSaved = wishlist.some((w) => w.product_id === product.id);
  const isCompared = compareIds.includes(product.id);
  const unitPricePaise = (product.effective_price_paise ?? product.price_paise) + (selectedVariant?.price_paise_delta || 0);
  const mrpPaise = product.price_paise + (selectedVariant?.price_paise_delta || 0);
  const stockAvail = selectedVariant ? selectedVariant.stock_quantity : product.stock_quantity;

  return (
    <div className="max-w-[1280px] mx-auto px-5 py-10">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#9CB7A8] flex items-center gap-2 mb-6 flex-wrap">
        <Link to="/" className="hover:text-[#F2FFF7]">Home</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category_slug}`} className="hover:text-[#F2FFF7]">{product.category_name}</Link>
        <span>/</span>
        <span className="text-[#F2FFF7]">{product.name}</span>
      </nav>

      {/* Main PDP Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-[#10291D] border border-[#00E995]/15 group">
            <ProductImage
              src={activeImage}
              alt={product.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {product.images.map((img) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImage(img.image_url)}
                  className={`w-24 h-20 rounded-xl overflow-hidden border shrink-0 cursor-pointer transition-colors ${
                    activeImage === img.image_url ? 'border-[#00E995]' : 'border-[#00E995]/15 opacity-70 hover:opacity-100'
                  }`}
                >
                  <ProductImage src={img.image_url} alt={img.alt_text || product.name} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Sticky Purchase Module */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-24 bg-[#0B1D14] border border-[#00E995]/20 rounded-2xl p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#9CB7A8]">
                <span className="text-[#00E995] font-medium">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">SKU {product.sku}</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F2FFF7] mt-1.5 leading-tight">
                {product.name}
              </h1>
              <div className="mt-2.5 flex items-center gap-2.5 text-sm">
                <span className="inline-flex items-center gap-1 font-mono-num text-[#F2FFF7]">
                  <Star className="w-4 h-4 text-[#FFB84D]" fill="#FFB84D" />
                  {Number(product.rating_avg || 0).toFixed(1)}
                </span>
                <span className="text-[#9CB7A8]">{product.review_count || 0} verified review(s)</span>
                <span aria-hidden="true" className="text-[#376C52]">·</span>
                <span className="text-[#9CB7A8] font-mono-num">{product.sold_count || 0} sold</span>
              </div>
            </div>

            <div className="pt-4 border-t border-[#00E995]/15">
              <div className="flex items-baseline gap-3">
                <span className="font-mono-num text-3xl font-bold text-[#F2FFF7]">
                  {formatPaise(unitPricePaise)}
                </span>
                {unitPricePaise < mrpPaise && (
                  <>
                    <span className="font-mono-num text-base text-[#9CB7A8] line-through">
                      {formatPaise(mrpPaise)}
                    </span>
                    <span className="text-xs font-semibold text-[#00E995]">
                      Save {Math.round(((mrpPaise - unitPricePaise) / mrpPaise) * 100)}%
                    </span>
                  </>
                )}
              </div>
              <p className={`text-xs mt-1.5 font-medium ${stockAvail > 0 ? 'text-[#00C878]' : 'text-[#FF5263]'}`}>
                {stockAvail > 0 ? `In stock (${stockAvail} available)` : 'Currently out of stock'}
              </p>
            </div>

            {product.variants?.length > 0 && (
              <div>
                <p className="text-xs font-medium text-[#9CB7A8] mb-2">Select Variant</p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                        selectedVariant?.id === v.id
                          ? 'bg-[#00C878]/15 border-[#00E995] text-[#00E995]'
                          : 'bg-[#10291D] border-[#00E995]/15 text-[#F2FFF7] hover:border-[#00E995]/40'
                      }`}
                    >
                      {v.variant_name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center border border-[#00E995]/20 rounded-lg bg-[#10291D]">
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2.5 text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer">−</button>
                <span className="px-3 font-mono-num text-sm text-[#F2FFF7]">{qty}</span>
                <button type="button" onClick={() => setQty((q) => Math.min(Math.max(1, stockAvail), q + 1))} className="px-3 py-2.5 text-[#9CB7A8] hover:text-[#F2FFF7] cursor-pointer">+</button>
              </div>
              <button
                type="button"
                disabled={stockAvail <= 0}
                onClick={() => addToCart(product, qty, selectedVariant)}
                className="flex-1 py-3 px-5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4" />
                Add to Bag
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                className="py-2.5 rounded-lg border border-[#00E995]/20 text-xs font-medium text-[#F2FFF7] hover:border-[#00E995]/50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Heart className="w-3.5 h-3.5 text-[#00E995]" fill={isSaved ? 'currentColor' : 'none'} />
                {isSaved ? 'Saved' : 'Wishlist'}
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(product.id)}
                className="py-2.5 rounded-lg border border-[#00E995]/20 text-xs font-medium text-[#F2FFF7] hover:border-[#00E995]/50 inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Scale className="w-3.5 h-3.5 text-[#00E995]" />
                {isCompared ? 'Compared' : 'Compare'}
              </button>
            </div>

            <div className="pt-4 border-t border-[#00E995]/15 space-y-2.5 text-xs text-[#9CB7A8]">
              <div className="flex items-center justify-between">
                <span>Sold by</span>
                <Link to={`/store/${product.seller_slug}`} className="text-[#00E995] font-medium hover:underline inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {product.seller_name}
                </Link>
              </div>
              <div className="flex items-center justify-between">
                <span>Warranty</span>
                <span className="text-[#F2FFF7]">{product.warranty}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Returns</span>
                <span className="text-[#F2FFF7]">{product.return_policy}</span>
              </div>
              <div className="flex items-center gap-2 text-[#00C878] pt-1">
                <Truck className="w-4 h-4" />
                <span>Free delivery on eligible orders above ₹2,499</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Details, Highlights & Specifications */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#00E995]/15 pt-10">
        <div className="lg:col-span-7 space-y-8">
          <div>
            <h2 className="font-display text-xl font-bold text-[#F2FFF7] mb-3">Overview</h2>
            <p className="text-sm text-[#9CB7A8] leading-relaxed whitespace-pre-line">{product.description}</p>
          </div>

          {product.highlights?.length > 0 && (
            <div>
              <h3 className="font-display text-lg font-semibold text-[#F2FFF7] mb-3">Key Highlights</h3>
              <ul className="space-y-2">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-[#F2FFF7]">
                    <Check className="w-4 h-4 text-[#00E995] shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <h2 className="font-display text-xl font-bold text-[#F2FFF7] mb-3">Specifications</h2>
          <div className="bg-[#0B1D14] border border-[#00E995]/15 rounded-xl divide-y divide-[#00E995]/10">
            {Object.entries(product.specifications || {}).map(([k, v]) => (
              <div key={k} className="px-4 py-3 flex justify-between gap-4 text-sm">
                <span className="text-[#9CB7A8]">{k}</span>
                <span className="text-[#F2FFF7] font-medium text-right">{String(v)}</span>
              </div>
            ))}
            {product.dimensions && (
              <div className="px-4 py-3 flex justify-between gap-4 text-sm">
                <span className="text-[#9CB7A8]">Dimensions</span>
                <span className="text-[#F2FFF7] font-medium">{product.dimensions}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Reviews & Q&A */}
      <div className="mt-14 grid grid-cols-1 lg:grid-cols-12 gap-10 border-t border-[#00E995]/15 pt-10">
        <div className="lg:col-span-7 space-y-5">
          <h2 className="font-display text-xl font-bold text-[#F2FFF7]">Customer Reviews ({product.reviews?.length || 0})</h2>
          {product.reviews?.length === 0 ? (
            <p className="text-sm text-[#9CB7A8]">No reviews yet. Customers with a delivered purchase can share verified feedback.</p>
          ) : (
            <div className="space-y-4">
              {product.reviews.map((r) => (
                <article key={r.id} className="p-5 rounded-xl bg-[#0B1D14] border border-[#00E995]/15">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-[#9CB7A8]">
                      <span className="text-sm font-semibold text-[#F2FFF7]">{r.author_name}</span>
                      {r.verified_purchase === 1 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#00C878] font-medium">Verified Purchase</span>
                        </>
                      )}
                    </div>
                    <span className="text-xs text-[#9CB7A8] font-mono-num">{formatDate(r.created_at)}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-0.5 text-[#FFB84D]">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} className="w-3.5 h-3.5" fill="#FFB84D" />
                    ))}
                  </div>
                  {r.title && <p className="mt-2 text-sm font-semibold text-[#F2FFF7]">{r.title}</p>}
                  <p className="mt-1 text-sm text-[#9CB7A8]">{r.comment}</p>
                  {r.images?.length > 0 && (
                    <div className="mt-3 flex gap-2">
                      {r.images.map((im) => (
                        <div key={im.id} className="w-16 h-16 rounded-lg overflow-hidden border border-[#00E995]/15">
                          <ProductImage src={im.image_url} alt="Review upload" />
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {/* Product Q&A */}
          <div className="pt-6 border-t border-[#00E995]/10 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F2FFF7]">Questions & Answers</h3>
            <form onSubmit={handleAskQuestion} className="flex gap-2">
              <input
                type="text"
                required
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Ask the seller about specs, sizing, or warranty…"
                className="flex-1 px-3.5 py-2.5 text-sm bg-[#0B1D14] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              />
              <button type="submit" className="px-4 py-2.5 text-xs font-semibold bg-[#10291D] border border-[#00E995]/30 text-[#00E995] rounded-lg hover:bg-[#00C878] hover:text-[#04140D] cursor-pointer">
                Ask
              </button>
            </form>
            {product.questions?.map((q) => (
              <div key={q.id} className="p-4 rounded-xl bg-[#0B1D14] border border-[#00E995]/10 text-sm">
                <p className="text-[#F2FFF7] font-medium">Q: {q.question}</p>
                <p className="text-xs text-[#9CB7A8] mt-1">Asked by {q.asked_by} · {formatDate(q.created_at)}</p>
                {q.answer && <p className="mt-2 text-[#00E995]">A: {q.answer}</p>}
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <form onSubmit={handleSubmitReview} className="p-6 rounded-2xl bg-[#0B1D14] border border-[#00E995]/15 space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F2FFF7]">Write a Verified Review</h3>
            <p className="text-xs text-[#9CB7A8]">Verified reviews require a delivered order for this item and earn reward points.</p>
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Rating</label>
              <select
                value={reviewRating}
                onChange={(e) => setReviewRating(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              >
                <option value={5}>5 — Excellent</option>
                <option value={4}>4 — Good</option>
                <option value={3}>3 — Average</option>
                <option value={2}>2 — Fair</option>
                <option value={1}>1 — Poor</option>
              </select>
            </div>
            <input
              type="text"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              placeholder="Headline (optional)"
              className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
            />
            <textarea
              required
              rows={3}
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Share build quality, usability, and delivery experience..."
              className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
            />
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Review Photos (optional, up to 3)</label>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={(e) => setReviewFiles(e.target.files || [])}
                className="w-full text-xs text-[#9CB7A8] file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:bg-[#10291D] file:text-[#00E995]"
              />
            </div>
            <button
              type="submit"
              disabled={submittingReview}
              className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 cursor-pointer"
            >
              {submittingReview ? 'Submitting…' : 'Submit Review'}
            </button>
          </form>
        </div>
      </div>

      {/* Related Products */}
      {product.related?.length > 0 && (
        <section className="mt-16 pt-10 border-t border-[#00E995]/15">
          <h2 className="font-display text-2xl font-bold text-[#F2FFF7] mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {product.related.map((rp) => (
              <ProductCard key={rp.id} product={rp} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
