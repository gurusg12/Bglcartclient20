import { Link } from 'react-router-dom';
import { Heart, Scale, ShoppingBag, Star } from 'lucide-react';
import { motion } from 'framer-motion';
import { ProductImage } from '../common/ProductImage';
import { useStore } from '../../context/StoreContext';
import { formatPaise } from '../../utils/format';

export function ProductCard({ product }) {
  const { addToCart, toggleWishlist, wishlist, compareIds, toggleCompare } = useStore();
  const isSaved = wishlist.some((w) => w.product_id === product.id);
  const isCompared = compareIds.includes(product.id);
  const effectivePaise = product.effective_price_paise ?? product.discount_price_paise ?? product.price_paise;
  const hasDiscount = effectivePaise < product.price_paise;

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="group flex flex-col bg-[#10291D] border border-[#00E995]/15 rounded-xl overflow-hidden hover:border-[#00E995]/35 transition-all duration-200 hover:-translate-y-0.5"
    >
      <div className="relative aspect-[4/3] bg-[#0B1D14] overflow-hidden">
        <Link to={`/product/${product.slug}`} className="block w-full h-full">
          <ProductImage
            src={product.primary_image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="absolute top-3 right-3 flex flex-col gap-1.5 opacity-95">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isSaved ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`w-8 h-8 rounded-lg flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#00C878] text-[#04140D] border-[#00E995]'
                : 'bg-[#06130D]/75 text-[#F2FFF7] border-[#00E995]/20 hover:border-[#00E995]/60'
            }`}
          >
            <Heart className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(product.id)}
            aria-label="Compare product"
            className={`w-8 h-8 rounded-lg flex items-center justify-center backdrop-blur-md border transition-colors cursor-pointer ${
              isCompared
                ? 'bg-[#00C878] text-[#04140D] border-[#00E995]'
                : 'bg-[#06130D]/75 text-[#F2FFF7] border-[#00E995]/20 hover:border-[#00E995]/60'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
          </button>
        </div>

        {product.discount_percent > 0 && (
          <span className="absolute bottom-3 left-3 px-2 py-0.5 text-[11px] font-mono-num font-semibold bg-[#06130D]/85 text-[#00E995] rounded border border-[#00E995]/25">
            {product.discount_percent}% off
          </span>
        )}
      </div>

      <div className="p-4 flex flex-col flex-1">
        <div className="flex items-center gap-1.5 text-xs text-[#9CB7A8] truncate">
          <span className="truncate">{product.brand}</span>
          <span aria-hidden="true">·</span>
          <Link to={`/store/${product.seller_slug}`} className="hover:text-[#00E995] truncate transition-colors">
            {product.seller_name}
          </Link>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="mt-1.5 text-[15px] font-semibold text-[#F2FFF7] hover:text-[#00E995] transition-colors line-clamp-2 min-h-[2.6rem]"
        >
          {product.name}
        </Link>

        <div className="mt-2 flex items-center gap-2 text-xs text-[#9CB7A8]">
          <span className="inline-flex items-center gap-1 text-[#F2FFF7] font-mono-num">
            <Star className="w-3 h-3 text-[#FFB84D]" fill="#FFB84D" />
            {Number(product.rating_avg || 0).toFixed(1)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{product.review_count || 0} reviews</span>
          <span aria-hidden="true">·</span>
          <span className={product.stock_quantity > 0 ? 'text-[#00C878]' : 'text-[#FF5263]'}>
            {product.stock_quantity > 0 ? 'In stock' : 'Out of stock'}
          </span>
        </div>

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#00E995]/10">
          <div className="flex items-baseline gap-2 min-w-0">
            <span className="font-mono-num text-base font-semibold text-[#F2FFF7]">
              {formatPaise(effectivePaise)}
            </span>
            {hasDiscount && (
              <span className="font-mono-num text-xs text-[#9CB7A8]/70 line-through">
                {formatPaise(product.price_paise)}
              </span>
            )}
          </div>

          <button
            type="button"
            disabled={product.stock_quantity <= 0}
            onClick={() => addToCart(product, 1)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#087B4C] text-[#F2FFF7] hover:bg-[#00C878] hover:text-[#04140D] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            Add
          </button>
        </div>
      </div>
    </motion.article>
  );
}
