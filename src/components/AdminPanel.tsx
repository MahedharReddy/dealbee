import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  Store, 
  Tag, 
  CheckCircle, 
  XCircle, 
  TrendingUp, 
  IndianRupee, 
  AlertTriangle,
  Building2,
  RefreshCw
} from 'lucide-react';
import { Offer, PlatformAnalytics, MerchantVerificationData } from '../types';

interface AdminPanelProps {
  offers: Offer[];
  onApproveOffer?: (offerId: string, action: 'approve' | 'reject') => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ offers, onApproveOffer }) => {
  const [analytics, setAnalytics] = useState<PlatformAnalytics>({
    totalUsers: 14820,
    activeMerchants: 642,
    liveOffers: offers.length,
    totalRedemptions: 2482,
    estimatedCustomerSavings: 2480000,
    topCategories: [
      { category: 'Fashion & Clothing', count: 18 },
      { category: 'Electronics & Gadgets', count: 12 },
      { category: 'Food & Restaurants', count: 8 },
      { category: 'Shopping Malls', count: 6 }
    ],
    cityBreakdown: [
      { city: 'Mumbai', offers: 6 },
      { city: 'Bengaluru', offers: 4 },
      { city: 'Delhi NCR', offers: 3 },
      { city: 'Hyderabad', offers: 2 }
    ]
  });

  const [pendingMerchants, setPendingMerchants] = useState<MerchantVerificationData[]>([
    {
      merchantId: 'merch-new-1',
      businessName: 'Bandra Artisan Leather Goods',
      ownerName: 'Farhan Shaikh',
      gstin: '27AAFPB7890H1ZQ',
      storeLicenseNumber: 'MH/RET/2026/4102',
      documentType: 'GST_CERTIFICATE',
      status: 'pending',
      submittedAt: '2026-09-03T15:20:00.000Z'
    },
    {
      merchantId: 'merch-new-2',
      businessName: 'Bengaluru Tech World Electronics',
      ownerName: 'Sunita Rao',
      gstin: '29AABCS5521M1ZN',
      storeLicenseNumber: 'KA/BLR/2026/1944',
      documentType: 'TRADE_LICENSE',
      status: 'pending',
      submittedAt: '2026-09-04T08:15:00.000Z'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'overview' | 'merchants' | 'offers'>('overview');

  const handleApproveMerchant = (merchantId: string, action: 'approve' | 'reject') => {
    setPendingMerchants(prev => prev.filter(m => m.merchantId !== merchantId));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      
      {/* Top Header */}
      <div className="bg-gradient-to-r from-neutral-900 to-black rounded-3xl p-6 sm:p-8 text-white border border-neutral-800 shadow-xl mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-600 text-white flex items-center justify-center font-bold shadow-lg shadow-red-600/30">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black font-heading">
                DEALBEE National Admin Command
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-950 text-red-400 border border-red-800">
                Superadmin
              </span>
            </div>
            <p className="text-xs text-neutral-400 mt-1">
              Supervise merchant onboarding, verify GST credentials, and monitor national retail savings.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-emerald-400 font-bold bg-emerald-950/70 border border-emerald-800 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Platform Health: 100% Operational
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-neutral-800 pb-3 mb-6">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'overview'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          National Analytics
        </button>

        <button
          onClick={() => setActiveTab('merchants')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
            activeTab === 'merchants'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          <span>Merchant Approvals</span>
          {pendingMerchants.length > 0 && (
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-red-500 text-white font-black">
              {pendingMerchants.length}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('offers')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'offers'
              ? 'bg-amber-500 text-[#121212] shadow-sm'
              : 'text-slate-600 dark:text-neutral-400 hover:bg-slate-100 dark:hover:bg-neutral-800'
          }`}
        >
          All Offers Feed ({offers.length})
        </button>
      </div>

      {/* Tab: Overview */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            
            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Registered Shoppers</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.totalUsers.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-emerald-600 font-bold mt-1 block">+1,240 today</span>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active Merchants</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.activeMerchants.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-blue-600 font-bold mt-1 block">Across 9 Indian Metros</span>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Total Redemptions</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-2 font-heading">
                {analytics.totalRedemptions.toLocaleString('en-IN')}
              </div>
              <span className="text-[11px] text-amber-600 font-bold mt-1 block">Live in-store counter scans</span>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Customer Savings Generated</span>
              <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-2 font-heading">
                ₹{(analytics.estimatedCustomerSavings / 100000).toFixed(1)} Lakhs
              </div>
              <span className="text-[11px] text-slate-400 font-medium mt-1 block">Verified discount total</span>
            </div>

          </div>

          {/* Regional & Category Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-4">
                Metro City Offers Distribution
              </h4>
              <div className="space-y-3">
                {analytics.cityBreakdown.map(c => (
                  <div key={c.city} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-neutral-300">{c.city}</span>
                    <span className="font-bold text-amber-600 dark:text-amber-400">{c.offers} outlets active</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-[#1A1A1A] p-6 rounded-3xl border border-slate-200 dark:border-neutral-800 shadow-sm">
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mb-4">
                Top Categories By Customer Engagement
              </h4>
              <div className="space-y-3">
                {analytics.topCategories.map(cat => (
                  <div key={cat.category} className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700 dark:text-neutral-300">{cat.category}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{cat.count} verified offers</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Merchant Approvals */}
      {activeTab === 'merchants' && (
        <div className="space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Pending Merchant Verifications ({pendingMerchants.length})
          </h3>

          {pendingMerchants.length === 0 ? (
            <div className="p-8 text-center bg-white dark:bg-[#1A1A1A] rounded-2xl border border-slate-200 dark:border-neutral-800 text-xs text-slate-400">
              All merchant applications reviewed! No pending submissions.
            </div>
          ) : (
            <div className="space-y-3">
              {pendingMerchants.map(merchant => (
                <div 
                  key={merchant.merchantId}
                  className="bg-white dark:bg-[#1A1A1A] p-5 rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-sm text-slate-900 dark:text-white">
                        {merchant.businessName}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
                        Pending Review
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-neutral-400 mt-2">
                      <span>Owner: <strong className="text-slate-800 dark:text-neutral-200">{merchant.ownerName}</strong></span>
                      <span>GSTIN: <strong className="font-mono text-slate-800 dark:text-neutral-200">{merchant.gstin}</strong></span>
                      <span>License: <strong className="font-mono">{merchant.storeLicenseNumber}</strong></span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleApproveMerchant(merchant.merchantId, 'approve')}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                    >
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>Approve & Verify</span>
                    </button>
                    <button
                      onClick={() => handleApproveMerchant(merchant.merchantId, 'reject')}
                      className="px-4 py-2 rounded-xl bg-rose-100 dark:bg-rose-950 hover:bg-rose-200 text-rose-700 dark:text-rose-300 font-bold text-xs flex items-center gap-1.5"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: All Offers Feed */}
      {activeTab === 'offers' && (
        <div className="space-y-4">
          <h3 className="font-bold text-base text-slate-900 dark:text-white">
            Active Store Offers Across India ({offers.length})
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {offers.map(offer => (
              <div key={offer.id} className="p-4 bg-white dark:bg-[#1A1A1A] rounded-2xl border border-slate-200 dark:border-neutral-800 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-amber-600 dark:text-amber-400 text-xs">
                    {offer.discountPercent}% OFF
                  </span>
                  <span className="text-[10px] text-slate-400 uppercase font-bold">
                    {offer.brandName}
                  </span>
                </div>
                <h5 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-1">{offer.title}</h5>
                <p className="text-xs text-slate-500 dark:text-neutral-400 line-clamp-2">{offer.description}</p>
                <div className="pt-2 border-t border-slate-100 dark:border-neutral-800 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Code: <strong className="font-mono text-slate-700 dark:text-neutral-200">{offer.couponCode}</strong></span>
                  <span>{offer.viewsCount} views</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
