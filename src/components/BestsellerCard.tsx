import { useRef, useState, type MouseEvent } from 'react';
import { Check, Star } from 'lucide-react';
import { Product } from '../types.ts';

const ikImg = (url: string, w: number) => {
  if (!url.includes('ik.imagekit.io')) return url;
  return `${url.split('?')[0]}?tr=w-${w},q-80,f-auto`;
};

interface BestsellerCardProps {
  product: Product;
  href: string;
  /** Short factual line shown in the dark pill above the name, e.g. "Amla · Ginger · Beet". */
  tag?: string;
  /** Top-left badge text (default "Bestseller"). */
  badge?: string;
  onOpen: (product: Product) => void;
  onAddToCart: (product: Product) => void;
}

// Home-page bestseller card: photo with badge + rating, ingredient pill, name,
// one-line description, price / MRP / % off, pack size and Add to Cart.
export default function BestsellerCard({ product, href, tag, badge = 'Bestseller', onOpen, onAddToCart }: BestsellerCardProps) {
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const price = product.prices?.[product.weight] ?? product.price;
  const mrp = product.mrp ?? Math.ceil(price / 0.9 / 5) * 5;
  const offPct = Math.round((1 - price / mrp) * 100);
  const needsOptions = !!product.subOptions;
  const open = (e: MouseEvent) => { e.preventDefault(); onOpen(product); };

  const add = () => {
    if (needsOptions) { onOpen(product); return; }
    onAddToCart(product);
    setJustAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 900);
  };

  return (
    <div className="group flex flex-col bg-white rounded-[1.75rem] overflow-hidden border border-[#4A3728]/10 shadow-sm hover:shadow-xl transition-shadow duration-300">
      <a href={href} onClick={open} className="block">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#FFF9F0]">
          <img
            src={ikImg(product.image, 600)}
            srcSet={`${ikImg(product.image, 400)} 400w, ${ikImg(product.image, 700)} 700w`}
            sizes="(max-width: 640px) 46vw, 30vw"
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={600}
            height={750}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <span className="absolute top-3 left-3 bg-[#FBD15B] text-[#4A3728] text-[10px] sm:text-xs font-extrabold uppercase tracking-wide px-2.5 py-1 rounded-md">
            {badge}
          </span>
          {product.rating ? (
            <span className="absolute bottom-3 left-3 flex items-center gap-1 bg-white/95 text-[#4A3728] text-xs font-bold px-2 py-1 rounded-lg shadow-sm">
              <Star size={13} className="fill-[#F5A623] text-[#F5A623]" />
              {product.rating}
              {product.reviewCount ? <span className="font-medium text-[#4A3728]/50">({product.reviewCount})</span> : null}
            </span>
          ) : null}
        </div>

        <div className="px-3 sm:px-5 pt-4">
          {tag && (
            <span className="inline-block bg-[#4A3728] text-white text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-md mb-2.5">
              {tag}
            </span>
          )}
          <h3 className="serif font-bold uppercase text-[#4A3728] text-sm sm:text-lg leading-snug">{product.name}</h3>
          <p
            className="hidden sm:block mt-1 text-[13px] text-[#4A3728]/65 leading-snug"
            style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}
          >
            {product.description}
          </p>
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
        <div className="w-full rounded-lg border-2 border-[#F5A623]/60 bg-[#FFFBF0] px-3 py-2 text-xs sm:text-sm font-bold text-[#4A3728] mb-2.5">
          {product.weight}
        </div>
        <button
          type="button"
          onClick={add}
          className={`w-full py-3 rounded-lg text-xs sm:text-sm font-extrabold uppercase tracking-wide text-white transition active:scale-[0.98] ${justAdded ? 'bg-green-600' : 'bg-[#F14E4E] hover:bg-[#d43d3d]'}`}
        >
          {justAdded ? <span className="inline-flex items-center gap-1.5"><Check size={16} /> Added</span> : needsOptions ? 'Choose Options' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
}
