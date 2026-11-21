import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Offer } from '../types';
import { X, Copy, Check, QrCode, Store, MapPin, Calendar, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { openGoogleMapsDirections } from '../utils/geo';

interface RedemptionModalProps {
  offer: Offer | null;
  onClose: () => void;
  onRedemptionSuccess?: (offerId: string, savings: number) => void;
}

export const RedemptionModal: React.FC<RedemptionModalProps> = ({
  offer,
  onClose,
  onRedemptionSuccess
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);
  const [isRedeeming, setIsRedeeming] = useState<boolean>(false);
  const [redeemedVoucher, setRedeemedVoucher] = useState<string | null>(null);

  useEffect(() => {
    if (!offer) return;

    // Unique voucher payload
    const voucherPayload = JSON.stringify({
      app: 'DEALBEE',
      offerId: offer.id,
      code: offer.couponCode,
      brand: offer.brandName,
      store: offer.storeName,
      ts: Date.now()
    });

    QRCode.toDataURL(voucherPayload, {
      width: 260,
      margin: 2,
      color: {
        dark: '#121212',
        light: '#FFFFFF'
      }
    })
      .then(url => setQrDataUrl(url))
      .catch(err => console.error('QR generation error:', err));
  }, [offer]);

  if (!offer) return null;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(offer.couponCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleConfirmCashierRedeem = async () => {
    setIsRedeeming(true);
    try {
      const res = await fetch(`/api/offers/${offer.id}/redeem`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ redemptionCode: `DB-${offer.couponCode}-${Math.floor(1000 + Math.random() * 9000)}` })
      });
      const data = await res.json();
      if (data.success) {
        setRedeemedVoucher(data.voucherCode);
        const estimatedSavings = (offer.originalPrice && offer.discountedPrice) 
          ? (offer.originalPrice - offer.discountedPrice) 
          : 500;
        onRedemptionSuccess?.(offer.id, estimatedSavings);
      }
    } catch (err) {
      console.error('Redeem error:', err);
    } finally {
      setIsRedeeming(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div 
        className="bg-white dark:bg-[#1E1E1E] w-full max-w-md rounded-3xl shadow-2xl border border-amber-400/40 overflow-hidden relative flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-amber-500 to-yellow-400 px-5 py-4 text-[#121212] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-[#121212] text-amber-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base leading-tight font-heading">
                Store Counter Voucher
              </h3>
              <p className="text-[11px] font-semibold text-slate-900/80">
                Scan or present at cashier billing
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-black/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          {/* Offer Title & Store Header */}
          <div className="text-center">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 font-extrabold text-xs mb-1">
              {offer.discountPercent}% INSTANT DISCOUNT
            </span>
            <h4 className="font-extrabold text-lg text-slate-900 dark:text-white mt-1">
              {offer.title}
            </h4>
            <div className="flex items-center justify-center gap-1 text-xs text-slate-500 dark:text-neutral-400 mt-1">
              <Store className="w-3.5 h-3.5 text-amber-500" />
              <span>{offer.storeName}</span>
            </div>
          </div>

          {/* QR Code Container */}
          <div className="flex flex-col items-center justify-center p-4 bg-slate-50 dark:bg-neutral-900 rounded-2xl border-2 border-dashed border-amber-300 dark:border-amber-800">
            {qrDataUrl ? (
              <div className="bg-white p-2.5 rounded-xl shadow-md">
                <img src={qrDataUrl} alt="Store QR Code" className="w-48 h-48 rounded-lg" />
              </div>
            ) : (
              <div className="w-48 h-48 flex items-center justify-center text-xs text-slate-400">
                Generating Voucher QR...
              </div>
            )}

            {/* Coupon Code Pill */}
            <div className="mt-3 flex items-center gap-2">
              <div className="bg-amber-500/10 dark:bg-amber-500/20 border border-amber-400 px-4 py-1.5 rounded-xl font-mono text-base font-black text-amber-700 dark:text-amber-400 tracking-wider">
                {offer.couponCode}
              </div>
              <button
                onClick={handleCopyCode}
                className="p-2 rounded-xl bg-slate-200 dark:bg-neutral-800 hover:bg-slate-300 text-slate-800 dark:text-white transition-colors"
                title="Copy Coupon Code"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-slate-400 dark:text-neutral-500 mt-1">
              Tap copy to paste or quote code to cashier
            </p>
          </div>

          {/* Redemption Confirmation State */}
          {redeemedVoucher ? (
            <div className="p-3.5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-400 text-emerald-800 dark:text-emerald-300 text-center animate-in zoom-in-95 duration-200">
              <div className="flex items-center justify-center gap-1.5 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                <span>Voucher Successfully Redeemed!</span>
              </div>
              <p className="text-xs mt-1">
                Ref ID: <span className="font-mono font-bold">{redeemedVoucher}</span>
              </p>
            </div>
          ) : (
            <button
              onClick={handleConfirmCashierRedeem}
              disabled={isRedeeming}
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-[#121212] font-bold text-xs hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400 dark:text-amber-600" />
              <span>{isRedeeming ? 'Validating with Store...' : 'Mark as Redeemed at Counter'}</span>
            </button>
          )}

          {/* Store Location & Timings */}
          <div className="bg-slate-50 dark:bg-neutral-900/70 p-3.5 rounded-2xl space-y-2 text-xs">
            <div className="flex items-start gap-2 text-slate-700 dark:text-neutral-300">
              <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Store Address:</span>
                <p className="text-slate-500 dark:text-neutral-400 mt-0.5">{offer.storeAddress}</p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-neutral-800 text-[11px] text-slate-500 dark:text-neutral-400">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-amber-500" /> Valid until: {new Date(offer.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
              <button
                onClick={() => openGoogleMapsDirections(offer.lat, offer.lng, offer.storeName)}
                className="text-blue-500 hover:underline font-semibold"
              >
                Get Directions
              </button>
            </div>
          </div>

          {/* Terms & Conditions */}
          <div className="text-[11px] text-slate-500 dark:text-neutral-400 leading-relaxed border-t border-slate-100 dark:border-neutral-800 pt-3">
            <span className="font-bold text-slate-700 dark:text-neutral-300">Terms & Conditions: </span>
            {offer.terms}
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 dark:bg-neutral-900 border-t border-slate-200 dark:border-neutral-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-slate-200 dark:bg-neutral-800 text-slate-800 dark:text-white text-xs font-bold hover:bg-slate-300 dark:hover:bg-neutral-700 transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
