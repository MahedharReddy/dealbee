import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  Offer, 
  Store, 
  User, 
  UserRole, 
  RadiusFilter, 
  CategoryType, 
  CityData, 
  DealAlertNotification 
} from './types';
import { INDIAN_CITIES, calculateDistanceKm, estimateTravelTime, getClosestCity } from './utils/geo';
import { MOCK_USER, INITIAL_NOTIFICATIONS } from './data/seedData';
import { Navbar } from './components/Navbar';
import { LocationBanner } from './components/LocationBanner';
import { CategoryBar } from './components/CategoryBar';
import { InteractiveMap } from './components/InteractiveMap';
import { OfferCard } from './components/OfferCard';
import { AiRecommendationsSection } from './components/AiRecommendationsSection';
import { AiAssistantDrawer } from './components/AiAssistantDrawer';
import { RedemptionModal } from './components/RedemptionModal';
import { MerchantDashboard } from './components/MerchantDashboard';
import { AdminPanel } from './components/AdminPanel';
import { AuthModal } from './components/AuthModal';
import { UserProfileDrawer } from './components/UserProfileDrawer';
import { NotificationsModal } from './components/NotificationsModal';
import { 
  MapPin, 
  Sparkles, 
  SlidersHorizontal, 
  ShieldCheck, 
  Store as StoreIcon, 
  Compass, 
  Tag,
  Search,
  Filter,
  ArrowUpDown
} from 'lucide-react';

