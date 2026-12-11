import React, { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Play, Plus } from 'lucide-react';
import { PRODUCTS } from '../constants.ts';
import { Product } from '../types.ts';

interface ReelVideo {
  id: string;
  url: string;
  title: string;
  // Explicit poster override — required for non-ImageKit-hosted videos
  // (e.g. Vercel Blob), since the /ik-thumbnail.jpg trick below only works
  // for ImageKit URLs. Omit for ImageKit-hosted videos; posterFor() derives
  // it automatically for those.
  poster?: string;
  /** Product shown under the video with a quick-add button. */
  productId?: string;
}

// Add more entries here as videos come in — each just needs a hosted URL
// and a title. Self-hosted (not embedded from Instagram) so playback stays
// entirely on-site and never redirects visitors away.
const REELS: ReelVideo[] = [
  {
    id: 'reel-1',
    productId: 'm14',
    url: 'https://ik.imagekit.io/amieshomemade/IMG_4009.MP4?updatedAt=1783521371269',
    title: 'Made for Those Who Love Authentic Mukhwas',
  },
  {
    id: 'reel-2',
    productId: 'm1',
    url: 'https://ik.imagekit.io/amieshomemade/0A3E902E-498B-4FA2-9191-E882D1649588%20(1)%20(1).mp4',
    title: 'Freshly Made, Straight From Ahmedabad',
  },
  {
    id: 'reel-7',
    productId: 'm5',
    url: 'https://ik.imagekit.io/amieshomemade/finall.mp4',
    // Explicit poster: ImageKit's auto-thumbnail grabs frame 0, which is a
    // black frame for this clip. Using a locally-hosted frame instead.
    poster: '/video-reel7-poster.jpg',
    title: 'Loved by Customers, Batch After Batch',
  },
  {
    id: 'reel-3',
    productId: 'g4',
    url: 'https://ik.imagekit.io/amieshomemade/Amies%20homemade%20hamper%20(1)%20(1)%20(1).mp4',
    title: 'Beautifully Packed, Ready to Gift',
  },
  {
    id: 'reel-4',
    productId: 'm11',
    url: 'https://ik.imagekit.io/amieshomemade/8ec7a427f345417689013b4078d6e88b.mp4',
    title: 'Handcrafted With Love, Every Batch',
  },
  {
    id: 'reel-5',
    productId: 'sf3',
    url: 'https://ik.imagekit.io/amieshomemade/7a211d6446bc4f6bbc29512093ce6f74.mp4',
    title: 'Real Ingredients, No Shortcuts',
  },
  {
    id: 'reel-6',
    productId: 'm4',
    url: 'https://pylrhmzbpym3sbxd.public.blob.vercel-storage.com/06B02CB0-E532-400D-B460-0C4AC34E8F51%20%281%29%20%281%29.mp4',
    poster: 'https://pylrhmzbpym3sbxd.public.blob.vercel-storage.com/video6-poster-v2.jpg',
    title: 'Straight From the Kitchen',
  },
  {
    id: 'reel-8',
    productId: 'm12',
    url: 'https://ik.imagekit.io/amieshomemade/0BAC5AEA-2AC3-4E93-965C-11AA6622FA80.mp4',
    title: 'Loved by Our Community',
  },
];

// ImageKit can extract a real thumbnail frame from a hosted video by
// appending /ik-thumbnail.jpg to its path — needed because iOS Safari (and
// some other mobile browsers) never paints a video's first frame on its own,
// even with preload="metadata", leaving the card solid black until played.
const posterFor = (videoUrl: string) => `${videoUrl.split('?')[0]}/ik-thumbnail.jpg`;

const ikImg = (url: string, w: number) =>
  url.includes('ik.imagekit.io') ? `${url.split('?')[0]}?tr=w-${w},q-80,f-auto` : url;

interface GalleryProps {
  onAddToCart?: (product: Product, weight?: string) => void;
  onOpenProduct?: (product: Product) => void;
}

const ReelCard: React.FC<{ reel: ReelVideo } & GalleryProps> = ({ reel, onAddToCart, onOpenProduct }) => {
  const [playing, setPlaying] = useState(false);
  const [added, setAdded] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const product = reel.productId ? PRODUCTS.find(p => p.id === reel.productId) : undefined;

  // Calling .play() inside the click handler (a real user gesture) is what
  // actually starts playback on the first tap, on both desktop and mobile.
  const handlePlay = () => {
    setPlaying(true);
    videoRef.current?.play().catch(() => { /* ignore — browser may still need controls tap */ });
  };

  const price = product ? (product.prices?.[product.weight] ?? product.price) : 0;
  const mrp = product ? (product.mrp ?? Math.ceil(price / 0.9 / 5) * 5) : 0;
  const offPct = product ? Math.round((1 - price / mrp) * 100) : 0;
  const needsOptions = !!product?.subOptions;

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
          controls={playing}
          onEnded={() => setPlaying(false)}
        />
        {!playing && (
          <button
            onClick={handlePlay}
            aria-label={`Play video: ${reel.title}`}
            className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/25 transition-colors group"
          >
            <span className="w-14 h-14 rounded-full bg-white/90 flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform">
              <Play size={22} className="text-coral ml-0.5" fill="currentColor" />
            </span>
          </button>
        )}
      </div>

      {product ? (
        <div className="flex items-start gap-2 px-2 pt-3 pb-2">
          <div className="min-w-0 flex-1">
            <button
              onClick={() => onOpenProduct?.(product)}
              className="block text-left text-[#2F1C1A] font-semibold text-[15px] leading-snug line-clamp-2 hover:text-coral transition-colors"
            >
              {product.name}
            </button>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-[#2F1C1A] font-bold text-lg">₹{price}</span>
              {mrp > price && <span className="text-[#4A3728]/50 line-through text-sm">₹{mrp}</span>}
              {offPct > 0 && <span className="bg-[#FBD15B] text-[#4A3728] text-[10px] font-bold px-1.5 py-0.5 rounded">{offPct}% OFF</span>}
            </div>
          </div>
          <button
            aria-label={needsOptions ? `Choose options for ${product.name}` : `Add ${product.name} to cart`}
            onClick={() => {
              if (needsOptions) { onOpenProduct?.(product); return; }
              onAddToCart?.(product);
              setAdded(true);
              setTimeout(() => setAdded(false), 900);
            }}
            className={`shrink-0 w-11 h-11 rounded-lg border-2 border-[#2F1C1A] text-[#2F1C1A] flex items-center justify-center shadow-[2px_2px_0_#2F1C1A] active:translate-y-px active:shadow-none transition ${added ? 'bg-green-600 border-green-700 text-white shadow-none' : 'bg-white hover:bg-[#FFF1E3]'}`}
          >
            {added ? <Check size={20} /> : <Plus size={20} />}
          </button>
        </div>
      ) : (
        <p className="px-2 pt-3 pb-2 text-[#2F1C1A] font-semibold text-[15px] leading-snug">{reel.title}</p>
      )}
    </div>
  );
};

const VideoGallery: React.FC<GalleryProps> = ({ onAddToCart, onOpenProduct }) => {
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
          The Buzz Around Amie's Homemade
        </h2>
        <div ref={trackRef} className="flex gap-4 sm:gap-6 overflow-x-auto snap-x snap-mandatory pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
          {REELS.map(reel => <ReelCard key={reel.id} reel={reel} onAddToCart={onAddToCart} onOpenProduct={onOpenProduct} />)}
        </div>
        <div className="mt-6 flex justify-center gap-3">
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
