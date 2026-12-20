import { motion } from 'framer-motion';

export function BrandLogo({ compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <motion.svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        initial={{ opacity: 0.9, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        aria-hidden="true"
      >
        <rect x="2" y="2" width="32" height="32" rx="8" fill="#0B1D14" stroke="#00E995" strokeOpacity="0.45" strokeWidth="1.4" />
        <path d="M10.5 11.5H19.2C21.8 11.5 23.4 12.9 23.4 15.1C23.4 16.6 22.6 17.6 21.4 18.1C23 18.6 24 19.9 24 21.6C24 24 22.1 25.5 19.2 25.5H10.5V11.5Z" stroke="#00E995" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M14.3 16.8H18.4C19.3 16.8 19.9 16.2 19.9 15.4C19.9 14.6 19.3 14.1 18.4 14.1H14.3V16.8Z" fill="#00C878" fillOpacity="0.8" />
        <path d="M14.3 22.8H18.8C19.8 22.8 20.5 22.2 20.5 21.3C20.5 20.4 19.8 19.8 18.8 19.8H14.3V22.8Z" fill="#00E995" />
        <path d="M26.5 11.5L26.5 25.5" stroke="#376C52" strokeWidth="1.8" strokeLinecap="round" />
      </motion.svg>
      <span className="font-display text-lg font-bold tracking-tight text-[#F2FFF7] whitespace-nowrap">
        BGL<span className="text-[#00E995]">Cart</span>
      </span>
      {!compact && null}
    </div>
  );
}
