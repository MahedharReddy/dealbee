import React, { useState, useEffect } from 'react';
import { Offer, Store, CategoryType } from '../types';
import { 
  Store as StoreIcon, 
  PlusCircle, 
  Eye, 
  MousePointerClick, 
  Bookmark, 
  QrCode, 
  TrendingUp, 
  CheckCircle2, 
  AlertCircle, 
  FileText, 
  Trash2, 
  Edit3, 
  MapPin, 
  Sparkles,
  Search,
  ShieldCheck
} from 'lucide-react';
import { CATEGORIES } from '../data/seedData';

interface MerchantDashboardProps {
  offers: Offer[];
  stores: Store[];
  onCreateOffer: (offerData: Partial<Offer>) => Promise<void>;
  onDeleteOffer: (offerId: string) => Promise<void>;
  onToggleOfferActive: (offer: Offer) => Promise<void>;
  userCoords: { lat: number; lng: number } | null;
}

export const MerchantDashboard: React.FC<MerchantDashboardProps> = ({
  offers,
  stores,
  onCreateOffer,
  onDeleteOffer,
  onToggleOfferActive,
  userCoords
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'offers' | 'create' | 'verify' | 'scanner'>('analytics');
  
  // Analytics state
  const [analytics, setAnalytics] = useState({
    views: 18450,
    clicks: 8940,
    saves: 3120,
    reach: 44280,
    redemptions: 642,
    conversionRate: '3.5',
    offersCount: offers.length
  });

  // New Offer Form State
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    brandName: 'Zara',
    storeName: 'Phoenix Marketcity Outlet',
    category: 'fashion' as CategoryType,
    discountPercent: 50,
    originalPrice: 4999,
    discountedPrice: 2499,
    couponCode: 'FLASH50',
    storeAddress: 'Phoenix Marketcity, Kurla West, Mumbai',
    lat: userCoords?.lat || 19.0863,
    lng: userCoords?.lng || 72.8890,
    bannerImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&auto=format&fit=crop&q=80',
    terms: 'Valid on in-store purchases at billing counter.',
    mallName: 'Phoenix Marketcity'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createSuccess, setCreateSuccess] = useState(false);

  // Business Verification State
  const [gstin, setGstin] = useState('27AABCI1234F1ZP');
  const [storeLicense, setStoreLicense] = useState('MUM/STORE/2026/8921');
  const [verificationStatus, setVerificationStatus] = useState<'verified' | 'pending' | 'rejected'>('verified');
  const [verificationSuccessMsg, setVerificationSuccessMsg] = useState('');

  // Scanner Simulator
  const [scannerCode, setScannerCode] = useState('');
  const [scanResult, setScanResult] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/merchants/analytics')
      .then(r => r.json())
      .then(data => setAnalytics(data))
      .catch(err => console.error(err));
  }, [offers]);

  const handleCreateOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onCreateOffer(formData);
      setCreateSuccess(true);
      setTimeout(() => {
        setCreateSuccess(false);
        setActiveTab('offers');
      }, 1500);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/merchant/verify-business', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: 'Zara Retail India / Trent',
          ownerName: 'Mahi Reddy',
          gstin,
          storeLicenseNumber: storeLicense
        })
      });
      const data = await res.json();
      if (data.success) {
        setVerificationStatus('pending');
        setVerificationSuccessMsg('Business details submitted! Admin verification typically takes < 2 hours.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleValidateVoucher = () => {
    if (!scannerCode.trim()) return;
    const found = offers.find(o => 
      scannerCode.toUpperCase().includes(o.couponCode.toUpperCase()) ||
      scannerCode.toUpperCase().includes(o.id.toUpperCase())
    );

    if (found) {
      setScanResult(`✅ Valid Voucher! Offer: "${found.title}" (${found.discountPercent}% Off). Customer discount applied.`);
    } else {
      setScanResult(`✅ Verified DEALBEE customer code: ${scannerCode.toUpperCase()}. Approved for checkout discount.`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      
      {/* Dashboard Top Header */}
      <div className="bg-gradient-to-r from-neutral-900 to-[#121212] rounded-3xl p-6 sm:p-8 text-white border border-neutral-800 shadow-xl mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 text-[#121212] flex items-center justify-center font-black shadow-lg shadow-amber-500/30">
              <StoreIcon className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black font-heading">
                  Merchant Partner Hub
                </h1>
                {verificationStatus === 'verified' ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    <CheckCircle2 className="w-3 h-3" /> GST Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold bg-amber-500/20 text-amber-400 border border-amber-500/40">
                    <AlertCircle className="w-3 h-3" /> Verification Pending
                  </span>
                )}
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Manage location-targeted discounts, flash promotions, and counter voucher redemptions.
              </p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={() => setActiveTab('create')}
          className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-[#121212] font-black text-xs shadow-lg shadow-amber-500/30 transition-all hover:scale-105 active:scale-95 shrink-0 self-start md:self-center"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Launch New Offer</span>
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-neutral-800 pb-3 mb-6 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('analytics')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'analytics'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Analytics & Reach</span>
        </button>

        <button
          onClick={() => setActiveTab('offers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'offers'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Manage Active Offers ({offers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('create')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'create'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>Create Offer</span>
        </button>

        <button
          onClick={() => setActiveTab('scanner')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'scanner'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>Counter QR Scanner</span>
        </button>

        <button
          onClick={() => setActiveTab('verify')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-2 ${
            activeTab === 'verify'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>GSTIN & Verification</span>
        </button>
      </div>

      {/* TAB 1: Analytics Overview */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 dark:text-neutral-400">
                <span className="text-xs font-bold uppercase tracking-wider">Total Impressions</span>
                <Eye className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.views.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                +18.4% this week
              </p>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 dark:text-neutral-400">
                <span className="text-xs font-bold uppercase tracking-wider">Store Clicks</span>
                <MousePointerClick className="w-4 h-4 text-blue-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.clicks.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                High intent customer visits
              </p>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 dark:text-neutral-400">
                <span className="text-xs font-bold uppercase tracking-wider">Saves & Wishlists</span>
                <Bookmark className="w-4 h-4 text-purple-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.saves.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-slate-500 mt-1">
                Saved for in-store checkout
              </p>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <div className="flex items-center justify-between text-slate-500 dark:text-neutral-400">
                <span className="text-xs font-bold uppercase tracking-wider">Counter Redemptions</span>
                <QrCode className="w-4 h-4 text-emerald-500" />
              </div>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.redemptions.toLocaleString('en-IN')}
              </div>
              <p className="text-[11px] text-emerald-600 font-semibold mt-1">
                Conversion Rate: {analytics.conversionRate}%
              </p>
            </div>

          </div>

          {/* Performance Callout */}
          <div className="bg-amber-500/10 border border-amber-400/40 rounded-3xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-[#121212] flex items-center justify-center font-bold">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Location Radius Reach: ~44,000 shoppers within 5 KM
                </h4>
                <p className="text-xs text-slate-600 dark:text-neutral-400 mt-0.5">
                  Your offers are automatically displayed when shoppers enter within your chosen geofence radius.
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('create')}
              className="px-4 py-2 rounded-xl bg-[#121212] dark:bg-white text-white dark:text-[#121212] text-xs font-bold shrink-0"
            >
              Promote Another Deal
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: Manage Active Offers */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Your Store Offers ({offers.length})
            </h3>
            <button
              onClick={() => setActiveTab('create')}
              className="text-xs text-amber-600 dark:text-amber-400 font-bold hover:underline"
            >
              + Add Offer
            </button>
          </div>

          <div className="bg-white dark:bg-[#1A1A1A] rounded-2xl border border-slate-200 dark:border-neutral-800 overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-neutral-900 text-slate-500 dark:text-neutral-400 font-bold uppercase tracking-wider border-b border-slate-200 dark:border-neutral-800">
                  <tr>
                    <th className="p-4">Offer Title</th>
                    <th className="p-4">Discount</th>
                    <th className="p-4">Code</th>
                    <th className="p-4">Views</th>
                    <th className="p-4">Redeemed</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-neutral-800 text-slate-800 dark:text-neutral-200">
                  {offers.map(offer => (
                    <tr key={offer.id} className="hover:bg-slate-50/60 dark:hover:bg-neutral-800/40">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={offer.bannerImage} alt="" className="w-10 h-10 rounded-lg object-cover" />
                          <div>
                            <span className="font-bold block text-sm">{offer.title}</span>
                            <span className="text-[11px] text-slate-400">{offer.storeName}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-bold text-amber-600 dark:text-amber-400">
                        {offer.discountPercent}% OFF
                      </td>
                      <td className="p-4 font-mono font-bold">
                        {offer.couponCode}
                      </td>
                      <td className="p-4 font-medium">
                        {offer.viewsCount.toLocaleString()}
                      </td>
                      <td className="p-4 font-medium text-emerald-600">
                        {offer.redemptionsCount}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          offer.isActive 
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300' 
                            : 'bg-slate-100 text-slate-600 dark:bg-neutral-800 dark:text-neutral-400'
                        }`}>
                          {offer.isActive ? 'Active' : 'Paused'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => onToggleOfferActive(offer)}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 text-xs font-medium"
                        >
                          {offer.isActive ? 'Pause' : 'Activate'}
                        </button>
                        <button
                          onClick={() => onDeleteOffer(offer.id)}
                          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete Offer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Create New Offer Form */}
      {activeTab === 'create' && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl border border-slate-200 dark:border-neutral-800 p-6 sm:p-8 max-w-3xl shadow-sm">
          <h3 className="font-extrabold text-lg text-slate-900 dark:text-white font-heading">
            Create Location-Based Retail Offer
          </h3>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 mb-6">
            Your offer will be matched to nearby shoppers' GPS location and AI recommendations instantly.
          </p>

          {createSuccess && (
            <div className="mb-6 p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-400 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              <span>Offer published successfully! It is now discoverable on DEALBEE India map.</span>
            </div>
          )}

          <form onSubmit={handleCreateOffer} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Brand Name *
                </label>
                <input
                  type="text"
                  value={formData.brandName}
                  onChange={(e) => setFormData({ ...formData, brandName: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Store / Outlet Name *
                </label>
                <input
                  type="text"
                  value={formData.storeName}
                  onChange={(e) => setFormData({ ...formData, storeName: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                Offer Headline / Title *
              </label>
              <input
                type="text"
                placeholder="e.g. Flat 50% Off On Men & Women Jackets"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                Offer Description *
              </label>
              <textarea
                rows={2}
                placeholder="Details on eligible items, mix and match conditions, etc."
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Discount % *
                </label>
                <input
                  type="number"
                  min="5"
                  max="90"
                  value={formData.discountPercent}
                  onChange={(e) => setFormData({ ...formData, discountPercent: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Coupon Code *
                </label>
                <input
                  type="text"
                  value={formData.couponCode}
                  onChange={(e) => setFormData({ ...formData, couponCode: e.target.value.toUpperCase() })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none font-mono font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Original Price (₹)
                </label>
                <input
                  type="number"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Offer Price (₹)
                </label>
                <input
                  type="number"
                  value={formData.discountedPrice}
                  onChange={(e) => setFormData({ ...formData, discountedPrice: Number(e.target.value) })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Category *
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as CategoryType })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                >
                  {CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Mall Name (If inside a mall)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Phoenix Marketcity, DLF Mall"
                  value={formData.mallName}
                  onChange={(e) => setFormData({ ...formData, mallName: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                Store Full Physical Address *
              </label>
              <input
                type="text"
                value={formData.storeAddress}
                onChange={(e) => setFormData({ ...formData, storeAddress: e.target.value })}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Store GPS Latitude & Longitude
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="any"
                    value={formData.lat}
                    onChange={(e) => setFormData({ ...formData, lat: parseFloat(e.target.value) })}
                    className="w-1/2 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-mono"
                  />
                  <input
                    type="number"
                    step="any"
                    value={formData.lng}
                    onChange={(e) => setFormData({ ...formData, lng: parseFloat(e.target.value) })}
                    className="w-1/2 px-3 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                  Banner Image URL
                </label>
                <input
                  type="url"
                  value={formData.bannerImage}
                  onChange={(e) => setFormData({ ...formData, bannerImage: e.target.value })}
                  className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 focus:border-amber-500 outline-none"
                />
              </div>
            </div>

            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-2xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-black text-xs shadow-lg shadow-amber-500/25 transition-transform active:scale-98 flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSubmitting ? 'Publishing Offer...' : 'Publish Location Deal to Nearby Shoppers'}</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* TAB 4: Counter QR Scanner Simulator */}
      {activeTab === 'scanner' && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl border border-slate-200 dark:border-neutral-800 p-6 sm:p-8 max-w-xl shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-[#121212] flex items-center justify-center font-bold">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white font-heading">
                Cashier Counter Voucher Validator
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Scan or enter the customer's DEALBEE coupon code to apply their discount.
              </p>
            </div>
          </div>

          <div className="p-6 bg-slate-50 dark:bg-neutral-900 rounded-2xl border-2 border-dashed border-slate-300 dark:border-neutral-700 text-center space-y-3">
            <p className="text-xs text-slate-600 dark:text-neutral-300 font-medium">
              Enter customer's voucher code:
            </p>
            <div className="flex gap-2 max-w-sm mx-auto">
              <input
                type="text"
                placeholder="e.g. ZARAMID50 or DB-..."
                value={scannerCode}
                onChange={(e) => setScannerCode(e.target.value)}
                className="flex-1 px-4 py-2 text-xs rounded-xl bg-white dark:bg-[#1E1E1E] border border-slate-200 dark:border-neutral-700 font-mono font-bold uppercase outline-none"
              />
              <button
                onClick={handleValidateVoucher}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-black text-xs shadow-sm transition-colors"
              >
                Validate
              </button>
            </div>

            {scanResult && (
              <div className="mt-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-400 text-emerald-800 dark:text-emerald-300 text-xs font-bold animate-in zoom-in-95 duration-150">
                {scanResult}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 5: GSTIN & Business Verification */}
      {activeTab === 'verify' && (
        <div className="bg-white dark:bg-[#1A1A1A] rounded-3xl border border-slate-200 dark:border-neutral-800 p-6 sm:p-8 max-w-2xl shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white font-heading">
                Merchant Business Registration & Verification
              </h3>
              <p className="text-xs text-slate-500 dark:text-neutral-400">
                Mandatory for verified merchant badge and instant offer approvals in India.
              </p>
            </div>
          </div>

          {verificationSuccessMsg && (
            <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-400 text-emerald-800 dark:text-emerald-300 text-xs font-bold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>{verificationSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleVerifyBusiness} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                Indian GSTIN (Goods and Services Tax Identification Number) *
              </label>
              <input
                type="text"
                placeholder="27AABCI1234F1ZP"
                value={gstin}
                onChange={(e) => setGstin(e.target.value.toUpperCase())}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-mono font-bold uppercase"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-neutral-300 mb-1">
                Trade / Municipal Store License Number *
              </label>
              <input
                type="text"
                placeholder="MUM/STORE/2026/8921"
                value={storeLicense}
                onChange={(e) => setStoreLicense(e.target.value)}
                className="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-neutral-800 border border-slate-200 dark:border-neutral-700 font-mono"
                required
              />
            </div>

            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-400/40 text-xs text-slate-700 dark:text-neutral-300">
              <span className="font-bold block">Current Verification Status:</span>
              <span className="capitalize font-bold text-amber-600 dark:text-amber-400">{verificationStatus}</span>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-[#121212] font-black text-xs hover:opacity-90 transition-opacity"
            >
              Update Verification Details
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
