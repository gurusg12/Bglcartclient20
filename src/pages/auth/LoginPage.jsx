import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { ShieldCheck, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandLogo } from '../../components/common/BrandLogo';
import { getApiError } from '../../utils/format';

export function LoginPage({ defaultRole = 'CUSTOMER' }) {
  const [role, setRole] = useState(defaultRole);
  const { login, setupAdmin, authStatus } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [busy, setBusy] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm();
  const setupForm = useForm({ defaultValues: { username: 'admin', full_name: 'Super Administrator' } });

  const nextUrl = params.get('next');

  const routeAfterLogin = (user) => {
    if (nextUrl && user.role === 'CUSTOMER') return navigate(nextUrl);
    if (user.role === 'SUPER_ADMIN') return navigate('/admin');
    if (user.role === 'SELLER') return navigate('/seller');
    return navigate('/customer');
  };

  const onLogin = async (values) => {
    setBusy(true);
    try {
      const user = await login({
        identifier: values.identifier.trim(),
        password: values.password,
        expected_role: role,
      });
      toast.success(`Welcome back, ${user.full_name}`);
      routeAfterLogin(user);
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const onSetupAdmin = async (values) => {
    setBusy(true);
    try {
      const user = await setupAdmin(values);
      toast.success('Super Admin account initialized securely.');
      navigate('/admin');
      return user;
    } catch (err) {
      toast.error(getApiError(err));
    } finally {
      setBusy(false);
    }
  };

  const showAdminSetup = role === 'SUPER_ADMIN' && authStatus?.needsAdminSetup;

  return (
    <div className="min-h-[calc(100vh-4rem)] bgl-hero-gradient flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-[#0B1D14]/95 border border-[#00E995]/20 rounded-2xl p-7 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <BrandLogo />
          <p className="text-xs text-[#9CB7A8] mt-2">
            {showAdminSetup ? 'Initial Super Admin Database Setup' : 'Sign in to your BGLCart workspace'}
          </p>
        </div>

        {/* Role Selector */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-[#06130D] rounded-lg border border-[#00E995]/15 mb-6">
          {[
            { id: 'CUSTOMER', label: 'Customer' },
            { id: 'SELLER', label: 'Seller' },
            { id: 'SUPER_ADMIN', label: 'Admin' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setRole(tab.id)}
              className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                role === tab.id ? 'bg-[#00C878] text-[#04140D]' : 'text-[#9CB7A8] hover:text-[#F2FFF7]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {showAdminSetup ? (
          <form onSubmit={setupForm.handleSubmit(onSetupAdmin)} className="space-y-4">
            <div className="p-3.5 rounded-xl bg-[#10291D] border border-[#FFB84D]/30 text-xs text-[#F2FFF7]/90 leading-relaxed">
              <p className="font-semibold text-[#FFB84D] flex items-center gap-1.5 mb-1">
                <ShieldCheck className="w-4 h-4" /> Existing SQLite database not detected
              </p>
              No pre-existing <span className="font-mono-num">SUPER_ADMIN</span> record was found in <span className="font-mono-num">server/database/bglcart.sqlite</span>. Claim your initial Super Admin credentials below (stored as a bcrypt hash; this form locks permanently once claimed).
            </div>

            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Admin Login ID</label>
              <input
                {...setupForm.register('username', { required: true })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Full Name</label>
              <input
                {...setupForm.register('full_name', { required: true })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Choose Password</label>
              <input
                type="password"
                {...setupForm.register('password', { required: true, minLength: 6 })}
                placeholder="Minimum 6 characters"
                className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Confirm Password</label>
              <input
                type="password"
                {...setupForm.register('confirm_password', { required: true })}
                className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7]"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 cursor-pointer"
            >
              {busy ? 'Initializing…' : 'Initialize Super Admin'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSubmit(onLogin)} className="space-y-4">
            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">
                {role === 'CUSTOMER' ? 'Mobile Number or Email' : role === 'SELLER' ? 'Seller Username or Mobile' : 'Super Admin Login ID'}
              </label>
              <input
                type="text"
                {...register('identifier', { required: 'This field is required' })}
                placeholder={role === 'CUSTOMER' ? 'e.g. 9876543210' : role === 'SELLER' ? 'e.g. sora_audio' : 'Enter login ID'}
                className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
              />
              {errors.identifier && <p className="text-xs text-[#FF5263] mt-1">{errors.identifier.message}</p>}
            </div>

            <div>
              <label className="block text-xs text-[#9CB7A8] mb-1">Password</label>
              <input
                type="password"
                {...register('password', { required: 'Password is required' })}
                placeholder="Enter password"
                className="w-full px-3.5 py-2.5 text-sm bg-[#10291D] border border-[#00E995]/20 rounded-lg text-[#F2FFF7] focus:outline-none focus:border-[#00E995]"
              />
              {errors.password && <p className="text-xs text-[#FF5263] mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full py-2.5 rounded-lg bg-[#00C878] text-[#04140D] font-semibold text-sm hover:bg-[#00E995] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              {busy ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        )}

        <div className="mt-6 pt-5 border-t border-[#00E995]/10 text-xs text-[#9CB7A8] text-center space-y-2">
          {role === 'CUSTOMER' && (
            <p>
              New to BGLCart?{' '}
              <Link to="/register" className="text-[#00E995] font-medium hover:underline">Create an account</Link>
            </p>
          )}
          {role === 'SELLER' && (
            <p>
              Want to sell on BGLCart?{' '}
              <Link to="/sell" className="text-[#00E995] font-medium hover:underline">Submit seller application</Link>
            </p>
          )}
          {role === 'CUSTOMER' && (
            <p className="text-[11px] text-[#9CB7A8]/75">
              Demo customer: <span className="font-mono-num">9876543210</span> · <span className="font-mono-num">Customer@123</span>
            </p>
          )}
          {role === 'SELLER' && (
            <p className="text-[11px] text-[#9CB7A8]/75">
              Demo seller: <span className="font-mono-num">sora_audio</span> · <span className="font-mono-num">Seller@123</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
