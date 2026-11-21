import React, { useState } from 'react';
import { 
  Compass, 
  MapPin, 
  Search, 
  Bell, 
  User as UserIcon, 
  Sun, 
  Moon, 
  Store as StoreIcon, 
  ShieldCheck, 
  ChevronDown,
  Sparkles,
  Navigation
} from 'lucide-react';
import { User, UserRole, CityData } from '../types';
import { INDIAN_CITIES } from '../utils/geo';

interface NavbarProps {
  currentCity: CityData;
  onSelectCity: (city: CityData) => void;
  currentArea: string;
  userLocation: { lat: number; lng: number } | null;
  onDetectLocation: () => void;
  isLocating: boolean;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  currentRole: UserRole;
  onRoleChange: (role: UserRole) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  unreadNotificationsCount: number;
  onOpenNotifications: () => void;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  currentUser: User | null;
  onOpenAiAssistant: () => void;
  isMapOpen: boolean;
  onToggleMap: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentCity,
  onSelectCity,
  currentArea,
  onDetectLocation,
  isLocating,
  searchQuery,
  onSearchChange,
  currentRole,
  onRoleChange,
  isDarkMode,
  onToggleDarkMode,
  unreadNotificationsCount,
  onOpenNotifications,
  onOpenAuth,
  onOpenProfile,
  currentUser,
  onOpenAiAssistant,
  isMapOpen,
  onToggleMap
}) => {
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#121212]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#262626] transition-colors">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-2 sm:gap-4">
          
          {/* Logo & Brand Identity */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#FFC107] via-amber-400 to-yellow-300 flex items-center justify-center shadow-md shadow-amber-500/20 text-[#121212] font-extrabold text-xl">
                <span>🐝</span>
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xl font-black tracking-tight text-slate-900 dark:text-white font-heading">
                    DEAL<span className="text-[#FFC107]">BEE</span>
                  </span>
                  <span className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-[#FFC107] rounded border border-amber-300 dark:border-[#FFC107]/40 uppercase tracking-wider">
                    India
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-neutral-400 font-medium hidden md:block">
                  Live Mall & Brand Offers
                </p>
              </div>
            </div>

            {/* City Selector Dropdown */}
            <div className="relative">
              <button
                onClick={() => setCityDropdownOpen(!cityDropdownOpen)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#1E1E1E] hover:bg-slate-200 dark:hover:bg-[#282828] text-xs font-semibold text-slate-800 dark:text-neutral-200 transition-colors border border-slate-200/60 dark:border-[#2E2E2E]"
                title="Select City"
              >
                <MapPin className="w-3.5 h-3.5 text-[#FFC107] shrink-0" />
                <span className="max-w-[85px] sm:max-w-none truncate">{currentCity.name}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {cityDropdownOpen && (
                <div className="absolute left-0 mt-1.5 w-52 bg-white dark:bg-[#1E1E1E] rounded-xl shadow-xl border border-slate-200 dark:border-[#2E2E2E] py-1.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-400 border-b border-slate-100 dark:border-[#262626]">
                    Select Metropolitan Hub
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {INDIAN_CITIES.map(city => (
                      <button
                        key={city.name}
                        onClick={() => {
                          onSelectCity(city);
                          setCityDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center justify-between hover:bg-amber-50 dark:hover:bg-[#282828] transition-colors ${
                          currentCity.name === city.name 
                            ? 'text-amber-600 dark:text-[#FFC107] font-bold bg-amber-50/60 dark:bg-amber-950/30' 
                            : 'text-slate-700 dark:text-neutral-300'
                        }`}
                      >
                        <span>{city.name}</span>
                        <span className="text-[10px] text-slate-400">{city.state}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Search bar */}
          <div className="hidden lg:flex flex-1 max-w-md mx-2">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search Zara, Croma, 50% Off, Phoenix Mall..."
                className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-100 dark:bg-[#1E1E1E] text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-neutral-500 border border-transparent dark:border-[#2E2E2E] focus:border-[#FFC107] dark:focus:border-[#FFC107] focus:bg-white dark:focus:bg-[#222222] outline-none transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-white"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            
            {/* GPS Auto-Detect Button */}
            <button
              onClick={onDetectLocation}
              disabled={isLocating}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
                isLocating 
                  ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 animate-pulse' 
                  : 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30'
              }`}
              title="Detect Current GPS Location"
            >
              <Navigation className={`w-3.5 h-3.5 ${isLocating ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">
                {isLocating ? 'Detecting...' : (currentArea ? currentArea : 'GPS')}
              </span>
            </button>

            {/* Map Toggle Button */}
            <button
              onClick={onToggleMap}
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                isMapOpen
                  ? 'bg-[#FFC107] text-[#121212] shadow-sm shadow-amber-500/30 font-bold'
                  : 'bg-slate-100 dark:bg-[#1E1E1E] text-slate-700 dark:text-neutral-300 hover:bg-slate-200 dark:hover:bg-[#282828] border border-slate-200 dark:border-[#2E2E2E]'
              }`}
              title="Toggle Fullscreen Map View"
            >
              <Compass className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Map</span>
            </button>

            {/* Ask BeeAI Chat Button */}
            <button
              onClick={onOpenAiAssistant}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-[#FFC107] to-amber-400 hover:from-amber-400 hover:to-yellow-400 text-[#121212] font-black text-xs shadow-sm shadow-amber-500/20 transition-all hover:scale-[1.02]"
              title="Ask BeeAI Concierge"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask BeeAI</span>
            </button>

            {/* Notifications Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-lg text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-[#1E1E1E] transition-colors"
              title="Notifications & Nearby Alerts"
            >
              <Bell className="w-4 h-4" />
              {unreadNotificationsCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#FFC107] text-[10px] font-extrabold text-[#121212] flex items-center justify-center animate-pulse">
                  {unreadNotificationsCount}
                </span>
              )}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              className="p-2 rounded-lg text-slate-600 dark:text-neutral-300 hover:bg-slate-100 dark:hover:bg-[#1E1E1E] transition-colors"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-[#FFC107]" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Role Switcher (Customer / Merchant / Admin) */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-900 text-white dark:bg-[#FFC107] dark:text-[#121212] text-xs font-bold transition-transform active:scale-95 shadow-sm"
              >
                {currentRole === 'customer' && <UserIcon className="w-3.5 h-3.5" />}
                {currentRole === 'merchant' && <StoreIcon className="w-3.5 h-3.5 text-amber-400 dark:text-[#121212]" />}
                {currentRole === 'admin' && <ShieldCheck className="w-3.5 h-3.5 text-red-400 dark:text-red-700" />}
                <span className="capitalize">{currentRole}</span>
                <ChevronDown className="w-3 h-3 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white dark:bg-[#1E1E1E] rounded-xl shadow-xl border border-slate-200 dark:border-[#2E2E2E] py-1.5 z-50 animate-in fade-in duration-150">
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 dark:text-neutral-400 uppercase tracking-wider border-b border-slate-100 dark:border-[#262626]">
                    Switch Workspace Role
                  </div>
                  <button
                    onClick={() => {
                      onRoleChange('customer');
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-[#282828] ${
                      currentRole === 'customer' ? 'text-amber-600 dark:text-[#FFC107] font-bold bg-amber-50/50 dark:bg-neutral-800/80' : 'text-slate-700 dark:text-neutral-300'
                    }`}
                  >
                    <UserIcon className="w-3.5 h-3.5" />
                    <span>Customer Mode</span>
                  </button>
                  <button
                    onClick={() => {
                      onRoleChange('merchant');
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-[#282828] ${
                      currentRole === 'merchant' ? 'text-amber-600 dark:text-[#FFC107] font-bold bg-amber-50/50 dark:bg-neutral-800/80' : 'text-slate-700 dark:text-neutral-300'
                    }`}
                  >
                    <StoreIcon className="w-3.5 h-3.5 text-amber-500" />
                    <span>Merchant Dashboard</span>
                  </button>
                  <button
                    onClick={() => {
                      onRoleChange('admin');
                      setRoleDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-medium flex items-center gap-2 hover:bg-amber-50 dark:hover:bg-[#282828] ${
                      currentRole === 'admin' ? 'text-amber-600 dark:text-[#FFC107] font-bold bg-amber-50/50 dark:bg-neutral-800/80' : 'text-slate-700 dark:text-neutral-300'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
                    <span>Admin Panel</span>
                  </button>
                </div>
              )}
            </div>

            {/* Profile Avatar / Auth */}
            {currentUser ? (
              <button
                onClick={onOpenProfile}
                className="flex items-center gap-1.5 p-1 rounded-full ring-2 ring-amber-400 hover:opacity-90 transition-opacity"
                title="Open Profile & Saved Offers"
              >
                <img
                  src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&auto=format&fit=crop&q=80'}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
              </button>
            ) : (
              <button
                onClick={onOpenAuth}
                className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-[#121212] font-bold text-xs transition-colors"
              >
                Sign In
              </button>
            )}

          </div>

        </div>

        {/* Mobile Search Bar Row */}
        <div className="lg:hidden pb-3 pt-1">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search Zara, Croma, 50% Off, Phoenix Mall..."
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-100 dark:bg-neutral-800 text-slate-900 dark:text-white placeholder-slate-400 border border-transparent focus:border-amber-500 outline-none"
            />
          </div>
        </div>

      </div>
    </header>
  );
};
