import { useState } from 'react';
import { Package } from 'lucide-react';
import { isSafeHref } from '../../utils/format';

export function ProductImage({ src, alt, className = 'w-full h-full object-cover' }) {
  const [failed, setFailed] = useState(false);
  const valid = src && isSafeHref(src) && !failed;

  if (!valid) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1D14] via-[#10291D] to-[#06130D] text-[#9CB7A8] p-4">
        <Package className="w-7 h-7 text-[#00C878]/70 mb-2" strokeWidth={1.5} />
        <span className="text-xs text-center line-clamp-2 max-w-[16ch] text-[#9CB7A8]/80">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || 'BGLCart product'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
