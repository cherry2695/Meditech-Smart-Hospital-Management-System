import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Activity, Eye, EyeOff, Loader2, Lock, Mail, UserPlus } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { login, getPortalHome } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [resetToken, setResetToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotMsg, setForgotMsg] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginForm) => {
    setError('');
    try {
      const res = await api.post('/auth/login', data);
      login(res.data);
      navigate(getPortalHome(res.data.role));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid credentials');
    }
  };

  const fillDemo = (email: string, password: string) => {
    setValue('email', email);
    setValue('password', password);
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setForgotMsg('');
    try {
      const res = await api.post('/auth/forgot-password', { email: forgotEmail });
      setResetToken(res.data.resetToken);
      setForgotMsg('Reset token generated below. Enter a new password to complete reset.');
    } catch (err: any) {
      setForgotMsg(err.response?.data?.message || 'Failed to generate reset token');
    }
  };

  const handleResetComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/auth/reset-password', { token: resetToken, newPassword });
      setForgotOpen(false);
      setResetToken('');
      setForgotMsg('');
    } catch (err: any) {
      setForgotMsg(err.response?.data?.message || 'Reset failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e7f3fb] via-[#f6fbfe] to-[#eaf8f6] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md glass-card rounded-3xl p-8 shadow-xl"
      >
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-medical-500 to-tealcare-500 flex items-center justify-center text-white shadow">
            <Activity className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl text-slate-900">Meditech SHMS</span>
        </Link>

        <h2 className="text-xl font-bold text-slate-900 text-center">Welcome Back</h2>
        <p className="text-xs text-slate-500 text-center mt-1">Sign in to access your Patient, Doctor, or Admin portal</p>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="email"
                {...register('email')}
                placeholder="you@meditech.hospital"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none"
              />
            </div>
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-medical-500 focus:border-medical-500 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-medical-600"
              />
              Remember me
            </label>
            <button
              type="button"
              onClick={() => setForgotOpen(!forgotOpen)}
              className="text-medical-600 font-semibold hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-medical-600 to-tealcare-600 text-white font-semibold text-sm shadow-lg shadow-medical-500/20 hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Credentials */}
        <div className="mt-6 pt-5 border-t border-slate-200/80">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center mb-2.5">
            Demo Accounts (Quick Fill)
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillDemo('patient@meditech.hospital', 'Patient@123')}
              className="py-1.5 px-2 rounded-lg bg-medical-50 text-medical-700 text-xs font-semibold hover:bg-medical-100 transition-colors"
            >
              Patient
            </button>
            <button
              type="button"
              onClick={() => fillDemo('rohan.mehta@meditech.hospital', 'Doctor@123')}
              className="py-1.5 px-2 rounded-lg bg-tealcare-50 text-tealcare-700 text-xs font-semibold hover:bg-tealcare-100 transition-colors"
            >
              Doctor
            </button>
            <button
              type="button"
              onClick={() => fillDemo('admin@meditech.hospital', 'Admin@12345')}
              className="py-1.5 px-2 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-semibold hover:bg-indigo-100 transition-colors"
            >
              Super Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-slate-600">
          New patient?{' '}
          <Link to="/register" className="text-medical-600 font-semibold hover:underline">
            Create an account
          </Link>
        </p>

        {forgotOpen && (
          <div className="mt-5 p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
            <h3 className="text-xs font-bold text-slate-800">Password Recovery</h3>
            {forgotMsg && <p className="text-xs text-medical-700">{forgotMsg}</p>}
            {!resetToken ? (
              <form onSubmit={handleForgotSubmit} className="flex gap-2">
                <input
                  type="email"
                  required
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  placeholder="Account email"
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <button type="submit" className="px-3 py-1.5 rounded-lg bg-medical-600 text-white text-xs font-semibold">
                  Request
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetComplete} className="space-y-2">
                <input
                  type="text"
                  value={resetToken}
                  readOnly
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-[11px] bg-white"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password (min 6 chars)"
                  className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs"
                />
                <button type="submit" className="w-full py-1.5 rounded-lg bg-tealcare-600 text-white text-xs font-semibold">
                  Reset Password
                </button>
              </form>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Valid email required'),
    phone: z.string().min(6, 'Phone number is required'),
    password: z.string().min(6, 'Minimum 6 characters'),
    confirmPassword: z.string(),
    dateOfBirth: z.string().optional(),
    gender: z.string().optional(),
    bloodGroup: z.string().optional(),
    address: z.string().optional(),
    emergencyContact: z.string().optional(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type RegisterForm = z.infer<typeof registerSchema>;

export const RegisterPage: React.FC = () => {
  const { login, getPortalHome } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data: RegisterForm) => {
    setError('');
    try {
      const { confirmPassword, ...payload } = data;
      const res = await api.post('/auth/register', {
        ...payload,
        dateOfBirth: payload.dateOfBirth || null,
      });
      login(res.data);
      navigate(getPortalHome(res.data.role));
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#e7f3fb] via-[#f6fbfe] to-[#eaf8f6] flex items-center justify-center p-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl glass-card rounded-3xl p-8 shadow-xl"
      >
        <div className="flex items-center justify-between mb-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-medical-500 to-tealcare-500 flex items-center justify-center text-white">
              <UserPlus className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-xl text-slate-900">Patient Registration</span>
          </Link>
          <Link to="/login" className="text-xs font-semibold text-medical-600 hover:underline">
            Already registered? Sign In
          </Link>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name *</label>
            <input {...register('fullName')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" placeholder="Jane Doe" />
            {errors.fullName && <p className="text-xs text-rose-600 mt-1">{errors.fullName.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
            <input type="email" {...register('email')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" placeholder="jane@example.com" />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
            <input {...register('phone')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" placeholder="+1-555-0199" />
            {errors.phone && <p className="text-xs text-rose-600 mt-1">{errors.phone.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
            <input type="date" {...register('dateOfBirth')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
            <input type="password" {...register('password')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
            <input type="password" {...register('confirmPassword')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" />
            {errors.confirmPassword && <p className="text-xs text-rose-600 mt-1">{errors.confirmPassword.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
            <select {...register('gender')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Select</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
            <select {...register('bloodGroup')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm bg-white">
              <option value="">Select</option>
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Address</label>
            <input {...register('address')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" placeholder="123 Main St, Metro City" />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1">Emergency Contact</label>
            <input {...register('emergencyContact')} className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm" placeholder="John Doe (+1-555-0188)" />
          </div>

          <div className="sm:col-span-2 mt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-medical-600 to-tealcare-600 text-white font-semibold text-sm shadow-lg hover:opacity-95 flex items-center justify-center gap-2"
            >
              {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Complete Registration'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
