import { useRef, useState, type MouseEvent } from 'react';
import { Check, ChevronDown, Star } from 'lucide-react';
import { Product } from '../types.ts';
import { BESTSELLER_IDS, BEST_VALUE_IDS, NO_ADDED_SUGAR_IDS } from './ProductCard.tsx';
import { PRODUCT_TAGLINES } from '../taglines.ts';

const ikImg = (url: string, w: number) => {
  if (!url.includes('ik.imagekit.io')) return url;
  return `${url.split('?')[0]}?tr=w-${w},q-80,f-auto`;
};

// Combo with the biggest discount: gets a green flashing "Highest Savings" tag on its card.
const HIGHEST_SAVINGS_IDS = new Set(['m16']);

// Products that show a custom yellow tag instead of the default one (e.g. "New").
const CUSTOM_TAGS: Record<string, string> = { m15: 'Winter Special' };

interface ProductTileProps {
  product: Product;
  href: string;
  /** Overrides the automatic top-left badge (Best Value / Bestseller / New). */
  badge?: string;
  /** Hide the automatic "Bestseller" badge (used in Crowd Favourites, where everything is a bestseller). */
  hideBestseller?: boolean;
  onOpen: (product: Product) => void;
  /** Called with the chosen pack size (undefined = the product's default). */
  onAddToCart: (product: Product, weight?: string) => void;
}

