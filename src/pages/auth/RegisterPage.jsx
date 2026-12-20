import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { getApiError } from '../../utils/format';

export function RegisterPage() {
  const { registerCustomer } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (values) => {
    setBusy(true);
    try {
      await registerCustomer(values);
      toast.success('Account created! Welcome to BGLCart.');
      navigate('/customer');
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] bgl-hero-gradient flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-xl bg-[#0B1D14]/95 border border-[#00E995]/20 rounded-2xl p-7 shadow-2xl">
        <div className="text-center mb-6 flex flex-col items-center">
          <BrandLogo />
          <h1 className="font-display text-2xl font-bold text-[#F2FFF7] mt-3">Create Customer Account</h1>
          <p className="text-xs text-[#9CB7A8] mt-1">Fast checkout, order tracking, wishlist, and Emerald rewards.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-[#9CB7A8] mb-1">Full Name *</label>
            <input {...register('full_name', { required: 'Full name is required' })} className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            {errors.full_name && <p className="text-xs text-[#FF5263] mt-1">{errors.full_name.message}</p>}
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">Mobile Number *</label>
            <input {...register('mobile', { required: 'Mobile number is required' })} placeholder="10-digit mobile" className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
            {errors.mobile && <p className="text-xs text-[#FF5263] mt-1">{errors.mobile.message}</p>}
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">Email (optional)</label>
            <input type="email" {...register('email')} className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">Password *</label>
            <input type="password" {...register('password', { required: true, minLength: 6 })} className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">Confirm Password *</label>
            <input type="password" {...register('confirm_password', { required: true })} className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs text-[#9CB7A8] mb-1">Delivery Address *</label>
            <input {...register('address_line', { required: true })} placeholder="House / Flat, Street, Landmark" className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">City *</label>
            <input {...register('city', { required: true })} className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">State *</label>
            <input {...register('state', { required: true })} className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">PIN Code *</label>
            <input {...register('pin_code', { required: true })} className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <div>
            <label className="block text-xs text-[#9CB7A8] mb-1">Referral Code (optional)</label>
            <input {...register('referral_code')} placeholder="e.g. BGLAARAV" className="w-full px-3.5 py-2.5 text-sm font-mono-num bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]" />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="sm:col-span-2 mt-2 py-3 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Creating Account…' : 'Create Account'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#9CB7A8]">
          Already registered? <Link to="/login" className="text-[#00E995] font-medium hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