export function App() {
  // Theme state - defaults to Elegant Dark theme
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('dealbee_theme');
    if (saved !== null) {
      return saved === 'dark';
    }
    return true; // Default to Elegant Dark theme
  });

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('dealbee_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('dealbee_theme', 'light');
    }
  }, [isDarkMode]);

  // Role & Auth state
  const [currentRole, setCurrentRole] = useState<UserRole>('customer');
  const [currentUser, setCurrentUser] = useState<User | null>(MOCK_USER);

  // City & Location state
  const [currentCity, setCurrentCity] = useState<CityData>(INDIAN_CITIES[0]); // Mumbai
  const [currentArea, setCurrentArea] = useState<string>('Kurla West');
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>({
    lat: 19.0863,
    lng: 72.8890 // Phoenix Marketcity Kurla coordinates
  });
  const [selectedRadius, setSelectedRadius] = useState<RadiusFilter>(10);
  const [isLocating, setIsLocating] = useState<boolean>(false);
  const [isLiveTracking, setIsLiveTracking] = useState<boolean>(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType | 'all'>('all');
  const [selectedBrand, setSelectedBrand] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<'distance' | 'discount' | 'popular'>('distance');

  // Core Data state
  const [offers, setOffers] = useState<Offer[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [notifications, setNotifications] = useState<DealAlertNotification[]>(INITIAL_NOTIFICATIONS);
  const [savedOfferIds, setSavedOfferIds] = useState<string[]>(MOCK_USER.savedOfferIds);

  // Modals & Drawers state
  const [selectedOfferForRedeem, setSelectedOfferForRedeem] = useState<Offer | null>(null);
  const [selectedMapOffer, setSelectedMapOffer] = useState<Offer | null>(null);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState<boolean>(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [isProfileOpen, setIsProfileOpen] = useState<boolean>(false);
  const [isMapFullscreen, setIsMapFullscreen] = useState<boolean>(false);

  // Fetch initial stores and offers
  const fetchOffers = useCallback(async () => {
    try {
      let url = `/api/offers?radius=${selectedRadius}`;
      if (userCoords) {
        url += `&lat=${userCoords.lat}&lng=${userCoords.lng}`;
      } else {
        url += `&city=${encodeURIComponent(currentCity.name)}`;
      }
      if (selectedCategory !== 'all') {
        url += `&category=${selectedCategory}`;
      }
      if (selectedBrand) {
        url += `&brand=${encodeURIComponent(selectedBrand)}`;
      }
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(url);
      const data = await res.json();
      if (data.offers) {
        setOffers(data.offers);
      }
    } catch (err) {
      console.error('Failed to load offers:', err);
    }
  }, [userCoords, selectedRadius, currentCity, selectedCategory, selectedBrand, searchQuery]);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  // Fetch stores
  useEffect(() => {
    fetch('/api/stores')
      .then(r => r.json())
      .then(data => {
        if (data.stores) setStores(data.stores);
      })
      .catch(err => console.error(err));
  }, []);

  // Browser Geolocation Detection
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserCoords({ lat: latitude, lng: longitude });
        const closest = getClosestCity(latitude, longitude);
        setCurrentCity(closest);
        setCurrentArea(closest.popularAreas[0] || 'Local Area');
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation access fallback:', err.message);
        // Fallback to high-traffic shopping mall coords (Phoenix Marketcity Mumbai)
        setUserCoords({ lat: 19.0863, lng: 72.8890 });
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  // Switch City
  const handleSelectCity = (city: CityData) => {
    setCurrentCity(city);
    setCurrentArea(city.popularAreas[0]);
    setUserCoords({ lat: city.lat, lng: city.lng });
  };

  // Toggle Save Offer
  const handleToggleSave = (offerId: string) => {
    setSavedOfferIds(prev => {
      const exists = prev.includes(offerId);
      const updated = exists ? prev.filter(id => id !== offerId) : [...prev, offerId];
      if (currentUser) {
        setCurrentUser({ ...currentUser, savedOfferIds: updated });
      }
      return updated;
    });

    // Track save on server
    fetch(`/api/offers/${offerId}/save`, { method: 'POST' }).catch(() => {});
  };

  // Offer Redemption Callback
  const handleRedemptionSuccess = (offerId: string, savings: number) => {
    if (currentUser) {
      const matched = offers.find(o => o.id === offerId);
      if (matched) {
        const newHistory = [
          {
            id: `hist-${Date.now()}`,
            offerId: matched.id,
            storeName: matched.storeName,
            brandName: matched.brandName,
            title: matched.title,
            discountPercent: matched.discountPercent,
            redeemedAt: new Date().toISOString(),
            savingsEstimated: savings
          },
          ...currentUser.shoppingHistory
        ];
        setCurrentUser({ ...currentUser, shoppingHistory: newHistory });
      }
    }
  };

  // Simulate nearby geofence deal alert
  const handleSimulateNearbyAlert = async () => {
    try {
      const res = await fetch('/api/notifications/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lat: userCoords?.lat || 19.0863,
          lng: userCoords?.lng || 72.8890
        })
      });
      const data = await res.json();
      if (data.notification) {
        setNotifications(prev => [data.notification, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Mark all notifications read
  const handleMarkAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
  };

  // Count offers by category
  const offerCountsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    offers.forEach(o => {
      counts[o.category] = (counts[o.category] || 0) + 1;
    });
    return counts;
  }, [offers]);

  // Saved offers list
  const savedOffersList = useMemo(() => {
    return offers.filter(o => savedOfferIds.includes(o.id));
  }, [offers, savedOfferIds]);

  // Filtered & Sorted offers
  const processedOffers = useMemo(() => {
    let list = offers.map(offer => {
      if (typeof offer.rating === 'number' && !Number.isNaN(offer.rating)) {
        return offer;
      }
      const matchedStore = stores.find(s => s.id === offer.storeId);
      if (matchedStore) {
        return { ...offer, rating: matchedStore.rating };
      }
      const brandStores = stores.filter(
        s => s.brandName.toLowerCase() === offer.brandName.toLowerCase()
      );
      if (brandStores.length > 0) {
        const avg = brandStores.reduce((sum, s) => sum + s.rating, 0) / brandStores.length;
        return { ...offer, rating: Number(avg.toFixed(1)) };
      }
      return offer;
    });

    // Sort
    if (sortBy === 'distance') {
      list.sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
    } else if (sortBy === 'discount') {
      list.sort((a, b) => b.discountPercent - a.discountPercent);
    } else if (sortBy === 'popular') {
      list.sort((a, b) => b.viewsCount - a.viewsCount);
    }

    return list;
  }, [offers, stores, sortBy]);

  // Merchant actions
  const handleCreateOffer = async (offerData: Partial<Offer>) => {
    const res = await fetch('/api/offers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(offerData)
    });
    const data = await res.json();
    if (data.offer) {
      setOffers(prev => [data.offer, ...prev]);
    }
  };

  const handleDeleteOffer = async (offerId: string) => {
    await fetch(`/api/offers/${offerId}`, { method: 'DELETE' });
    setOffers(prev => prev.filter(o => o.id !== offerId));
  };

  const handleToggleOfferActive = async (offer: Offer) => {
    const res = await fetch(`/api/offers/${offer.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !offer.isActive })
    });
    const data = await res.json();
    if (data.offer) {
      setOffers(prev => prev.map(o => o.id === offer.id ? data.offer : o));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#121212] text-slate-900 dark:text-neutral-100 transition-colors">
      
      {/* 1. Global Navigation Bar */}
      <Navbar
        currentCity={currentCity}
        onSelectCity={handleSelectCity}
        currentArea={currentArea}
        userLocation={userCoords}
        onDetectLocation={handleDetectLocation}
        isLocating={isLocating}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        currentRole={currentRole}
        onRoleChange={setCurrentRole}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        unreadNotificationsCount={notifications.filter(n => !n.isRead).length}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        currentUser={currentUser}
        onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
        isMapOpen={isMapFullscreen}
        onToggleMap={() => setIsMapFullscreen(!isMapFullscreen)}
      />

      {/* 2. Main Content Views (Customer vs Merchant vs Admin) */}
      
      {/* ROLE 1: CUSTOMER VIEW */}
      {currentRole === 'customer' && (
        <main className="flex-1 pb-16">
          
          {/* Location & Radius Discovery Banner */}
          <LocationBanner
            currentCity={currentCity}
            currentArea={currentArea}
            userCoords={userCoords}
            selectedRadius={selectedRadius}
            onSelectRadius={setSelectedRadius}
            isLocating={isLocating}
            onDetectLocation={handleDetectLocation}
            isLiveTracking={isLiveTracking}
            onToggleLiveTracking={() => setIsLiveTracking(!isLiveTracking)}
            totalOffersInRadius={offers.length}
          />

          {/* Category Bar with Brand Chips */}
          <CategoryBar
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            selectedBrand={selectedBrand}
            onSelectBrand={setSelectedBrand}
            offerCountsByCategory={offerCountsByCategory}
          />

          {/* Interactive Map Section */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-amber-500" />
                <h2 className="font-black text-base sm:text-lg text-slate-900 dark:text-white font-heading">
                  Real-Time Nearby Deals Map
                </h2>
                <span className="hidden sm:inline-block text-xs font-semibold text-slate-400">
                  • Click pins for store details & Google Maps navigation
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold">
                <span className="text-slate-400 hidden sm:inline">Active Radius:</span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/30">
                  {selectedRadius} KM Geofence
                </span>
              </div>
            </div>

            <InteractiveMap
              userCoords={userCoords}
              offers={processedOffers}
              stores={stores}
              selectedRadius={selectedRadius}
              selectedOffer={selectedMapOffer}
              onSelectOffer={(offer) => setSelectedMapOffer(offer)}
              onRedeemOffer={(offer) => setSelectedOfferForRedeem(offer)}
              isFullScreen={isMapFullscreen}
              onToggleFullScreen={() => setIsMapFullscreen(!isMapFullscreen)}
            />
          </section>

          {/* BeeAI Curated Recommendations */}
          <AiRecommendationsSection
            offers={processedOffers}
            savedOfferIds={savedOfferIds}
            onToggleSave={handleToggleSave}
            onRedeem={(offer) => setSelectedOfferForRedeem(offer)}
            currentUser={currentUser}
            currentCityName={currentCity.name}
            onOpenAiAssistant={() => setIsAiAssistantOpen(true)}
            onSelectOnMap={(offer) => {
              setSelectedMapOffer(offer);
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
          />

          {/* All Live Offers Grid */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white font-heading">
                  All Active Offers in {currentCity.name}
                </h2>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-0.5">
                  Showing {processedOffers.length} discounts sorted by proximity to your current GPS position.
                </p>
              </div>

              {/* Sort Switcher */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-neutral-400 flex items-center gap-1">
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#FFC107]" /> Sort by:
                </span>
                <div className="flex bg-white dark:bg-[#1E1E1E] p-1 rounded-xl border border-slate-200 dark:border-[#2E2E2E] shadow-sm">
                  <button
                    onClick={() => setSortBy('distance')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      sortBy === 'distance'
                        ? 'bg-[#FFC107] text-[#121212] shadow-sm'
                        : 'text-slate-600 dark:text-neutral-400 hover:text-white'
                    }`}
                  >
                    Nearest
                  </button>
                  <button
                    onClick={() => setSortBy('discount')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      sortBy === 'discount'
                        ? 'bg-[#FFC107] text-[#121212] shadow-sm'
                        : 'text-slate-600 dark:text-neutral-400 hover:text-white'
                    }`}
                  >
                    Highest %
                  </button>
                  <button
                    onClick={() => setSortBy('popular')}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      sortBy === 'popular'
                        ? 'bg-[#FFC107] text-[#121212] shadow-sm'
                        : 'text-slate-600 dark:text-neutral-400 hover:text-white'
                    }`}
                  >
                    Most Popular
                  </button>
                </div>
              </div>

            </div>

            {/* Grid */}
            {processedOffers.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-[#1A1A1A] rounded-3xl border border-slate-200 dark:border-neutral-800 p-8 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto mb-3 font-bold text-xl">
                  🔍
                </div>
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  No offers found within {selectedRadius} KM
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
                  Try widening your discovery radius to 20 KM or 50 KM, or select "All Brands" to see more deals.
                </p>
                <button
                  onClick={() => setSelectedRadius(50)}
                  className="mt-4 px-5 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-black text-xs shadow-md"
                >
                  Expand Discovery Radius to 50 KM
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {processedOffers.map(offer => (
                  <OfferCard
                    key={offer.id}
                    offer={offer}
                    isSaved={savedOfferIds.includes(offer.id)}
                    onToggleSave={handleToggleSave}
                    onRedeem={(o) => setSelectedOfferForRedeem(o)}
                    onSelectOnMap={(o) => {
                      setSelectedMapOffer(o);
                      window.scrollTo({ top: 180, behavior: 'smooth' });
                    }}
                  />
                ))}
              </div>
            )}

          </section>

        </main>
      )}

      {/* ROLE 2: MERCHANT VIEW */}
      {currentRole === 'merchant' && (
        <main className="flex-1">
          <MerchantDashboard
            offers={offers}
            stores={stores}
            onCreateOffer={handleCreateOffer}
            onDeleteOffer={handleDeleteOffer}
            onToggleOfferActive={handleToggleOfferActive}
            userCoords={userCoords}
          />
        </main>
      )}

      {/* ROLE 3: ADMIN VIEW */}
      {currentRole === 'admin' && (
        <main className="flex-1">
          <AdminPanel offers={offers} />
        </main>
      )}

      {/* Global Modals & Drawers */}
      
      {/* 1. Counter Voucher QR Redemption Modal */}
      <RedemptionModal
        offer={selectedOfferForRedeem}
        onClose={() => setSelectedOfferForRedeem(null)}
        onRedemptionSuccess={handleRedemptionSuccess}
      />

      {/* 2. Ask BeeAI Interactive Assistant Drawer */}
      <AiAssistantDrawer
        isOpen={isAiAssistantOpen}
        onClose={() => setIsAiAssistantOpen(false)}
        userCoords={userCoords}
        currentRadius={selectedRadius}
        offers={offers}
        onRedeemOffer={(offer) => setSelectedOfferForRedeem(offer)}
      />

      {/* 3. Geo-Alerts & Notifications Modal */}
      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={handleMarkAllRead}
        onSelectNotificationOffer={(offerId) => {
          const matched = offers.find(o => o.id === offerId);
          if (matched) {
            setSelectedOfferForRedeem(matched);
          }
        }}
        onSimulateNearbyAlert={handleSimulateNearbyAlert}
      />

      {/* 4. Multi-Role Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setCurrentRole(user.role);
        }}
      />

      {/* 5. User Profile Drawer */}
      <UserProfileDrawer
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        currentUser={currentUser}
        savedOffers={savedOffersList}
        onToggleSave={handleToggleSave}
        onRedeemOffer={(offer) => setSelectedOfferForRedeem(offer)}
        onLogout={() => {
          setCurrentUser(null);
          setCurrentRole('customer');
        }}
        onUpdateUserFavorites={(brands) => {
          if (currentUser) {
            setCurrentUser({ ...currentUser, favoriteBrands: brands });
          }
        }}
      />

      {/* Footer */}
      <footer className="bg-white dark:bg-[#121212] border-t border-slate-200 dark:border-[#262626] py-8 px-4 sm:px-6 mt-auto">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#FFC107] to-[#FFD54F] flex items-center justify-center font-bold text-sm text-[#121212] shadow-md shadow-amber-500/20">
              🐝
            </div>
            <div>
              <span className="font-extrabold text-sm font-heading text-slate-900 dark:text-white">
                DEAL<span className="text-[#FFC107]">BEE</span> India
              </span>
              <p className="text-[11px] text-slate-500 dark:text-neutral-400">
                India's AI-Powered Location-Based Shopping Offers Discovery Engine
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-slate-500 dark:text-neutral-400">
            <span>Mumbai • Bengaluru • Delhi NCR • Hyderabad • Chennai • Pune</span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold text-amber-600 dark:text-[#FFC107] bg-amber-500/10 px-2.5 py-1 rounded-lg border border-[#FFC107]/30">
              ⚡ Live GPS Tracking Active
            </span>
          </div>
        </div>
      </footer>

    </div>
  );
}

export default App;
