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
        className="relative w-full max-w-[19.5rem] sm:max-w-sm rounded-3xl overflow-hidden bg-[#FFF8EE] shadow-[0_24px_60px_rgba(74,55,40,0.35)] animate-in zoom-in-95 duration-300 text-center"
        onClick={e => e.stopPropagation()}
      >
        <button onClick={close} aria-label="Close" className="absolute top-3 right-3 z-20 w-8 h-8 rounded-full bg-white/95 text-[#4A3728] flex items-center justify-center shadow-sm hover:scale-105 transition-transform">
          <X size={16} strokeWidth={2.5} />
        </button>

        {/* Coral hero: dot pattern + soft rings, serif number */}
        <div className="relative bg-[#F04E4E] px-6 pt-9 pb-12 text-white overflow-hidden">
          <div className="absolute inset-0 opacity-[0.14]" style={{ backgroundImage: 'radial-gradient(#fff 1.2px, transparent 1.2px)', backgroundSize: '16px 16px' }} />
          <span className="absolute -left-14 -top-14 w-44 h-44 rounded-full border border-white/25" />
          <span className="absolute -left-8 -top-8 w-32 h-32 rounded-full border border-white/20" />
          <span className="absolute -right-16 -bottom-10 w-52 h-52 rounded-full bg-white/10" />
          <span className="absolute right-8 top-12 text-[#F6C94C] text-sm">✦</span>
          <span className="absolute left-8 bottom-12 text-[#F6C94C] text-xs">✦</span>
          <div className="relative">
            <p className="font-inter font-semibold uppercase text-[10px] tracking-[0.32em] text-white/85">Welcome offer</p>
            <span className="block mx-auto mt-2 h-px w-10 bg-[#F6C94C]" />
            <p className="mt-3 serif font-black leading-none text-[4.5rem] sm:text-[5.25rem] tracking-tight">
              <span className="align-top text-[2.25rem] sm:text-[2.75rem] mr-0.5 font-bold">₹</span>100
            </p>
            <p className="font-script text-[#F6C94C] text-3xl -mt-1 rotate-[-3deg]">off</p>
            <p className="mt-2 font-inter text-[13px] text-white/90">your first order</p>
          </div>
          {/* soft curved edge into the cream body */}
          <svg className="absolute bottom-[-1px] left-0 w-full" viewBox="0 0 400 24" preserveAspectRatio="none" height="22" aria-hidden="true">
            <path d="M0 24 V14 Q 200 -10 400 14 V24 Z" fill="#FFF8EE" />
          </svg>
        </div>

        <div className="px-6 pb-6 pt-1">
          <p className="font-inter text-sm text-[#4A3728]/70">Valid on orders above <b className="text-[#4A3728]">₹500</b></p>

          {/* Ticket-style coupon with notches */}
          <button
            onClick={copy}
            aria-label={`Copy coupon code ${CODE}`}
            className="relative mt-4 w-full flex items-stretch rounded-xl bg-white border border-[#4A3728]/15 shadow-sm overflow-visible hover:shadow-md transition-shadow"
          >
            <span className="absolute -left-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FFF8EE] border border-[#4A3728]/15" />
            <span className="absolute -right-2 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-[#FFF8EE] border border-[#4A3728]/15" />
            <span className="flex-1 py-2.5 text-left pl-5">
              <span className="block font-inter text-[9px] font-semibold uppercase tracking-[0.25em] text-[#4A3728]/50">Use code</span>
              <span className="block serif font-bold text-xl tracking-[0.18em] text-[#4A3728]">{CODE}</span>
            </span>
            <span className="w-px my-2 border-l border-dashed border-[#4A3728]/25" />
            <span className={`flex items-center justify-center gap-1.5 px-4 font-inter text-[11px] font-semibold uppercase tracking-wider transition-colors ${copied ? 'text-[#2E9E5B]' : 'text-[#F04E4E]'}`}>
              {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
            </span>
          </button>
          <p className="mt-2 font-inter text-[11px] text-[#4A3728]/55">{copied ? 'Copied! Apply it at checkout' : 'Tap to copy · apply at checkout'}</p>

          <button
            onClick={() => { close(); onShop(); }}
            className="mt-4 w-full bg-[#4A3728] text-white font-inter font-semibold text-xs sm:text-sm uppercase tracking-[0.18em] py-3.5 rounded-full hover:bg-[#3a2b1f] active:scale-[0.98] transition"
          >
            Start Shopping
          </button>
          <p className="mt-3 font-inter text-[10px] text-[#4A3728]/45">Can be combined with all other discounts</p>
          <button onClick={close} className="mt-1 font-inter text-xs text-[#4A3728]/55 underline underline-offset-2">No thanks</button>
        </div>
      </div>
    </div>
  );
};

export default FirstOrderOfferPopup;
