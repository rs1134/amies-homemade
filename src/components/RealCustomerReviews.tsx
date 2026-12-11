import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { REAL_REVIEWS } from '../realReviews.ts';

// Carousel of real customer message screenshots, with the active card centred,
// neighbours peeking in, and a star rating + pull-quote underneath.
export default function RealCustomerReviews() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const reviews = REAL_REVIEWS;

  // Work out which card is closest to the centre of the track.
  const updateActive = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const centre = el.scrollLeft + el.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    Array.from(el.children).forEach((child, i) => {
      const c = child as HTMLElement;
      const dist = Math.abs(c.offsetLeft + c.clientWidth / 2 - centre);
      if (dist < bestDist) { bestDist = dist; best = i; }
    });
    setActive(best);
  }, []);

  useEffect(() => {
    updateActive();
    window.addEventListener('resize', updateActive);
    return () => window.removeEventListener('resize', updateActive);
  }, [updateActive]);

  const goTo = (i: number) => {
    const el = trackRef.current;
    const child = el?.children[Math.max(0, Math.min(reviews.length - 1, i))] as HTMLElement | undefined;
    if (!el || !child) return;
    el.scrollTo({ left: child.offsetLeft + child.clientWidth / 2 - el.clientWidth / 2, behavior: 'smooth' });
  };

  if (reviews.length === 0) return null;
  const current = reviews[active] ?? reviews[0];

  return (
    <section className="bg-[#FDF6EE] py-16 sm:py-24 overflow-hidden" aria-label="Real customer reviews">
      <div className="max-w-6xl mx-auto px-4 sm:px-8">
        {/* Banner */}
        <div className="flex justify-center mb-10 sm:mb-14">
          <h2
            className="bg-[#F14E4E] text-white text-center text-3xl sm:text-5xl font-extrabold leading-tight px-8 py-4 sm:px-12 sm:py-6 rounded-3xl border-[3px] border-[#4A3728]"
            style={{ boxShadow: '6px 6px 0 #4A3728' }}
          >
            Real Customer<br />Reviews
          </h2>
        </div>

        {/* Carousel */}
        <div className="relative">
          <button
            type="button"
            aria-label="Previous review"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            className="absolute left-0 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-[#4A3728] flex items-center justify-center shadow-md disabled:opacity-30 active:scale-95 transition"
          >
            <ChevronLeft size={22} className="text-[#4A3728]" />
          </button>
          <button
            type="button"
            aria-label="Next review"
            onClick={() => goTo(active + 1)}
            disabled={active === reviews.length - 1}
            className="absolute right-0 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white border-2 border-[#4A3728] flex items-center justify-center shadow-md disabled:opacity-30 active:scale-95 transition"
          >
            <ChevronRight size={22} className="text-[#4A3728]" />
          </button>

          <div
            ref={trackRef}
            onScroll={updateActive}
            className="flex gap-4 sm:gap-8 overflow-x-auto snap-x snap-mandatory scrollbar-hide py-4"
            style={{ paddingInline: 'calc(50% - min(38vw, 150px))' }}
          >
            {reviews.map((r, i) => (
              <figure
                key={r.image}
                className={`snap-center shrink-0 w-[76vw] max-w-[300px] m-0 transition-all duration-300 ${i === active ? 'scale-100 opacity-100' : 'scale-90 opacity-60'}`}
              >
                <button type="button" onClick={() => goTo(i)} className="block w-full text-left" aria-label={`Show review ${i + 1}`}>
                  <img
                    src={r.image}
                    alt={r.alt || `Message from a customer${r.name ? `, ${r.name}` : ''}`}
                    width={r.width}
                    height={r.height}
                    decoding="async"
                    className="w-full h-auto rounded-[1.75rem] border-[3px] border-[#4A3728] bg-white shadow-lg"
                  />
                </button>
              </figure>
            ))}
          </div>
        </div>

        {/* Stars + quote for the active card */}
        <div className="text-center mt-6 sm:mt-8 px-2" aria-live="polite">
          <div className="flex justify-center gap-1 text-3xl text-[#F5A623]" aria-label="5 out of 5 stars">
            {'★★★★★'.split('').map((s, i) => <span key={i}>{s}</span>)}
          </div>
          <p className="mt-4 text-xl sm:text-2xl font-semibold text-[#4A3728] leading-snug max-w-xl mx-auto">
            {current.quote}
          </p>
          {current.name && <p className="mt-2 text-sm text-[#4A3728]/60">{current.name}</p>}
        </div>

        {/* Dots */}
        {reviews.length > 1 && (
          <div className="flex justify-center gap-2 mt-6">
            {reviews.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to review ${i + 1}`}
                onClick={() => goTo(i)}
                className={`h-2 rounded-full transition-all ${i === active ? 'w-6 bg-[#F14E4E]' : 'w-2 bg-[#4A3728]/25'}`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
