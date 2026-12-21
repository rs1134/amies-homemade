import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ChristmasBanner from './ChristmasBanner';
import { getDeadline } from './FirstOrderOfferPopup';

interface Banner {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Where a tap on the banner goes. */
  action: 'shop' | 'mukhwas' | 'about' | 'gifting';
  /** Built-in slide instead of an image. */
  custom?: 'christmas';
}

const IK = 'https://ik.imagekit.io/amieshomemade';
// Add new creatives here (up to ~8). Self-hosted ones live in /public/banners.
const ALL_BANNERS: Banner[] = [
  {
    src: 'christmas',
    alt: "Merry Christmas from Amie's Homemade: flat ₹100 off your first order above ₹500, code FIRSTTIME, valid for 72 hours.",
    width: 1024,
    height: 1024,
    action: 'shop',
    custom: 'christmas',
  },
  {
    src: '/banners/banner-01.webp', // cropped: no logo strip, no CTA footer
    alt: "Amie's Homemade — India's first clean-label mukhwas brand. No artificial colours, no preservatives, no artificial flavours. Discover the collection.",
    width: 1024,
    height: 1064,
    action: 'shop',
  },
  {
    src: 'https://ik.imagekit.io/amieshomemade/Everyone%20Is%20Reaching%20for%20Mukhwaas.png',
    alt: "Everyone is reaching for mukhwas — Amie's Homemade handcrafted mukhwas jars.",
    width: 1254,
    height: 1254,
    action: 'mukhwas',
  },
  {
    src: '/banners/banner-04.webp',
    alt: "Amie's Homemade mukhwas jars on an escalator: no added preservatives, no artificial colours, no artificial flavours.",
    width: 1024,
    height: 1024,
    action: 'mukhwas',
  },
];

// The Christmas slide goes away once this visitor's 72-hour offer is over.
// TEMPORARY: only the first slide is shown. Set to false to bring the other banners back.
const SHOW_ONLY_FIRST = true;
const ACTIVE = ALL_BANNERS.filter(b => b.custom !== 'christmas' || Date.now() < getDeadline());
const BANNERS = SHOW_ONLY_FIRST ? ACTIVE.slice(0, 1) : ACTIVE;

const AUTOPLAY_MS = 3000;

const ik = (url: string, w: number) => (url.includes('ik.imagekit.io') ? `${url}?tr=w-${w},q-80,f-auto` : url);

interface Props {
  onAction: (action: Banner['action']) => void;
}

// Home-page hero: auto-rotating banner creatives (swipeable on phones),
// replacing the old static hero. One banner = no dots/arrows/autoplay.
export default function BannerCarousel({ onAction }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const pausedRef = useRef(false);
  const slideRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const [trackH, setTrackH] = useState<number | undefined>(undefined);
  const count = BANNERS.length;

  const goTo = useCallback((i: number) => {
    const el = trackRef.current;
    if (!el) return;
    const idx = (i + count) % count;
    el.scrollTo({ left: idx * el.clientWidth, behavior: 'smooth' });
  }, [count]);

  // Track which slide is showing (works for swipes and programmatic scrolls).
  const onScroll = () => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Banners have different aspect ratios: size the track to the slide on screen so there's no blank gap under shorter ones.
  const measure = useCallback(() => {
    const el = slideRefs.current[active];
    if (el) setTrackH(el.offsetHeight);
  }, [active]);
  useLayoutEffect(measure, [measure]);
  useEffect(() => {
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure]);

  useEffect(() => {
    if (count < 2) return;
    const id = setInterval(() => {
      if (pausedRef.current || document.hidden) return;
      const el = trackRef.current;
      if (!el) return;
      const cur = Math.round(el.scrollLeft / el.clientWidth);
      goTo(cur + 1);
    }, AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [count, goTo]);

  const pause = () => { pausedRef.current = true; };
  const resume = () => { pausedRef.current = false; };

  return (
    <section
      className="relative pt-[66px] md:pt-[82px] bg-white"
      aria-roledescription="carousel"
      aria-label="Featured"
      onMouseEnter={pause}
      onMouseLeave={resume}
      onTouchStart={pause}
      onTouchEnd={() => setTimeout(resume, 4000)}
    >
      <h1 className="sr-only">Amie's Homemade — India's First Clean-Label Mukhwas Brand</h1>
      <div ref={trackRef} onScroll={onScroll} style={{ height: trackH }} className="flex items-start overflow-x-auto overflow-y-hidden snap-x snap-mandatory scrollbar-hide transition-[height] duration-300">
        {BANNERS.map((b, i) => (
          <button
            key={b.src}
            ref={(el) => { slideRefs.current[i] = el; }}
            onClick={() => onAction(b.action)}
            className="w-full shrink-0 snap-center flex justify-center cursor-pointer"
            aria-label={`${b.alt} (${i + 1} of ${count})`}
          >
            <div className="relative w-full flex flex-col items-center pb-9">
              {b.custom === 'christmas' ? <ChristmasBanner /> : (
              <div className="relative w-full flex justify-center overflow-hidden">
                {/* Desktop only: the same picture, blown up and blurred, fills the side space so square/portrait creatives don't float in empty margins. */}
                <img
                  src={ik(b.src, 400)}
                  alt=""
                  aria-hidden="true"
                  className="hidden md:block absolute inset-0 w-full h-full object-cover scale-125 blur-3xl opacity-80 pointer-events-none"
                />
                <img
                  src={ik(b.src, 1000)}
                  alt={b.alt}
                  width={b.width}
                  height={b.height}
                  className="relative w-full h-auto md:w-auto md:max-h-[min(76vh,700px)]"
                  onLoad={measure}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : undefined}
                />
              </div>
              )}
              <span className="brand-rounded relative -mt-7 md:-mt-8 bg-[#F14E4E] text-white text-lg sm:text-xl font-bold uppercase tracking-wide px-10 sm:px-14 py-3 sm:py-3.5 rounded-xl border-2 border-[#8F1D1D] shadow-[3px_3px_0_#8F1D1D] whitespace-nowrap">
                Shop Now
              </span>
            </div>
          </button>
        ))}
      </div>

      {count > 1 && (
        <>
          <button onClick={() => goTo(active - 1)} aria-label="Previous banner" className="hidden md:flex absolute left-4 top-1/2 w-11 h-11 items-center justify-center rounded-full bg-white/90 shadow text-[#2F1C1A] hover:bg-white">
            <ChevronLeft size={22} />
          </button>
          <button onClick={() => goTo(active + 1)} aria-label="Next banner" className="hidden md:flex absolute right-4 top-1/2 w-11 h-11 items-center justify-center rounded-full bg-white/90 shadow text-[#2F1C1A] hover:bg-white">
            <ChevronRight size={22} />
          </button>
          <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">
            {BANNERS.map((b, i) => (
              <button
                key={b.src}
                onClick={() => goTo(i)}
                aria-label={`Go to banner ${i + 1}`}
                className={`h-2 rounded-full transition-all ${i === active ? 'w-6 bg-[#F14E4E]' : 'w-2 bg-[#4A3728]/30'}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
