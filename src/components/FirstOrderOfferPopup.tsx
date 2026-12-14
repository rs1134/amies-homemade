import React, { useEffect, useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

const SEEN_KEY = 'amies_firsttime_offer_seen_v1';
const CODE = 'FIRSTTIME';

interface Props {
  // Don't show over the cart/checkout, or while something else is blocking the page.
  suppressed: boolean;
  onShop: () => void;
}

// First-visit pop-up for the FIRSTTIME coupon (flat ₹100 off above ₹500, set up in Shopflo).
// Shows once per browser session, after a short delay.
const FirstOrderOfferPopup: React.FC<Props> = ({ suppressed, onShop }) => {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // "?offer=1" always shows it (handy for checking it on any device).
    let force = false;
    try { force = new URLSearchParams(window.location.search).get('offer') === '1'; } catch { /* ignore */ }
    if (!force) {
      try { if (sessionStorage.getItem(SEEN_KEY) === '1') return; } catch { /* ignore */ }
    }
    const t = setTimeout(() => setOpen(true), force ? 800 : 3000);
    return () => clearTimeout(t);
  }, []);

  // Freeze the page behind the pop-up so it can't scroll while open.
  useEffect(() => {
    if (!open || suppressed) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = 'unset'; };
  }, [open, suppressed]);

  const close = () => {
    setOpen(false);
    try { sessionStorage.setItem(SEEN_KEY, '1'); } catch { /* ignore */ }
  };

  const copy = async () => {
    try { await navigator.clipboard.writeText(CODE); } catch { /* ignore */ }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!open || suppressed) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-5 sm:p-4 bg-black/60 animate-in fade-in duration-300"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="First order offer"
    >
      <div
        className="relative w-full max-w-[19.5rem] sm:max-w-sm rounded-[1.75rem] overflow-hidden bg-[#FDF6EE] border-[3px] border-[#4A3728] shadow-[6px_6px_0_#4A3728] animate-in zoom-in-95 duration-300 text-center"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={close} aria-label="Close" className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-[#FDF6EE] border-2 border-[#4A3728] flex items-center justify-center text-[#4A3728] hover:scale-110 transition-transform">
          <X size={16} strokeWidth={3} />
        </button>

        {/* Red hero with the big number */}
        <div className="relative bg-[#F14E4E] px-6 pt-8 pb-9 text-white overflow-hidden">
          <span className="absolute -left-8 -top-8 w-28 h-28 rounded-full bg-white/10" />
          <span className="absolute -right-10 bottom-0 w-32 h-32 rounded-full bg-white/10" />
          <span className="absolute left-5 bottom-4 text-[#FBD15B] text-xl">✦</span>
          <span className="absolute right-6 top-14 text-[#FBD15B] text-base">✦</span>
          <div className="relative">
            <span className="inline-block bg-[#FBD15B] text-[#4A3728] brand-rounded font-extrabold text-[10px] uppercase tracking-[0.25em] px-3 py-1 rounded-full border-2 border-[#4A3728]">🎁 Welcome gift</span>
            <p className="mt-3 brand-rounded font-bold uppercase tracking-widest text-xs opacity-90">Flat</p>
            <p className="brand-rounded font-extrabold leading-none text-[4.25rem] sm:text-[5rem] drop-shadow-[3px_3px_0_rgba(74,55,40,0.45)]">₹100</p>
            <p className="brand-rounded font-extrabold uppercase tracking-[0.2em] text-2xl -mt-0.5">OFF</p>
            <p className="mt-2 serif text-base font-semibold">on your first order</p>
          </div>
          {/* wavy edge */}
          <svg className="absolute bottom-[-1px] left-0 w-full" viewBox="0 0 400 20" preserveAspectRatio="none" height="16" aria-hidden="true">
            <path d="M0 10 Q 25 0 50 10 T 100 10 T 150 10 T 200 10 T 250 10 T 300 10 T 350 10 T 400 10 V20 H0 Z" fill="#FDF6EE" />
          </svg>
        </div>

        <div className="px-6 pb-6 pt-2">
          <p className="text-sm text-[#4A3728]/75 brand-rounded">On orders above <b className="text-[#4A3728]">₹500</b></p>

          <button
            onClick={copy}
            aria-label={`Copy coupon code ${CODE}`}
            className="mt-4 mx-auto flex items-stretch w-full rounded-xl border-2 border-dashed border-[#F14E4E] bg-white overflow-hidden hover:scale-[1.02] transition-transform"
          >
            <span className="flex-1 py-3 brand-rounded font-extrabold text-xl tracking-[0.2em] text-[#4A3728]">{CODE}</span>
            <span className={`flex items-center gap-1 px-3 text-[11px] font-bold uppercase brand-rounded text-white ${copied ? 'bg-[#2E9E5B]' : 'bg-[#F14E4E]'}`}>
              {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
            </span>
          </button>
          <p className="mt-1.5 text-[11px] text-[#4A3728]/55 brand-rounded">{copied ? 'Copied! Apply it at checkout' : 'Tap to copy · apply at checkout'}</p>

          <button
            onClick={() => { close(); onShop(); }}
            className="mt-4 w-full bg-[#4A3728] text-white font-bold brand-rounded text-xs sm:text-sm uppercase tracking-wider py-3.5 rounded-full shadow-[0_4px_0_#F14E4E] active:translate-y-[2px] active:shadow-[0_2px_0_#F14E4E] hover:scale-[1.02] transition-transform"
          >
            Start Shopping
          </button>
          <p className="mt-3 text-[10px] text-[#4A3728]/50 brand-rounded">Can be combined with all other discounts</p>
          <button onClick={close} className="mt-1 text-xs text-[#4A3728]/60 brand-rounded underline">No thanks</button>
        </div>
      </div>
    </div>
  );
};

export default FirstOrderOfferPopup;
