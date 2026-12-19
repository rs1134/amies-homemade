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
        className="relative w-full max-w-[19.5rem] sm:max-w-md bg-[#FFF8EE] px-6 sm:px-10 pt-14 pb-6 text-center border-t-[6px] border-[#F04E4E] shadow-[0_24px_60px_rgba(0,0,0,0.35)] animate-in zoom-in-95 duration-300"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={close} aria-label="Close" className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center text-[#4A3728] hover:scale-110 transition-transform">
          <X size={26} strokeWidth={3} />
        </button>

        <p className="font-inter font-medium text-[1.15rem] sm:text-2xl text-[#F04E4E]">A welcome gift for you</p>

        <h2 className="mt-4 brand-rounded font-black uppercase leading-[0.95] text-[#4A3728] tracking-tight">
          <span className="block text-[2.6rem] sm:text-[3.4rem]">Take</span>
          <span className="block text-[3.6rem] sm:text-[4.8rem]">₹100 off</span>
        </h2>

        <p className="mt-3 font-inter text-sm text-[#4A3728]/75">On orders above <b className="text-[#4A3728]">₹500</b></p>

        <button
          onClick={copy}
          aria-label={`Copy coupon code ${CODE}`}
          className="mt-5 w-full flex items-center justify-between border-2 border-dashed border-[#4A3728]/60 px-4 py-2.5 hover:bg-[#4A3728]/5 transition-colors"
        >
          <span className="font-inter text-[10px] font-semibold uppercase tracking-[0.22em] text-[#4A3728]/60">Code</span>
          <span className="brand-rounded font-extrabold text-xl tracking-[0.18em] text-[#4A3728]">{CODE}</span>
          <span className={`flex items-center gap-1 font-inter text-[11px] font-bold uppercase tracking-wider ${copied ? 'text-[#1E7A45]' : 'text-[#F04E4E]'}`}>
            {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
          </span>
        </button>

        <button
          onClick={() => { close(); onShop(); }}
          className="mt-3 w-full bg-[#4A3728] text-white font-inter font-medium text-base sm:text-lg py-3.5 rounded-md hover:bg-[#3a2b1f] active:scale-[0.98] transition"
        >
          Redeem Now →
        </button>

        <p className="mt-6 font-inter text-[10px] text-[#4A3728]/60">Apply the code at checkout. Can be combined with all other discounts.</p>
        <button onClick={close} className="mt-1 font-inter text-[11px] text-[#4A3728]/60 underline underline-offset-2">No thanks</button>
      </div>
    </div>
  );
};

export default FirstOrderOfferPopup;
