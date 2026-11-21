import React, { useState } from 'react';
import { DealAlertNotification, Offer } from '../types';
import { Bell, X, Navigation, Clock, Tag, Sparkles, CheckCheck, Radio } from 'lucide-react';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: DealAlertNotification[];
  onMarkAllAsRead: () => void;
  onSelectNotificationOffer: (offerId: string) => void;
  onSimulateNearbyAlert: () => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  notifications,
  onMarkAllAsRead,
  onSelectNotificationOffer,
  onSimulateNearbyAlert
}) => {
  const [filter, setFilter] = useState<'all' | 'nearby' | 'expiring' | 'brand'>('all');

  if (!isOpen) return null;

  const filteredNotifs = filter === 'all' 
    ? notifications 
    : notifications.filter(n => n.type === filter);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#1E1E1E] w-full max-w-lg rounded-3xl shadow-2xl border border-amber-400/40 overflow-hidden relative flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-amber-500 to-yellow-400 px-6 py-4 text-[#121212] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#121212] text-amber-400">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight font-heading">
                DealBee Geo-Alerts
              </h3>
              <p className="text-[11px] font-semibold text-slate-900/80">
                Proximity alerts & expiring brand promotions
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full hover:bg-black/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Pills & Simulator */}
        <div className="p-3 bg-slate-50 dark:bg-neutral-900 border-b border-slate-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                filter === 'all' ? 'bg-amber-500 text-[#121212]' : 'text-slate-500'
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter('nearby')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                filter === 'nearby' ? 'bg-amber-500 text-[#121212]' : 'text-slate-500'
              }`}
            >
              Nearby
            </button>
            <button
              onClick={() => setFilter('expiring')}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                filter === 'expiring' ? 'bg-amber-500 text-[#121212]' : 'text-slate-500'
              }`}
            >
              Expiring
            </button>
          </div>

          {/* Simulate Geofence Button */}
          <button
            onClick={onSimulateNearbyAlert}
            className="flex items-center gap-1 px-3 py-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-bold shadow-sm transition-all active:scale-95"
            title="Simulate walking near a shopping mall store"
          >
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>Simulate Geofence Alert</span>
          </button>
        </div>

        {/* Notification Stream */}
        <div className="p-4 overflow-y-auto flex-1 space-y-2.5">
          {filteredNotifs.length === 0 ? (
            <div className="text-center py-12 text-slate-400 text-xs">
              No notifications matching this filter.
            </div>
          ) : (
            filteredNotifs.map(notif => (
              <div
                key={notif.id}
                onClick={() => {
                  if (notif.offerId) {
                    onSelectNotificationOffer(notif.offerId);
                    onClose();
                  }
                }}
                className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                  notif.isRead
                    ? 'bg-slate-50 dark:bg-neutral-900 border-slate-200 dark:border-neutral-800'
                    : 'bg-amber-50/70 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800 shadow-sm'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-extrabold text-xs text-slate-900 dark:text-white">
                    {notif.title}
                  </span>
                  <span className="text-[10px] text-slate-400 shrink-0">
                    {notif.timestamp}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-neutral-300 mt-1">
                  {notif.message}
                </p>
                {notif.offerId && (
                  <span className="inline-block text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline mt-2">
                    View Deal Details →
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-slate-50 dark:bg-neutral-900 border-t border-slate-200 dark:border-neutral-800 flex justify-between items-center">
          <button
            onClick={onMarkAllAsRead}
            className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white flex items-center gap-1 font-semibold"
          >
            <CheckCheck className="w-3.5 h-3.5" />
            <span>Mark all as read</span>
          </button>
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-200 dark:bg-neutral-800 text-slate-800 dark:text-white text-xs font-bold"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};
