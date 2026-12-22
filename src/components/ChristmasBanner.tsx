import React, { useEffect, useState } from 'react';
import { getDeadline, pad } from './FirstOrderOfferPopup';

// Christmas offer slide for the home carousel (same offer + 96-hour timer as the pop-up).
export default function ChristmasBanner() {
  const [deadline] = useState(getDeadline);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const left = Math.max(0, deadline - now);
  const hh = Math.floor(left / 3600000), mm = Math.floor(left / 60000) % 60, ss = Math.floor(left / 1000) % 60;

  return (
    <div className="relative w-full aspect-square md:aspect-auto md:h-[min(76vh,700px)] overflow-hidden bg-[#165B33] text-center flex items-center justify-center">
      {/* candy-cane stripes */}
      <div className="absolute top-0 inset-x-0 h-3" style={{ backgroundImage: 'repeating-linear-gradient(-45deg,#C8102E 0 12px,#fff 12px 24px)' }} />
      <div className="absolute bottom-0 inset-x-0 h-3" style={{ backgroundImage: 'repeating-linear-gradient(-45deg,#C8102E 0 12px,#fff 12px 24px)' }} />
      {/* paint blobs + snow */}
      <span className="absolute left-[8%] top-[22%] w-40 h-40 rounded-full bg-[#C8102E]/35 blur-3xl" />
      <span className="absolute right-[6%] bottom-[18%] w-48 h-48 rounded-full bg-[#F6C94C]/20 blur-3xl" />
      {[['6%','12%','text-2xl'],['90%','10%','text-lg'],['14%','60%','text-base'],['86%','52%','text-2xl'],['48%','8%','text-sm'],['30%','88%','text-lg'],['72%','90%','text-base']].map(([l,t,c],i) => (
        <span key={i} className={`absolute text-white/70 ${c}`} style={{ left: l, top: t }}>❄</span>
      ))}
      <span className="absolute left-[10%] bottom-[22%] text-[#F6C94C] text-xl animate-pulse">✦</span>
      <span className="absolute right-[12%] top-[26%] text-[#F6C94C] text-lg animate-pulse">✦</span>

      {/* Santa hat + stickers */}
      <svg className="absolute -top-1 left-[4%] w-24 sm:w-32 md:w-40 -rotate-[14deg] drop-shadow-lg" viewBox="0 0 110 90" aria-hidden="true">
        <path d="M14 64 C 18 30, 50 8, 86 22 C 72 30, 70 46, 96 64 Z" fill="#D7263D" />
        <path d="M30 40 C 40 28, 56 22, 70 24" stroke="#fff" strokeOpacity=".35" strokeWidth="4" fill="none" strokeLinecap="round" />
        <rect x="6" y="58" width="96" height="20" rx="10" fill="#fff" />
        <circle cx="90" cy="20" r="10" fill="#fff" />
      </svg>
      <span className="absolute right-[5%] top-[9%] text-4xl sm:text-5xl md:text-6xl rotate-12 drop-shadow-lg">🎅</span>
      <span className="absolute left-[4%] bottom-[9%] text-4xl sm:text-5xl md:text-6xl -rotate-12 drop-shadow-lg">🎄</span>
      <span className="absolute right-[5%] bottom-[9%] text-4xl sm:text-5xl md:text-6xl rotate-12 drop-shadow-lg">🎁</span>

      <div className="relative px-6 max-w-xl pb-6">
        <p className="font-script text-[#F6C94C] text-4xl sm:text-5xl md:text-6xl -rotate-2 leading-none">Merry Christmas!</p>
        <p className="mt-2 font-inter text-[10px] sm:text-xs uppercase tracking-[0.3em] text-white/80 font-semibold">A gift from Amie's</p>
        <h2 className="mt-3 brand-rounded font-black uppercase leading-[0.95] text-[#FFF8EE] tracking-tight">
          <span className="block text-4xl sm:text-5xl md:text-6xl">Take</span>
          <span className="block text-6xl sm:text-7xl md:text-8xl">₹100 <span className="text-[#F6C94C]">off</span></span>
        </h2>
        <svg className="mx-auto -mt-1 w-48 md:w-64" viewBox="0 0 200 14" aria-hidden="true">
          <path d="M3 9 C 30 2, 50 12, 80 6 S 130 3, 160 8 S 190 6, 197 4" stroke="#C8102E" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M20 12 C 60 8, 110 12, 170 11" stroke="#F6C94C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </svg>
        <p className="mt-2 font-inter text-sm md:text-base text-white/90">On your first order above <b>₹500</b></p>

        <div className="mt-3 inline-flex items-center gap-3 border-2 border-dashed border-[#F6C94C] bg-white/10 px-4 py-2">
          <span className="font-inter text-[10px] uppercase tracking-[0.22em] text-white/70">Code</span>
          <span className="brand-rounded font-extrabold text-xl md:text-2xl tracking-[0.18em] text-[#F6C94C]">FIRSTTIME</span>
        </div>

        <div className="mt-3">
          <p className="font-inter text-[10px] md:text-xs font-semibold uppercase tracking-[0.25em] text-white/85">Valid for 96 hours only</p>
          <div className="mt-1.5 flex items-center justify-center gap-1.5">
            {[[hh, 'Hrs'], [mm, 'Min'], [ss, 'Sec']].map(([v, l], i) => (
              <React.Fragment key={l as string}>
                {i > 0 && <span className="brand-rounded font-extrabold text-lg text-white -mt-3">:</span>}
                <div className="w-12 md:w-14 bg-[#C8102E] text-white rounded-md py-1 border-b-4 border-[#8E0B20]">
                  <div className="brand-rounded font-extrabold text-xl md:text-2xl leading-none tabular-nums">{pad(v as number)}</div>
                  <div className="font-inter text-[8px] uppercase tracking-widest text-white/75">{l}</div>
                </div>
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
