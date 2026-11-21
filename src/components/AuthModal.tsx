import React, { useState } from 'react';
import { X, Mail, Phone, Lock, Sparkles, Check, ArrowRight, ShieldCheck, Store, User as UserIcon } from 'lucide-react';
import { User, UserRole } from '../types';
import { MOCK_USER } from '../data/seedData';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: User) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onLoginSuccess
}) => {
  const [authMethod, setAuthMethod] = useState<'email' | 'phone' | 'merchant'>('email');
  
  // Customer Email Form
  const [email, setEmail] = useState('mahireddy1512@gmail.com');
  const [password, setPassword] = useState('password123');

  // Phone OTP Form
  const [phoneNumber, setPhoneNumber] = useState('9876543210');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('123456');

  // Merchant Register Form
  const [businessName, setBusinessName] = useState('Mumbai Fashion Hub');
  const [ownerName, setOwnerName] = useState('Mahi Reddy');
  const [gstin, setGstin] = useState('27AABCI1234F1ZP');

  if (!isOpen) return null;

  const handleEmailLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const loggedUser: User = {
      ...MOCK_USER,
      email,
      name: email.split('@')[0],
      role: 'customer'
    };
    onLoginSuccess(loggedUser);
    onClose();
  };

  const handleSendOtp = () => {
    setOtpSent(true);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const loggedUser: User = {
      ...MOCK_USER,
      phone: `+91 ${phoneNumber}`,
      name: 'Phone Shopper',
      role: 'customer'
    };
    onLoginSuccess(loggedUser);
    onClose();
  };

  const handleGoogleLogin = () => {
    const loggedUser: User = {
      ...MOCK_USER,
      name: 'Mahi Reddy',
      email: 'mahireddy1512@gmail.com',
      role: 'customer'
    };
    onLoginSuccess(loggedUser);
    onClose();
  };

  const handleMerchantRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const merchantUser: User = {
      ...MOCK_USER,
      name: ownerName,
      email: `${ownerName.toLowerCase().replace(/\s+/g, '')}@dealbee.in`,
      role: 'merchant',
      merchantId: `merch-${Date.now()}`
    };
    onLoginSuccess(merchantUser);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#1E1E1E] w-full max-w-md rounded-3xl shadow-2xl border border-amber-400/40 overflow-hidden relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-5 text-[#121212] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🐝</span>
            <div>
              <h3 className="font-extrabold text-base leading-tight font-heading">
                Welcome to DEALBEE
              </h3>
              <p className="text-[11px] font-semibold text-slate-900/80">
                Unlock nearby mall offers & real-time discounts
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-black/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selectors */}
        <div className="flex border-b border-slate-200 dark:border-neutral-800 p-2 gap-1 bg-slate-50 dark:bg-neutral-900">
          <button
            onClick={() => setAuthMethod('email')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              authMethod === 'email'
                ? 'bg-amber-500 text-[#121212] shadow-sm'
                : 'text-slate-600 dark:text-neutral-400'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email</span>
          </button>

          <button
            onClick={() => setAuthMethod('phone')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              authMethod === 'phone'
                ? 'bg-amber-500 text-[#121212] shadow-sm'
                : 'text-slate-600 dark:text-neutral-400'
            }`}
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Phone OTP</span>
          </button>

          <button
            onClick={() => setAuthMethod('merchant')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              authMethod === 'merchant'
                ? 'bg-amber-500 text-[#121212] shadow-sm'
                : 'text-slate-600 dark:text-neutral-400'
            }`}
          >
            <Store className="w-3.5 h-3.5" />
            <span>Merchant</span>
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          
          {/* Method 1: Email Login */}
          {authMethod === 'email' && (
            <form onSubmit={handleEmailLogin} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-black text-xs shadow-md shadow-amber-500/20 transition-transform active:scale-98"
              >
                Sign In to DealBee
              </button>

              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-200 dark:border-neutral-800"></div>
                <span className="flex-shrink mx-3 text-[10px] uppercase font-bold text-slate-400">or 1-click login</span>
                <div className="flex-grow border-t border-slate-200 dark:border-neutral-800"></div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full py-2.5 rounded-2xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-slate-800 dark:text-white text-xs font-bold hover:bg-slate-50 dark:hover:bg-neutral-700 flex items-center justify-center gap-2 transition-colors"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>Continue with Google</span>
              </button>
            </form>
          )}

          {/* Method 2: Phone OTP */}
          {authMethod === 'phone' && (
            <form onSubmit={handleVerifyOtp} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Mobile Number (India +91)
                </label>
                <div className="flex gap-2">
                  <span className="px-3 py-2.5 text-xs font-bold bg-slate-100 dark:bg-neutral-800 rounded-xl flex items-center">
                    🇮🇳 +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none font-bold"
                    required
                  />
                  {!otpSent && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      className="px-3 py-2 bg-amber-500 text-[#121212] font-black text-xs rounded-xl"
                    >
                      Send OTP
                    </button>
                  )}
                </div>
              </div>

              {otpSent && (
                <div className="space-y-3 animate-in fade-in duration-150">
                  <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-400 text-[11px] text-amber-800 dark:text-amber-300">
                    OTP sent to +91 {phoneNumber}. Demo OTP: <strong className="font-mono">123456</strong>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                      Enter 6-digit OTP
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full px-4 py-2.5 text-center text-base tracking-widest font-mono font-black rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-black text-xs shadow-md shadow-amber-500/20"
                  >
                    Verify & Login
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Method 3: Merchant Onboarding */}
          {authMethod === 'merchant' && (
            <form onSubmit={handleMerchantRegister} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Business / Store Entity Name
                </label>
                <input
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Authorized Owner / Manager Name
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  GSTIN (15 Digits)
                </label>
                <input
                  type="text"
                  value={gstin}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-mono font-bold uppercase outline-none"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-black text-xs shadow-md shadow-amber-500/20"
              >
                Register Merchant Account
              </button>
            </form>
          )}

        </div>
      </div>
    </div>
  );
};
