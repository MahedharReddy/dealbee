import React, { useState } from 'react';
import { Offer, User } from '../types';
import { Sparkles, TrendingUp, Flame, Award, ChevronRight, MessageSquareCode } from 'lucide-react';
import { OfferCard } from './OfferCard';

interface AiRecommendationsProps {
  offers: Offer[];
  savedOfferIds: string[];
  onToggleSave: (offerId: string) => void;
  onRedeem: (offer: Offer) => void;
  currentUser: User | null;
  currentCityName: string;
  onOpenAiAssistant: () => void;
  onSelectOnMap?: (offer: Offer) => void;
}

export const AiRecommendationsSection: React.FC<AiRecommendationsProps> = ({
  offers,
  savedOfferIds,
  onToggleSave,
  onRedeem,
  currentUser,
  currentCityName,
  onOpenAiAssistant,
  onSelectOnMap
}) => {
  const [activeTab, setActiveTab] = useState<'forYou' | 'trending' | 'bestDeals'>('forYou');

  // Intelligent categorization of deals
  const forYouOffers = offers.filter(o => 
    (currentUser?.favoriteBrands || ['Zara', 'Croma', 'Starbucks']).some(b => b.toLowerCase() === o.brandName.toLowerCase()) ||
    (currentUser?.favoriteCategories || ['fashion', 'electronics']).includes(o.category)
  ).slice(0, 4);

  const trendingOffers = [...offers]
    .sort((a, b) => b.viewsCount - a.viewsCount)
    .slice(0, 4);

  const bestDealsOffers = [...offers]
    .sort((a, b) => b.discountPercent - a.discountPercent)
    .slice(0, 4);

  const displayOffers = 
    activeTab === 'forYou' 
      ? (forYouOffers.length > 0 ? forYouOffers : offers.slice(0, 4))
      : activeTab === 'trending'
      ? trendingOffers
      : bestDealsOffers;

  return (
    <section className="py-6 px-4 sm:px-6 max-w-7xl mx-auto">
      
      {/* Section Header with BeeAI Insight */}
      <div className="bg-gradient-to-r from-amber-500/15 via-yellow-500/10 to-amber-500/5 dark:from-[#1E190A] dark:via-[#161616] dark:to-[#141414] border border-amber-300/50 dark:border-[#2E2612] rounded-3xl p-5 sm:p-6 mb-6 shadow-sm">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#FFC107] to-yellow-300 text-[#121212] flex items-center justify-center font-black text-xl shadow-md shadow-amber-500/30 shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white font-heading">
                  BeeAI Smart Recommendations
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FFC107] text-[#121212] uppercase tracking-wider">
                  Live AI Engine
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-neutral-300 mt-1 max-w-2xl">
                Personalized retail offers curated for {currentUser?.name || 'you'} in {currentCityName}, matching your favorite brands and high-value outlet promotions.
              </p>
            </div>
          </div>

          <button
            onClick={onOpenAiAssistant}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#121212] text-[#FFC107] dark:bg-[#FFC107] dark:text-[#121212] font-black text-xs shadow-md hover:scale-105 active:scale-95 transition-all shrink-0 self-start sm:self-center"
          >
            <MessageSquareCode className="w-4 h-4" />
            <span>Chat with BeeAI</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Tab Switchers */}
        <div className="flex items-center gap-2 mt-5 pt-4 border-t border-amber-200/50 dark:border-[#2E2612] overflow-x-auto no-scrollbar">
          
          <button
            onClick={() => setActiveTab('forYou')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'forYou'
                ? 'bg-[#FFC107] text-[#121212] shadow-sm shadow-amber-500/20'
                : 'bg-white/80 dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-[#282828] border border-transparent dark:border-[#2E2E2E]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Recommended For You</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/10 font-bold">
              {forYouOffers.length || 4}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('trending')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'trending'
                ? 'bg-[#FFC107] text-[#121212] shadow-sm shadow-amber-500/20'
                : 'bg-white/80 dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-[#282828] border border-transparent dark:border-[#2E2E2E]'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Trending Near You</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/10 font-bold">
              {trendingOffers.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('bestDeals')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ${
              activeTab === 'bestDeals'
                ? 'bg-[#FFC107] text-[#121212] shadow-sm shadow-amber-500/20'
                : 'bg-white/80 dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 hover:bg-white dark:hover:bg-[#282828] border border-transparent dark:border-[#2E2E2E]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-500" />
            <span>Best Deals Today (50%+ Off)</span>
            <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-black/10 dark:bg-white/10 font-bold">
              {bestDealsOffers.length}
            </span>
          </button>

        </div>

      </div>

      {/* Grid of AI Recommended Offers */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {displayOffers.map(offer => (
          <OfferCard
            key={offer.id}
            offer={offer}
            isSaved={savedOfferIds.includes(offer.id)}
            onToggleSave={onToggleSave}
            onRedeem={onRedeem}
            onSelectOnMap={onSelectOnMap}
          />
        ))}
      </div>

    </section>
  );
};
