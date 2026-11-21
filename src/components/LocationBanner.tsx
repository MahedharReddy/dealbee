import React from 'react';
import { MapPin, Navigation, Radio, RefreshCw, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { RadiusFilter, CityData } from '../types';

interface LocationBannerProps {
  currentCity: CityData;
  currentArea: string;
  userCoords: { lat: number; lng: number } | null;
  selectedRadius: RadiusFilter;
  onSelectRadius: (radius: RadiusFilter) => void;
  isLocating: boolean;
  onDetectLocation: () => void;
  isLiveTracking: boolean;
  onToggleLiveTracking: () => void;
  totalOffersInRadius: number;
}

const RADIUS_OPTIONS: RadiusFilter[] = [1, 2, 5, 10, 20, 50];

export const LocationBanner: React.FC<LocationBannerProps> = ({
  currentCity,
  currentArea,
  userCoords,
  selectedRadius,
  onSelectRadius,
  isLocating,
  onDetectLocation,
  isLiveTracking,
  onToggleLiveTracking,
  totalOffersInRadius
}) => {
  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-yellow-500/10 dark:from-[#1E190A] dark:via-[#161616] dark:to-[#1A1608] border-b border-amber-200/60 dark:border-[#2E2612] py-3.5 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
        
        {/* Location & GPS Status Info */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 dark:bg-[#FFC107]/20 text-amber-600 dark:text-[#FFC107] flex items-center justify-center border border-amber-400/40 dark:border-[#FFC107]/40">
              <MapPin className="w-5 h-5" />
            </div>
            {isLiveTracking && (
              <span className="absolute -top-1 -right-1 flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
              </span>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-bold text-slate-900 dark:text-white">
                {currentArea || currentCity.popularAreas[0]}, {currentCity.name}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                <CheckCircle2 className="w-3 h-3" /> GPS Active
              </span>
              {userCoords && (
                <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono hidden sm:inline">
                  [{userCoords.lat.toFixed(4)}, {userCoords.lng.toFixed(4)}]
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-neutral-400">
              Found <span className="font-bold text-amber-600 dark:text-[#FFC107]">{totalOffersInRadius} verified offers</span> within your selected {selectedRadius} KM discovery radius.
            </p>
          </div>
        </div>

        {/* Radius Filters & Live GPS Tracking Toggle */}
        <div className="flex items-center gap-2 flex-wrap">
          
          {/* Live GPS Toggle */}
          <button
            onClick={onToggleLiveTracking}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              isLiveTracking
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/30'
                : 'bg-white dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 border border-slate-200 dark:border-[#2E2E2E] hover:bg-slate-50'
            }`}
            title="Toggle Continuous GPS Tracking"
          >
            <Radio className={`w-3.5 h-3.5 ${isLiveTracking ? 'animate-pulse' : ''}`} />
            <span>{isLiveTracking ? 'Live GPS: ON' : 'Live GPS: OFF'}</span>
          </button>

          {/* Detect Location Button */}
          <button
            onClick={onDetectLocation}
            disabled={isLocating}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-white dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 border border-slate-200 dark:border-[#2E2E2E] hover:bg-slate-50 dark:hover:bg-[#282828] transition-colors"
            title="Refresh GPS Coordinates"
          >
            <RefreshCw className={`w-3 h-3 ${isLocating ? 'animate-spin text-[#FFC107]' : ''}`} />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          {/* Radius Selector Pills */}
          <div className="flex items-center gap-1 bg-white dark:bg-[#1E1E1E] p-1 rounded-xl border border-slate-200 dark:border-[#2E2E2E] shadow-sm">
            <span className="text-[10px] font-bold text-slate-400 dark:text-neutral-400 px-1.5 hidden lg:inline flex items-center gap-0.5">
              <SlidersHorizontal className="w-3 h-3" /> Radius:
            </span>
            {RADIUS_OPTIONS.map(radius => (
              <button
                key={radius}
                onClick={() => onSelectRadius(radius)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                  selectedRadius === radius
                    ? 'bg-[#FFC107] text-[#121212] shadow-sm shadow-amber-500/20'
                    : 'text-slate-600 dark:text-neutral-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {radius} KM
              </button>
            ))}
          </div>

        </div>

      </div>
    </div>
  );
};
