import React, { useState } from 'react';
import { Offer } from '../types';
import { 
  Navigation, 
  Clock, 
  Heart, 
  Share2, 
  QrCode, 
  Building2, 
  MapPin, 
  ExternalLink,
  Star,
  Check
} from 'lucide-react';
import { formatDistance, openGoogleMapsDirections } from '../utils/geo';

interface OfferCardProps {
  offer: Offer;
  storeRating?: number;
  isSaved: boolean;
  onToggleSave: (offerId: string) => void;
  onRedeem: (offer: Offer) => void;
  onSelectOnMap?: (offer: Offer) => void;
}

export const OfferCard: React.FC<OfferCardProps> = ({
  offer,
  storeRating,
  isSaved,
  onToggleSave,
  onRedeem,
  onSelectOnMap
}) => {
  const [copied, setCopied] = useState(false);
  const rawRating = storeRating ?? offer.rating;
  const averageRating =
    typeof rawRating === 'number' && !Number.isNaN(rawRating)
      ? Math.min(5, Math.max(0, rawRating))
      : undefined;
  const roundedStars = averageRating !== undefined ? Math.round(averageRating * 2) / 2 : 0;

  // Calculate days remaining
  const calculateDaysLeft = (endDateStr: string) => {
    const end = new Date(endDateStr).getTime();
    const now = new Date().getTime();
    const diffDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) return 'Ending today';
    if (diffDays === 1) return 'Ending tomorrow';
    return `${diffDays} days left`;
  };

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const shareText = `Check out this ${offer.discountPercent}% OFF deal on ${offer.brandName} at ${offer.storeName} on DEALBEE! Coupon: ${offer.couponCode}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: offer.title,
          text: shareText,
          url: window.location.href,
        });
      } catch (err) {
        // Ignored if cancelled
      }
    } else {
      navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div 
      className="group relative bg-white dark:bg-[#1E1E1E] rounded-2xl border border-slate-200/90 dark:border-[#2E2E2E] hover:border-amber-400/80 dark:hover:border-[#FFC107]/70 shadow-sm hover:shadow-xl dark:shadow-black/40 transition-all duration-300 flex flex-col overflow-hidden"
    >
      
      {/* Banner Image & Overlay Badges */}
      <div className="relative h-44 sm:h-48 w-full overflow-hidden bg-slate-100 dark:bg-neutral-800">
        <img
          src={offer.bannerImage}
          alt={offer.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Discount Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#121212]/90 backdrop-blur-md px-2.5 py-1 rounded-xl border border-[#FFC107]/50 shadow-lg">
          <span className="w-2 h-2 rounded-full bg-[#FFC107] animate-pulse"></span>
          <span className="text-[#FFC107] font-extrabold text-sm font-heading">
            {offer.discountPercent}% OFF
          </span>
        </div>

        {/* Action icons: Save & Share */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            onClick={handleShare}
            className="p-2 rounded-xl bg-[#121212]/70 backdrop-blur-md text-white hover:bg-black transition-colors"
            title="Share Offer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
          </button>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave(offer.id);
            }}
            className={`p-2 rounded-xl backdrop-blur-md transition-colors ${
              isSaved 
                ? 'bg-rose-500 text-white shadow-md shadow-rose-500/30' 
                : 'bg-[#121212]/70 text-white hover:bg-black hover:text-rose-400'
            }`}
            title={isSaved ? 'Remove from Saved' : 'Save Offer'}
          >
            <Heart className={`w-3.5 h-3.5 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Banner Overlays: Brand & Mall Tag */}
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-xs text-white">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md">
            <span>{offer.brandName}</span>
          </div>

          {offer.mallName && (
            <div className="flex items-center gap-1 text-[11px] font-semibold bg-purple-950/80 text-purple-200 border border-purple-500/40 px-2 py-0.5 rounded-md">
              <Building2 className="w-3 h-3" />
              <span className="truncate max-w-[120px]">{offer.mallName}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Content Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        
        <div>
          {/* Average Brand / Store Star Rating */}
          {averageRating !== undefined && (
            <div
              className="flex items-center justify-between gap-2 mb-1.5"
              title={`${offer.storeName} average rating: ${averageRating.toFixed(1)} out of 5`}
              aria-label={`Average rating ${averageRating.toFixed(1)} out of 5`}
            >
              <div className="inline-flex items-center gap-1.5">
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((starIndex) => {
                    const isFull = roundedStars >= starIndex;
                    const isHalf = !isFull && roundedStars >= starIndex - 0.5;
                    return (
                      <span key={starIndex} className="relative inline-flex w-3.5 h-3.5">
                        <Star
                          className={`w-3.5 h-3.5 ${
                            isFull
                              ? 'text-amber-500 dark:text-[#FFC107] fill-amber-500 dark:fill-[#FFC107]'
                              : 'text-slate-300 dark:text-neutral-700'
                          }`}
                        />
                        {isHalf && (
                          <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
                            <Star className="w-3.5 h-3.5 text-amber-500 dark:text-[#FFC107] fill-amber-500 dark:fill-[#FFC107]" />
                          </span>
                        )}
                      </span>
                    );
                  })}
                </div>
                <span className="text-xs font-extrabold text-slate-800 dark:text-neutral-100 tabular-nums">
                  {averageRating.toFixed(1)}
                  <span className="text-[11px] font-semibold text-slate-400 dark:text-neutral-500">/5</span>
                </span>
              </div>
              <span className="text-[11px] font-semibold text-slate-500 dark:text-neutral-400 truncate">
                {offer.brandName}
              </span>
            </div>
          )}

          {/* Title */}
          <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-amber-600 dark:group-hover:text-[#FFC107] transition-colors">
            {offer.title}
          </h3>

          {/* Description */}
          <p className="text-xs text-slate-600 dark:text-neutral-300 mt-1.5 line-clamp-2 leading-relaxed">
            {offer.description}
          </p>

          {/* Price & Savings */}
          {offer.originalPrice && offer.discountedPrice && (
            <div className="flex items-baseline gap-2 mt-2.5">
              <span className="text-lg font-black text-slate-900 dark:text-white font-heading">
                ₹{offer.discountedPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-xs text-slate-400 line-through">
                ₹{offer.originalPrice.toLocaleString('en-IN')}
              </span>
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.2 rounded">
                Save ₹{(offer.originalPrice - offer.discountedPrice).toLocaleString('en-IN')}
              </span>
            </div>
          )}

          {/* Store Location & Timings */}
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-[#2A2A2A] space-y-1">
            <div className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-neutral-400">
              <MapPin className="w-3.5 h-3.5 text-[#FFC107] shrink-0 mt-0.5" />
              <span className="truncate">{offer.storeName} — {offer.storeAddress}</span>
            </div>

            {/* Distance & Travel Time Indicators */}
            <div className="flex items-center gap-3 text-[11px] font-semibold text-slate-500 dark:text-neutral-400 pt-0.5">
              {offer.distanceKm !== undefined && (
                <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                  <Navigation className="w-3 h-3" />
                  {formatDistance(offer.distanceKm)}
                </span>
              )}
              {offer.travelTimeMinutes !== undefined && (
                <span className="flex items-center gap-1 text-slate-600 dark:text-neutral-300">
                  <Clock className="w-3 h-3 text-[#FFC107]" />
                  ~{offer.travelTimeMinutes} mins
                </span>
              )}
              <span className="flex items-center gap-1 text-amber-600 dark:text-[#FFC107] ml-auto font-medium">
                <Clock className="w-3 h-3" />
                {calculateDaysLeft(offer.endDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 pt-3 border-t border-slate-100 dark:border-[#2A2A2A] flex items-center gap-2">
          
          {/* Main Redeem / Claim Button */}
          <button
            onClick={() => onRedeem(offer)}
            className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#FFC107] to-amber-400 hover:from-amber-400 hover:to-yellow-400 text-[#121212] font-black text-xs shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 transition-all hover:scale-[1.02] active:scale-[0.98]"
          >
            <QrCode className="w-4 h-4" />
            <span>Redeem Coupon</span>
          </button>

          {/* View on Map Button */}
          {onSelectOnMap && (
            <button
              onClick={() => onSelectOnMap(offer)}
              className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#2A2A2A] text-slate-700 dark:text-neutral-200 hover:bg-slate-200 dark:hover:bg-[#333333] transition-colors"
              title="Locate on Map"
            >
              <Navigation className="w-4 h-4 text-[#FFC107]" />
            </button>
          )}

          {/* Directions via Google Maps */}
          <button
            onClick={() => openGoogleMapsDirections(offer.lat, offer.lng, offer.storeName)}
            className="p-2.5 rounded-xl bg-slate-100 dark:bg-[#2A2A2A] text-slate-700 dark:text-neutral-200 hover:bg-slate-200 dark:hover:bg-[#333333] transition-colors"
            title="Open Google Maps Directions"
          >
            <ExternalLink className="w-4 h-4 text-sky-400" />
          </button>

        </div>

      </div>

    </div>
  );
};
