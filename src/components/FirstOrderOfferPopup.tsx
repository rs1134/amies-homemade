import React, { useEffect, useState } from 'react';
import { X, Copy, Check } from 'lucide-react';

const SEEN_KEY = 'amies_firsttime_offer_seen_v1';
const START_KEY = 'amies_firsttime_offer_start_v1';
const CODE = 'FIRSTTIME';
const WINDOW_MS = 96 * 60 * 60 * 1000; // each visitor gets 96 hours (48 + two 24-hour extensions) from their first visit

// When this visitor's 96 hours end. Started on first visit, remembered in localStorage.
export const getDeadline = (): number => {
  try {
    const saved = Number(localStorage.getItem(START_KEY));
    if (saved > 0) return saved + WINDOW_MS;
    const now = Date.now();
    localStorage.setItem(START_KEY, String(now));
    return now + WINDOW_MS;
  } catch { return Date.now() + WINDOW_MS; }
};
export const pad = (n: number) => String(n).padStart(2, '0');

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
  const [deadline] = useState(getDeadline);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    // "?offer=1" always shows it (handy for checking it on any device).
    let force = false;
    try { force = new URLSearchParams(window.location.search).get('offer') === '1'; } catch { /* ignore */ }
    if (!force) {
      if (Date.now() >= deadline) return; // 96 hours are over, stop showing it
      try { if (sessionStorage.getItem(SEEN_KEY) === '1') return; } catch { /* ignore */ }
    }
    const t = setTimeout(() => setOpen(true), force ? 800 : 3000);
    return () => clearTimeout(t);
  }, []);

  // Running countdown
  useEffect(() => {
    if (!open) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [open]);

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

  const left = Math.max(0, deadline - now);
  const hh = Math.floor(left / 3600000), mm = Math.floor(left / 60000) % 60, ss = Math.floor(left / 1000) % 60;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-5 sm:p-4 bg-black/60 animate-in fade-in duration-300"
      onClick={close}
      role="dialog"
      aria-modal="true"
      aria-label="First order offer"
    >
      <div
        className="relative w-full max-w-[19.5rem] sm:max-w-md bg-[#FFF8EE] px-6 sm:px-10 pt-14 pb-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.4)] animate-in zoom-in-95 duration-300"
        onClick={e => e.stopPropagation()}
      >
        {/* candy-cane stripe */}
        <div className="absolute top-0 left-0 right-0 h-2" style={{ backgroundImage: 'repeating-linear-gradient(-45deg,#C8102E 0 10px,#fff 10px 20px)' }} />
        {/* paint-splat blobs behind the headline (graffiti feel) */}
        <span className="absolute left-2 top-24 w-28 h-28 rounded-full bg-[#C8102E]/10 blur-xl pointer-events-none" />
        <span className="absolute right-0 top-40 w-28 h-28 rounded-full bg-[#165B33]/10 blur-xl pointer-events-none" />
        {/* snowflakes + stars */}
        <span className="absolute left-4 top-16 text-[#9CC9F2] text-lg pointer-events-none">❄</span>
        <span className="absolute right-12 top-14 text-[#9CC9F2] text-sm pointer-events-none">❄</span>
        <span className="absolute left-3 top-[46%] text-[#9CC9F2] text-xs pointer-events-none">❄</span>
        <span className="absolute right-3 top-[52%] text-[#9CC9F2] text-lg pointer-events-none">❄</span>
        <span className="absolute left-6 bottom-24 text-[#F6C94C] text-base animate-pulse pointer-events-none">✦</span>
        <span className="absolute right-6 bottom-32 text-[#F6C94C] text-sm animate-pulse pointer-events-none">✦</span>

        {/* Santa hat on the corner */}
        <svg className="absolute -top-9 -left-6 w-24 -rotate-[18deg] drop-shadow-md pointer-events-none" viewBox="0 0 110 90" aria-hidden="true">
          <path d="M14 64 C 18 30, 50 8, 86 22 C 72 30, 70 46, 96 64 Z" fill="#D7263D" />
          <path d="M30 40 C 40 28, 56 22, 70 24" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" />
          <rect x="6" y="58" width="96" height="20" rx="10" fill="#fff" />
          <circle cx="90" cy="20" r="10" fill="#fff" />
        </svg>
        {/* graffiti stickers */}
        <span className="absolute -bottom-4 -right-3 text-4xl rotate-12 drop-shadow pointer-events-none">🎁</span>
        <span className="absolute -bottom-5 -left-3 text-4xl -rotate-12 drop-shadow pointer-events-none">🎄</span>
        <span className="absolute -top-3 right-14 text-2xl rotate-12 pointer-events-none">🎅</span>

        <button onClick={close} aria-label="Close" className="absolute top-4 right-3 w-9 h-9 flex items-center justify-center text-[#4A3728] hover:scale-110 transition-transform">
          <X size={26} strokeWidth={3} />
        </button>

        <p className="font-script text-[1.9rem] sm:text-4xl text-[#C8102E] -rotate-2 leading-none">Merry Christmas!</p>
        <p className="mt-1 font-inter text-[11px] uppercase tracking-[0.3em] text-[#165B33] font-semibold">A gift from Amie's</p>

        <h2 className="relative mt-4 brand-rounded font-black uppercase leading-[0.95] text-[#4A3728] tracking-tight">
          <span className="block text-[2.6rem] sm:text-[3.4rem]">Take</span>
          <span className="block text-[3.6rem] sm:text-[4.8rem]">₹100 <span className="text-[#C8102E]">off</span></span>
        </h2>
        {/* marker scribble underline */}
        <svg className="mx-auto -mt-1 w-48" viewBox="0 0 200 14" aria-hidden="true">
          <path d="M3 9 C 30 2, 50 12, 80 6 S 130 3, 160 8 S 190 6, 197 4" stroke="#165B33" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M20 12 C 60 8, 110 12, 170 11" stroke="#F6C94C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
        <span className="inline-block mt-2 bg-[#165B33] text-[#F6C94C] font-script text-lg px-3 py-0.5 rounded-md rotate-[-3deg] shadow">Ho Ho Ho!</span>

        <div className="mt-4" aria-live="off">
          <p className="font-inter text-[10px] font-semibold uppercase tracking-[0.25em] text-[#C8102E]">Offer valid for 96 hours only</p>
          <div className="mt-2 flex items-center justify-center gap-1.5">
            {[[hh, 'Hrs'], [mm, 'Min'], [ss, 'Sec']].map(([v, l], i) => (
              <React.Fragment key={l as string}>
                {i > 0 && <span className="brand-rounded font-extrabold text-xl text-[#C8102E] -mt-3">:</span>}
                <div className="w-14 bg-[#C8102E] text-white rounded-md py-1.5 border-b-4 border-[#8E0B20]">
                  <div className="brand-rounded font-extrabold text-2xl leading-none tabular-nums">{pad(v as number)}</div>
                  <div className="font-inter text-[8px] uppercase tracking-widest text-white/75 mt-0.5">{l}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>

        <p className="mt-3 font-inter text-sm text-[#4A3728]/75">On orders above <b className="text-[#4A3728]">₹500</b></p>

        <button
          onClick={copy}
          aria-label={`Copy coupon code ${CODE}`}
          className="mt-4 w-full flex items-center justify-between border-2 border-dashed border-[#165B33] bg-[#165B33]/5 px-4 py-2.5 hover:bg-[#165B33]/10 transition-colors"
        >
          <span className="font-inter text-[10px] font-semibold uppercase tracking-[0.22em] text-[#165B33]/70">Code</span>
          <span className="brand-rounded font-extrabold text-xl tracking-[0.18em] text-[#165B33]">{CODE}</span>
          <span className={`flex items-center gap-1 font-inter text-[11px] font-bold uppercase tracking-wider ${copied ? 'text-[#1E7A45]' : 'text-[#C8102E]'}`}>
            {copied ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy</>}
          </span>
        </button>

        <button
          onClick={() => { close(); onShop(); }}
          className="mt-3 w-full bg-[#165B33] text-white font-inter font-medium text-base sm:text-lg py-3.5 rounded-md border-b-4 border-[#0E3D22] hover:bg-[#124c2a] active:scale-[0.98] transition"
        >
          Redeem Now →
        </button>

        <p className="mt-6 font-inter text-[10px] text-[#4A3728]/60">The discount is only applied once you paste the code at checkout. Can be combined with all other discounts.</p>
        <button onClick={close} className="mt-1 font-inter text-[11px] text-[#4A3728]/60 underline underline-offset-2">No thanks</button>
      </div>
    </div>
  );
};

export default FirstOrderOfferPopup;
