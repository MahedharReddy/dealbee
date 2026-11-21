import React, { useEffect, useRef, useState } from 'react';
import { Offer, Store, RadiusFilter } from '../types';
import { openGoogleMapsDirections, formatDistance } from '../utils/geo';
import { Navigation, Maximize2, Minimize2, ExternalLink, Tag, Clock, Store as StoreIcon, X } from 'lucide-react';
import L from 'leaflet';

interface InteractiveMapProps {
  userCoords: { lat: number; lng: number } | null;
  offers: Offer[];
  stores: Store[];
  selectedRadius: RadiusFilter;
  selectedOffer: Offer | null;
  onSelectOffer: (offer: Offer) => void;
  onRedeemOffer: (offer: Offer) => void;
  isFullScreen?: boolean;
  onToggleFullScreen?: () => void;
}

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  userCoords,
  offers,
  stores,
  selectedRadius,
  selectedOffer,
  onSelectOffer,
  onRedeemOffer,
  isFullScreen = false,
  onToggleFullScreen
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markersGroupRef = useRef<L.LayerGroup | null>(null);
  const radiusCircleRef = useRef<L.Circle | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  const [activePopupOffer, setActivePopupOffer] = useState<Offer | null>(null);

  // Default coordinate if none provided (e.g. Bandra/Kurla, Mumbai)
  const defaultCenter = { lat: 19.0760, lng: 72.8777 };
  const centerLat = userCoords ? userCoords.lat : defaultCenter.lat;
  const centerLng = userCoords ? userCoords.lng : defaultCenter.lng;

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapInstanceRef.current) {
      const map = L.map(mapContainerRef.current, {
        center: [centerLat, centerLng],
        zoom: selectedRadius <= 5 ? 14 : selectedRadius <= 15 ? 12 : 10,
        zoomControl: true,
      });

      // High-resolution clean tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors | DEALBEE India',
        maxZoom: 19,
      }).addTo(map);

      markersGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
    }

    return () => {
      // Cleanup on unmount
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update center, radius circle, and markers whenever coords, radius, or offers change
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    // Pan to center smoothly
    map.setView([centerLat, centerLng], selectedRadius <= 5 ? 14 : selectedRadius <= 15 ? 12 : 10);

    // Update or create radius circle
    if (radiusCircleRef.current) {
      radiusCircleRef.current.remove();
    }
    radiusCircleRef.current = L.circle([centerLat, centerLng], {
      radius: selectedRadius * 1000, // convert km to meters
      color: '#FFC107',
      fillColor: '#FFC107',
      fillOpacity: 0.1,
      weight: 2,
      dashArray: '6, 6'
    }).addTo(map);

    // Update User Position Marker with live pulse
    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
    }

    const userIcon = L.divIcon({
      className: 'dealbee-user-marker',
      html: `
        <div style="position: relative; width: 24px; height: 24px;">
          <div style="position: absolute; inset: -8px; background-color: rgba(59, 130, 246, 0.35); border-radius: 9999px; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
          <div style="position: relative; width: 24px; height: 24px; background-color: #2563EB; border: 3px solid #FFFFFF; border-radius: 9999px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.3); display: flex; align-items: center; justify-content: center;">
            <div style="width: 8px; height: 8px; background-color: #FFFFFF; border-radius: 9999px;"></div>
          </div>
        </div>
      `,
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    });

    userMarkerRef.current = L.marker([centerLat, centerLng], { icon: userIcon })
      .addTo(map)
      .bindTooltip('Your Current GPS Location', { direction: 'top', offset: [0, -10] });

    // Clear old store markers
    if (markersGroupRef.current) {
      markersGroupRef.current.clearLayers();
    }

    // Add Store / Offer Pins
    offers.forEach(offer => {
      const isSelected = selectedOffer?.id === offer.id;
      
      // Pin styling based on category
      let pinBg = '#FFC107'; // amber
      let pinText = '#121212';
      let iconEmoji = '🏷️';
      
      if (offer.category === 'electronics') {
        pinBg = '#3B82F6';
        pinText = '#FFFFFF';
        iconEmoji = '⚡';
      } else if (offer.category === 'malls') {
        pinBg = '#8B5CF6';
        pinText = '#FFFFFF';
        iconEmoji = '🏢';
      } else if (offer.category === 'food') {
        pinBg = '#F43F5E';
        pinText = '#FFFFFF';
        iconEmoji = '🍔';
      } else if (offer.category === 'groceries') {
        pinBg = '#10B981';
        pinText = '#FFFFFF';
        iconEmoji = '🛒';
      }

      const markerHtml = `
        <div style="position: relative; cursor: pointer; transform: ${isSelected ? 'scale(1.2)' : 'scale(1)'}; transition: transform 0.2s;">
          <div style="
            background: ${pinBg};
            color: ${pinText};
            font-weight: 800;
            font-size: 11px;
            padding: 4px 8px;
            border-radius: 12px;
            box-shadow: 0 4px 10px rgba(0,0,0,0.3);
            border: 2px solid ${isSelected ? '#FFFFFF' : '#121212'};
            display: flex;
            align-items: center;
            gap: 4px;
            white-space: nowrap;
          ">
            <span>${iconEmoji}</span>
            <span>${offer.discountPercent}% OFF</span>
          </div>
          <div style="
            width: 0; 
            height: 0; 
            border-left: 6px solid transparent;
            border-right: 6px solid transparent;
            border-top: 7px solid ${pinBg};
            margin: 0 auto;
          "></div>
        </div>
      `;

      const customPin = L.divIcon({
        className: 'dealbee-store-pin',
        html: markerHtml,
        iconSize: [80, 36],
        iconAnchor: [40, 36],
      });

      const marker = L.marker([offer.lat, offer.lng], { icon: customPin });

      marker.on('click', () => {
        setActivePopupOffer(offer);
        onSelectOffer(offer);
      });

      markersGroupRef.current?.addLayer(marker);
    });

    // Invalidate size in case container size changed
    setTimeout(() => {
      map.invalidateSize();
    }, 200);

  }, [offers, centerLat, centerLng, selectedRadius, selectedOffer]);

  // Recalculate size when fullscreen is toggled
  useEffect(() => {
    if (mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 300);
    }
  }, [isFullScreen]);

  return (
    <div className={`relative overflow-hidden bg-slate-100 dark:bg-neutral-900 ${
      isFullScreen 
        ? 'fixed inset-0 z-50 w-screen h-screen' 
        : 'w-full h-80 sm:h-96 md:h-[420px] rounded-2xl border border-slate-200 dark:border-neutral-800 shadow-sm'
    }`}>
      
      {/* Map Canvas */}
      <div ref={mapContainerRef} className="w-full h-full z-10" />

      {/* Floating Map Controls Header */}
      <div className="absolute top-3 right-3 z-20 flex items-center gap-2">
        {onToggleFullScreen && (
          <button
            onClick={onToggleFullScreen}
            className="p-2 rounded-xl bg-white/95 dark:bg-[#1E1E1E]/95 backdrop-blur-md shadow-md text-slate-800 dark:text-neutral-200 hover:bg-white border border-slate-200 dark:border-neutral-700 transition-transform active:scale-95"
            title={isFullScreen ? 'Exit Full Screen' : 'Full Screen Map'}
          >
            {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        )}
      </div>

      {/* Map Legend Overlay */}
      <div className="absolute bottom-3 left-3 z-20 hidden sm:flex items-center gap-2 bg-white/90 dark:bg-[#1E1E1E]/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/80 dark:border-neutral-700/80 shadow-md text-[11px] font-semibold text-slate-700 dark:text-neutral-300">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400"></span> Fashion
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500"></span> Electronics
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span> Malls
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Food
        </span>
        <span className="flex items-center gap-1 text-slate-400">
          | Radius: {selectedRadius} KM
        </span>
      </div>

      {/* Active Pin Store Popup Card */}
      {activePopupOffer && (
        <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-30 w-72 sm:w-80 bg-white dark:bg-[#1E1E1E] rounded-2xl shadow-2xl border border-amber-400/40 p-3.5 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded-md bg-amber-500 text-[#121212] font-extrabold text-xs">
                {activePopupOffer.discountPercent}% OFF
              </span>
              <span className="text-[11px] font-bold text-slate-500 dark:text-neutral-400 uppercase">
                {activePopupOffer.brandName}
              </span>
            </div>
            <button
              onClick={() => setActivePopupOffer(null)}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-0.5 rounded-md"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1.5 line-clamp-1">
            {activePopupOffer.title}
          </h4>

          <div className="flex items-center gap-1 text-xs text-slate-600 dark:text-neutral-300 mt-1">
            <StoreIcon className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">{activePopupOffer.storeName}</span>
          </div>

          <div className="flex items-center gap-3 mt-2 text-[11px] font-medium text-slate-500 dark:text-neutral-400">
            {activePopupOffer.distanceKm !== undefined && (
              <span className="flex items-center gap-1">
                <Navigation className="w-3 h-3 text-emerald-500" />
                {formatDistance(activePopupOffer.distanceKm)}
              </span>
            )}
            {activePopupOffer.travelTimeMinutes !== undefined && (
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-500" />
                ~{activePopupOffer.travelTimeMinutes} mins away
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-100 dark:border-neutral-800">
            <button
              onClick={() => onRedeemOffer(activePopupOffer)}
              className="flex-1 py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-[#121212] font-bold text-xs shadow-sm transition-colors text-center"
            >
              Get Coupon Code
            </button>
            <button
              onClick={() => openGoogleMapsDirections(activePopupOffer.lat, activePopupOffer.lng, activePopupOffer.storeName)}
              className="p-1.5 rounded-xl bg-slate-100 dark:bg-neutral-800 hover:bg-slate-200 dark:hover:bg-neutral-700 text-slate-700 dark:text-neutral-200 border border-slate-200 dark:border-neutral-700 transition-colors"
              title="Directions in Google Maps"
            >
              <ExternalLink className="w-4 h-4 text-blue-500" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