// Card used on the home-page bestsellers and the shop grid: photo with badge +
// rating, name, one-line description, price / MRP / % off, pack-size dropdown
// (only when the product has more than one size) and Add to Cart.
export default function ProductTile({ product, href, badge, hideBestseller, onOpen, onAddToCart }: ProductTileProps) {
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const weights = product.weights && product.weights.length > 1 ? product.weights : null;
  const [weight, setWeight] = useState(product.weight);

  const price = product.prices?.[weight] ?? product.price;
  // An explicit MRP belongs to the default size; other sizes use the usual +10% estimate.
  const mrp = weight === product.weight && product.mrp ? product.mrp : Math.ceil(price / 0.9 / 5) * 5;
  const offPct = Math.round((1 - price / mrp) * 100);
  const needsOptions = !!product.subOptions;
  const tagline = PRODUCT_TAGLINES[product.id];
  const isOOS = !!product.outOfStock;
  const label = badge ?? CUSTOM_TAGS[product.id] ?? (HIGHEST_SAVINGS_IDS.has(product.id) ? 'Highest Savings' : BEST_VALUE_IDS.has(product.id) ? 'Best Value' : BESTSELLER_IDS.has(product.id) && !hideBestseller ? 'Bestseller' : product.isNew ? 'New' : '');
  // Second photo, shown on hover (desktop). Only fetched after the first hover.
  const isVideo = (u: string) => /\.(mp4|mov|webm)(\?|$)/i.test(u);
  const hoverImg = product.images?.find(u => !isVideo(u) && u.split('?')[0] !== product.image.split('?')[0]);
  const [hovered, setHovered] = useState(false);
  const open = (e: MouseEvent) => { e.preventDefault(); onOpen(product); };

  const add = () => {
    if (isOOS) return;
    if (needsOptions) { onOpen(product); return; }
    onAddToCart(product, weight === product.weight ? undefined : weight);
    setJustAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <div className="group flex flex-col bg-white rounded-[1.75rem] overflow-hidden border border-[#4A3728]/10 shadow-sm hover:shadow-xl transition-shadow duration-300">
      <a href={href} onClick={open} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#FFF9F0]" onMouseEnter={() => hoverImg && setHovered(true)}>
          <img
            src={ikImg(product.image, 600)}
            srcSet={`${ikImg(product.image, 400)} 400w, ${ikImg(product.image, 700)} 700w`}
            sizes="(max-width: 640px) 46vw, 30vw"
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={600}
            height={750}
            className={`w-full h-full object-cover transition-transform duration-500 ${isOOS ? 'opacity-70' : 'group-hover:scale-105'}`}
          />
          {hoverImg && hovered && !isOOS && (
            <img
              src={ikImg(hoverImg, 600)}
              alt=""
              aria-hidden="true"
              decoding="async"
              width={600}
              height={750}
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            />
          )}
          {label && !isOOS && (
            <span className={`absolute top-3 left-3 uppercase rounded-md ${label === 'Winter Special' ? 'text-[10px] sm:text-xs font-extrabold tracking-wide px-2.5 py-1 bg-gradient-to-br from-[#EAF6FF] via-[#BFE0F7] to-[#8CC4EC] text-[#164E7C] ring-1 ring-white/80 shadow-[0_0_10px_rgba(140,196,236,0.7)] backdrop-blur-sm' : label === 'Highest Savings' ? 'text-[10px] sm:text-xs font-extrabold tracking-wide px-2.5 py-1 bg-[#2E9E5B] text-white animate-tag-flash' : label === 'Best Value' ? 'text-[10px] sm:text-xs font-extrabold tracking-wide px-2.5 py-1 bg-[#2E9E5B] text-white' : label === 'Bestseller' ? 'text-[9px] sm:text-[10px] font-bold tracking-widest px-2 py-0.5 bg-white/85 backdrop-blur-sm text-[#4A3728]/80 shadow-sm' : 'text-[10px] sm:text-xs font-extrabold tracking-wide px-2.5 py-1 bg-[#FBD15B] text-[#4A3728]'}`}>
              {label === 'Winter Special' ? '❄ ' : ''}{label}
            </span>
          )}
          {isOOS && (
            <span className="absolute top-3 left-3 bg-white text-[#4A3728] text-[10px] sm:text-xs font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-md border border-[#4A3728]/20">
              Out of stock
            </span>
          )}
          {!product.isNew && product.rating ? (
            <span className="absolute bottom-3 left-3 flex items-center gap-1 bg-white/95 text-[#4A3728] text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
              <Star size={13} className="fill-[#F5A623] text-[#F5A623]" />
              {product.rating}
              {product.reviewCount ? <span className="font-medium text-[#4A3728]/50">({product.reviewCount})</span> : null}
            </span>
          ) : null}
          {product.lowStock && !isOOS && (
            <span className="absolute bottom-3 right-3 bg-[#F04E4E] text-white text-[10px] font-bold px-2 py-1 rounded-full shadow">
              Last few left
            </span>
          )}
        </div>

        <div className="px-3 sm:px-5 pt-4">
          {NO_ADDED_SUGAR_IDS.has(product.id) && (
            <span className="inline-block bg-[#4A3728] text-white text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-md mb-2.5">
              No Added Sugar
            </span>
          )}
          <h3 className="serif font-bold uppercase text-[#4A3728] text-sm sm:text-lg leading-snug">{product.name}</h3>
          {tagline ? (
            <p className="mt-1.5 text-[12px] sm:text-sm text-[#4A3728]/70 leading-snug line-clamp-5 sm:line-clamp-3">{tagline}</p>
          ) : (
            <p className="hidden sm:block sm:line-clamp-2 mt-1 text-[13px] text-[#4A3728]/65 leading-snug">
              {product.description}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2.5">
            <span className="text-lg sm:text-xl font-extrabold text-[#4A3728]">₹{price}</span>
            <span className="text-sm text-[#4A3728]/40 line-through">₹{mrp}</span>
            {offPct > 0 && (
              <span className="bg-[#FBD15B] text-[#4A3728] text-[10px] sm:text-xs font-bold px-1.5 py-0.5 rounded">{offPct}% OFF</span>
            )}
          </div>
        </div>
      </a>

      <div className="px-3 sm:px-5 pb-4 sm:pb-5 pt-3 mt-auto">
        {weights && !needsOptions && (
          <div className="relative mb-2.5">
            <select
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              aria-label={`Pack size for ${product.name}`}
              className="w-full appearance-none rounded-lg border-2 border-[#4A3728]/20 bg-white px-3 py-2 pr-9 text-xs sm:text-sm font-bold text-[#4A3728] focus:outline-none focus:border-[#F14E4E]"
            >
              {weights.map(w => <option key={w} value={w}>{w}</option>)}
            </select>
            <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#4A3728]/60" />
          </div>
        )}
        <button
          type="button"
          onClick={add}
          disabled={isOOS}
          className={`w-full py-3 rounded-lg text-xs sm:text-sm font-extrabold uppercase tracking-wide text-white transition active:scale-[0.98] disabled:bg-[#4A3728]/30 disabled:cursor-not-allowed ${justAdded ? 'bg-green-600' : 'bg-[#F14E4E] hover:bg-[#d43d3d]'}`}
        >
          {isOOS ? 'Out of stock' : justAdded ? <span className="inline-flex items-center gap-1.5"><Check size={16} /> Added</span> : needsOptions ? 'Choose Options' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
