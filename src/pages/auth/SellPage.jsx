import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getApiError } from '../../utils/format';

export function SellPage() {
  const { registerSeller } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit } = useForm({
    defaultValues: { business_category: 'Audio & Electronics' },
  });

  const onSubmit = async (values) => {
    setBusy(true);
    try {
      await registerSeller(values);
      toast.success('Seller application submitted! Pending Super Admin approval.');
      navigate('/seller');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-[1100px] mx-auto px-5 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
      <div className="lg:col-span-5 space-y-5">
        <p className="text-xs font-medium text-[#00E995]">Partner Program</p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#F2FFF7] leading-tight">
          Open your verified storefront on BGLCart.
        </h1>
        <p className="text-sm text-[#9CB7A8] leading-relaxed">
          Manage your catalogue, upload product imagery, track seller-specific suborders, review transparent commission ledgers, and request settled bank payouts directly from your dashboard.
        </p>
        <div className="space-y-3 pt-4 border-t border-[#00E995]/15 text-sm text-[#9CB7A8]">
          <p><span className="text-[#F2FFF7] font-semibold">Dedicated Storefront</span> — Public catalogue URL at <span className="font-mono-num text-[#00C878]">/store/your-firm</span></p>
          <p><span className="text-[#F2FFF7] font-semibold">Atomic Inventory</span> — Zero overselling with real-time stock ledger</p>
          <p><span className="text-[#F2FFF7] font-semibold">Transparent Payouts</span> — Clear gross sales, commission, and net earnings</p>
        </div>
        <p className="text-xs text-[#9CB7A8]">
          Already a seller? <Link to="/login" className="text-[#00E995] hover:underline">Sign in to Seller Console</Link>
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-7 bg-[#0B1D14] border border-[#00E995]/20 rounded-2xl p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <h2 className="sm:col-span-2 font-display text-xl font-semibold text-[#F2FFF7]">Seller Application</h2>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">Firm / Brand Name *</label>
          <input required {...register('firm_name')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">Owner Name *</label>
          <input required {...register('owner_name')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">Username *</label>
          <input required {...register('username')} placeholder="e.g. studio_craft" className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">Mobile *</label>
          <input required {...register('mobile')} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">Email</label>
          <input type="email" {...register('email')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">Password *</label>
          <input type="password" required minLength={6} {...register('password')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#9CB7A8] mb-1">Business Address *</label>
          <input required {...register('address')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">City *</label>
          <input required {...register('city')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">State *</label>
          <input required {...register('state')} className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">PIN Code *</label>
          <input required {...register('pin_code')} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div>
          <label className="block text-xs text-[#9CB7A8] mb-1">GSTIN (optional)</label>
          <input {...register('gstin')} className="w-full px-3 py-2 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs text-[#9CB7A8] mb-1">Business Description</label>
          <textarea rows={3} {...register('business_description')} placeholder="Tell customers about your studio and product standards..." className="w-full px-3 py-2 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="sm:col-span-2 py-3 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 cursor-pointer"
        >
          {busy ? 'Submitting Application…' : 'Submit Seller Application'}
        </button>
      </form>
    </div>
  );
}
