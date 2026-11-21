import React, { useState } from 'react';
import { User, Offer } from '../types';
import { 
  X, 
  Heart, 
  Tag, 
  History, 
  Bell, 
  LogOut, 
  QrCode, 
  Check, 
  Plus, 
  ShoppingBag, 
  Store,
  Sparkles
} from 'lucide-react';

interface UserProfileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  savedOffers: Offer[];
  onToggleSave: (offerId: string) => void;
  onRedeemOffer: (offer: Offer) => void;
  onLogout: () => void;
  onUpdateUserFavorites: (brands: string[]) => void;
}

const POPULAR_BRANDS = [
  'Zara', 'H&M', 'Croma', 'Reliance Digital', 'Starbucks', 
  'Westside', 'Pantaloons', 'Vijay Sales', 'Domino\'s'
];

export const UserProfileDrawer: React.FC<UserProfileDrawerProps> = ({
  isOpen,
  onClose,
  currentUser,
  savedOffers,
  onToggleSave,
  onRedeemOffer,
  onLogout,
  onUpdateUserFavorites
}) => {
  const [activeTab, setActiveTab] = useState<'saved' | 'brands' | 'history'>('saved');

  if (!isOpen || !currentUser) return null;

  const totalSavedRupees = currentUser.shoppingHistory.reduce((acc, h) => acc + h.savingsEstimated, 0);

  const handleToggleBrand = (brand: string) => {
    const exists = currentUser.favoriteBrands.includes(brand);
    let updated: string[];
    if (exists) {
      updated = currentUser.favoriteBrands.filter(b => b !== brand);
    } else {
      updated = [...currentUser.favoriteBrands, brand];
    }
    onUpdateUserFavorites(updated);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white dark:bg-[#1E1E1E] shadow-2xl border-l border-amber-400/30 flex flex-col">
          
          {/* Top Profile Header */}
          <div className="p-6 bg-gradient-to-r from-neutral-900 to-[#121212] text-white border-b border-neutral-800">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                  alt={currentUser.name}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-amber-400 shadow-md"
                />
                <div>
                  <h3 className="font-extrabold text-lg leading-tight font-heading">
                    {currentUser.name}
                  </h3>
                  <p className="text-xs text-neutral-400">{currentUser.email}</p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 capitalize">
                    {currentUser.role} Account
                  </span>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 rounded-full text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Savings Badge */}
            <div className="mt-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-400/40 flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                  Total DealBee Savings
                </span>
                <span className="text-xl font-black text-white font-heading">
                  ₹{totalSavedRupees.toLocaleString('en-IN')}
                </span>
              </div>
              <Sparkles className="w-6 h-6 text-amber-400" />
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200 dark:border-neutral-800 bg-slate-50 dark:bg-neutral-900">
            <button
              onClick={() => setActiveTab('saved')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === 'saved'
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-[#1E1E1E]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Heart className="w-3.5 h-3.5" />
              <span>Saved ({savedOffers.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('brands')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === 'brands'
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-[#1E1E1E]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Tag className="w-3.5 h-3.5" />
              <span>Favorite Brands</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`flex-1 py-3 text-xs font-bold border-b-2 flex items-center justify-center gap-1.5 transition-colors ${
                activeTab === 'history'
                  ? 'border-amber-500 text-amber-600 dark:text-amber-400 bg-white dark:bg-[#1E1E1E]'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              <span>History</span>
            </button>
          </div>

          {/* Tab Content */}
          <div className="flex-1 p-4 overflow-y-auto space-y-3">
            
            {/* Tab 1: Saved Offers */}
            {activeTab === 'saved' && (
              <>
                {savedOffers.length === 0 ? (
                  <div className="text-center py-12 text-slate-400 text-xs">
                    No saved offers yet. Tap the heart icon on any deal to bookmark it!
                  </div>
                ) : (
                  savedOffers.map(offer => (
                    <div
                      key={offer.id}
                      className="p-3.5 rounded-2xl bg-slate-50 dark:bg-neutral-900/80 border border-slate-200 dark:border-neutral-800 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <img src={offer.bannerImage} alt="" className="w-12 h-12 rounded-xl object-cover" />
                        <div>
                          <span className="font-bold text-xs block text-slate-900 dark:text-white line-clamp-1">
                            {offer.title}
                          </span>
                          <span className="text-[11px] text-amber-600 dark:text-amber-400 font-extrabold">
                            {offer.discountPercent}% OFF • {offer.brandName}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          onClick={() => {
                            onRedeemOffer(offer);
                            onClose();
                          }}
                          className="p-2 rounded-xl bg-amber-500 text-[#121212] hover:bg-amber-600 shadow-sm"
                          title="Get QR Voucher"
                        >
                          <QrCode className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onToggleSave(offer.id)}
                          className="p-2 rounded-xl text-rose-500 hover:bg-rose-50 dark:hover:bg-neutral-800"
                          title="Remove"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </>
            )}

            {/* Tab 2: Favorite Brands */}
            {activeTab === 'brands' && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500 dark:text-neutral-400">
                  Select brands you love. We'll send you instant push alerts whenever they launch new sales or clearance discounts.
                </p>

                <div className="flex flex-wrap gap-2">
                  {POPULAR_BRANDS.map(brand => {
                    const isSelected = currentUser.favoriteBrands.includes(brand);
                    return (
                      <button
                        key={brand}
                        onClick={() => handleToggleBrand(brand)}
                        className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                          isSelected
                            ? 'bg-amber-500 text-[#121212] shadow-sm shadow-amber-500/20'
                            : 'bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 hover:bg-slate-200'
                        }`}
                      >
                        {isSelected ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{brand}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Tab 3: History */}
            {activeTab === 'history' && (
              <div className="space-y-3">
                {currentUser.shoppingHistory.map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-slate-50 dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 space-y-1 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">{item.storeName}</span>
                      <span className="text-emerald-600 font-extrabold">+₹{item.savingsEstimated} Saved</span>
                    </div>
                    <p className="text-slate-500 dark:text-neutral-400">{item.title}</p>
                    <span className="text-[10px] text-slate-400 block pt-1">
                      Redeemed on {new Date(item.redeemedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="p-4 bg-slate-50 dark:bg-neutral-900 border-t border-slate-200 dark:border-neutral-800">
            <button
              onClick={() => {
                onLogout();
                onClose();
              }}
              className="w-full py-2.5 rounded-xl border border-rose-200 dark:border-rose-900/50 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-xs font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Log Out</span>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
