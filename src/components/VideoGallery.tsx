import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';

interface ReelVideo {
  id: string;
  url: string;
  title: string;
  // Explicit poster override — required for non-ImageKit-hosted videos
  // (e.g. Vercel Blob), since the /ik-thumbnail.jpg trick below only works
  // for ImageKit URLs. Omit for ImageKit-hosted videos; posterFor() derives
  // it automatically for those.
  poster?: string;
  // When set, this reel's Shop button opens that product instead of the mukhwas tab.
  productName?: string;
}

// Add more entries here as videos come in — each just needs a hosted URL
// and a title. Self-hosted (not embedded from Instagram) so playback stays
// entirely on-site and never redirects visitors away.
const REELS: ReelVideo[] = [
  {
    id: 'reel-1',
    url: 'https://ik.imagekit.io/amieshomemade/IMG_4009.MP4?updatedAt=1783521371269',
    title: 'Made for Those Who Love Authentic Mukhwas',
  },
  {
    id: 'reel-7',
    url: 'https://ik.imagekit.io/amieshomemade/finall.mp4',
    // Explicit poster: ImageKit's auto-thumbnail grabs frame 0, which is a
    // black frame for this clip. Using a locally-hosted frame instead.
    poster: '/video-reel7-poster.jpg',
    title: 'Loved by Customers, Batch After Batch',
  },
  {
    id: 'reel-4',
    url: 'https://ik.imagekit.io/amieshomemade/8ec7a427f345417689013b4078d6e88b.mp4',
    title: 'Handcrafted With Love, Every Batch',
  },
  {
    id: 'reel-8',
    url: 'https://ik.imagekit.io/amieshomemade/0BAC5AEA-2AC3-4E93-965C-11AA6622FA80.mp4',
    title: 'Loved by Our Community',
  },
  {
    id: 'reel-9',
    // ImageKit transform keeps the 169 MB original down to ~3 MB for phones.
    url: 'https://ik.imagekit.io/amieshomemade/Ami%20Reel%203.mp4?tr=w-540,q-60',
    title: 'Tender Coconut Vanilla Chips',
    productName: 'Tender Coconut Vanilla Chips',
  },
];

// ImageKit can extract a real thumbnail frame from a hosted video by
// appending /ik-thumbnail.jpg to its path — needed because iOS Safari (and
// some other mobile browsers) never paints a video's first frame on its own,
// even with preload="metadata", leaving the card solid black until played.
const posterFor = (videoUrl: string) => `${videoUrl.split('?')[0]}/ik-thumbnail.jpg`;

interface GalleryProps {
  /** Opens the Handcrafted Mukhwas shop tab. */
  onShopMukhwas?: () => void;
  /** Opens a specific product by name. */
  onShopProduct?: (productName: string) => void;
}

const ReelCard: React.FC<{ reel: ReelVideo } & GalleryProps> = ({ reel, onShopMukhwas, onShopProduct }) => {
  const [muted, setMuted] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Autoplay (muted, as browsers require) while the card is on screen; pause when it scrolls away.
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => { /* autoplay blocked — poster stays */ });
        else v.pause();
      },
      { threshold: 0.5 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted) v.play().catch(() => {});
  };

  return (
    <div className="reel-card flex-shrink-0 w-[250px] sm:w-[280px] snap-start rounded-[1.5rem] bg-white border border-[#4A3728]/10 p-2 shadow-sm">
      <div className="relative aspect-[9/16] rounded-[1.1rem] overflow-hidden bg-[#2A1E14]">
        <video
          ref={videoRef}
          src={reel.url}
          poster={reel.poster || posterFor(reel.url)}
          className="w-full h-full object-cover"
          preload="metadata"
          playsInline
          muted
          loop
        />
        <button
          onClick={toggleMute}
          aria-label={muted ? 'Unmute video' : 'Mute video'}
          className="absolute top-3 left-3 w-10 h-10 rounded-lg bg-white/95 text-[#2F1C1A] flex items-center justify-center shadow"
        >
          {muted ? <VolumeX size={20} /> : <Volume2 size={20} />}
        </button>
      </div>

      <div className="flex items-center gap-2 px-2 pt-3 pb-2">
        <p className="min-w-0 flex-1 text-[#2F1C1A] font-semibold text-[15px] leading-snug line-clamp-2">{reel.title}</p>
        <button
          onClick={() => (reel.productName ? onShopProduct?.(reel.productName) : onShopMukhwas?.())}
          aria-label={reel.productName ? `Shop ${reel.productName}` : 'Shop handcrafted mukhwas'}
          className="shrink-0 h-11 px-3 rounded-lg border-2 border-[#2F1C1A] bg-white text-[#2F1C1A] text-xs font-extrabold uppercase tracking-wide flex items-center gap-1.5 shadow-[2px_2px_0_#2F1C1A] active:translate-y-px active:shadow-none hover:bg-[#FFF1E3] transition"
        >
          Shop <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
};

const VideoGallery: React.FC<GalleryProps> = ({ onShopMukhwas, onShopProduct }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  if (REELS.length === 0) return null;

  const scrollBy = (dir: 1 | -1) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('.reel-card');
    el.scrollBy({ left: dir * ((card?.offsetWidth ?? 260) + 16), behavior: 'smooth' });
  };

  return (
    <section className="py-16 sm:py-20 px-4 bg-[#FFF1E3]">
      <div className="max-w-7xl mx-auto">
        <h2 className="title-wave text-3xl sm:text-5xl font-bold serif text-[#2F1C1A] text-center mb-10 sm:mb-14">
          Watch &amp; Shop
        </h2>
        <div ref={trackRef} className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          {REELS.map(reel => <ReelCard key={reel.id} reel={reel} onShopMukhwas={onShopMukhwas} onShopProduct={onShopProduct} />)}
        </div>
        <div className="mt-6 flex justify-center gap-3 xl:hidden">
          <button onClick={() => scrollBy(-1)} aria-label="Previous videos" className="w-12 h-10 rounded-lg border-2 border-[#2F1C1A] bg-white text-[#2F1C1A] flex items-center justify-center shadow-[2px_2px_0_#2F1C1A] active:translate-y-px active:shadow-none transition">
            <ArrowLeft size={20} />
          </button>
          <button onClick={() => scrollBy(1)} aria-label="Next videos" className="w-12 h-10 rounded-lg border-2 border-[#2F1C1A] bg-white text-[#2F1C1A] flex items-center justify-center shadow-[2px_2px_0_#2F1C1A] active:translate-y-px active:shadow-none transition">
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </section>
  );
};

export default VideoGallery;
