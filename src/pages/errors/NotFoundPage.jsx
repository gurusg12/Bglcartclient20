import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="max-w-lg mx-auto px-5 py-24 text-center">
      <p className="font-mono-num text-sm text-[#00E995]">404</p>
      <h1 className="font-display text-3xl font-bold text-[#F2FFF7] mt-2">Page not found</h1>
      <p className="text-sm text-[#9CB7A8] mt-2">The requested storefront or portal route does not exist.</p>
      <Link to="/" className="mt-6 inline-flex px-5 py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm">
        Return Home
      </Link>
    </div>
  );
}
