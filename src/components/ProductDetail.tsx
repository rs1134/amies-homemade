
import React, { useState, useMemo } from 'react';
import { Heart, ShieldCheck, Clock, Truck, ImageOff, ChevronLeft, ChevronRight, ChevronDown, Minus, Plus, Play, ChevronRight as Crumb } from 'lucide-react';
import { Product, CartItem } from '../types.ts';
import { FSSAI_LICENSE, categoryLabel } from '../constants.ts';
import { trackMetaEvent } from '../metaTracking.ts';
import { isVideoUrl } from '../mediaUtils.ts';
import ProductCard, { BESTSELLER_IDS, NO_ADDED_SUGAR_IDS } from './ProductCard.tsx';

// Resize ImageKit images on the fly so the gallery loads fast (some source
// files are 20MB+ raw uploads). Leaves non-ImageKit URLs untouched.
const ikImg = (url: string, w: number) => {
  if (!url || !url.includes('ik.imagekit.io')) return url;
  return `${url.split('?')[0]}?tr=w-${w},q-80,f-auto`;
};

interface ProductDetailProps {
  product: Product;
  onAddToCart: (product: Product, weight: string, subOption?: string) => void;
  onBuyNow?: (product: Product, weight: string, subOption: string | undefined, quantity: number) => void;
  /** Back to the listing (also used for the breadcrumb crumb). */
  onClose: () => void;
  /** Navigate to the home page (breadcrumb "Home"). */
  onNavigateHome?: () => void;
  /** Products shown in the "You may also like" row. */
  related?: Product[];
  /** Open another product (from the related row). */
  onSelectProduct?: (product: Product) => void;
  cart?: CartItem[];
  onUpdateQuantity?: (index: number, delta: number) => void;
  onRemoveFromCart?: (index: number) => void;
}

/** Small collapsible section used for Ingredients / Usage Info / Additional Information. */
const Accordion: React.FC<{ title: string; defaultOpen?: boolean; children: React.ReactNode }> = ({ title, defaultOpen = false, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[#4A3728]/10">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between py-4 text-left"
        aria-expanded={open}
      >
        <span className="font-bold brand-rounded text-sm text-[#4A3728]">{title}</span>
        <ChevronDown size={18} className={`text-[#4A3728]/60 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="pb-5 text-sm text-[#4A3728]/75 leading-relaxed animate-in fade-in slide-in-from-top-1 duration-200">
          {children}
        </div>
      )}
    </div>
  );
};

const ProductDetail: React.FC<ProductDetailProps> = ({ product, onAddToCart, onBuyNow, onClose, onNavigateHome, related = [], onSelectProduct, cart = [], onUpdateQuantity, onRemoveFromCart }) => {
  const [selectedWeight, setSelectedWeight] = useState(product.weights?.[0] || product.weight);
  const [selectedSubOption, setSelectedSubOption] = useState(product.subOptions?.[0]?.name || '');
  const [quantity, setQuantity] = useState(1);
  const [imageError, setImageError] = useState(false);

  // Gallery: use product.images if provided, otherwise fall back to the single image
  const gallery = (product.images && product.images.length > 0) ? product.images : [product.image];
  const [activeImg, setActiveImg] = useState(0);
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const videoRef = React.useRef<HTMLVideoElement>(null);

  // Reset state whenever a different product opens, and scroll to top.
  React.useEffect(() => {
    setActiveImg(0);
    setImageError(false);
    setIsVideoPlaying(false);
    setQuantity(1);
    setSelectedWeight(product.weights?.[0] || product.weight);
    setSelectedSubOption(product.subOptions?.[0]?.name || '');
    window.scrollTo({ top: 0, behavior: 'auto' });

    trackMetaEvent('ViewContent', {
      customData: {
        value: product.price,
        currency: 'INR',
        content_name: product.name,
        content_ids: [product.id],
        content_type: 'product',
      },
      userData: { country: 'in' },
    });
  }, [product.id]);

  // Find the currently selected sub-option prices if they exist
  const activePrices = useMemo(() => {
    if (!product.subOptions) return product.prices || { [product.weight]: product.price };
    const option = product.subOptions.find(o => o.name === selectedSubOption);
    return option ? option.prices : product.prices || { [product.weight]: product.price };
  }, [product.subOptions, product.prices, product.weight, product.price, selectedSubOption]);

  // Dynamic price calculation
  const currentPrice = activePrices[selectedWeight] || product.price;
  const originalPrice = product.mrp ?? Math.ceil(currentPrice / 0.9 / 5) * 5;
  const savePct = Math.round((1 - currentPrice / originalPrice) * 100);

  // Ingredients are variant-specific when a sub-option supplies them.
  const displayIngredients = product.subOptions?.find(o => o.name === selectedSubOption)?.ingredients ?? product.ingredients;

  // Swipe support for mobile gallery
  const touchStartX = React.useRef<number | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 40) {
      setIsVideoPlaying(false);
      if (dx < 0) setActiveImg(i => (i + 1) % gallery.length);
      else setActiveImg(i => (i - 1 + gallery.length) % gallery.length);
    }
    touchStartX.current = null;
  };

  const handleAddToCart = () => {
    if (product.outOfStock) return;
    for (let i = 0; i < quantity; i++) onAddToCart(product, selectedWeight, selectedSubOption);
  };

  const handleBuyNow = () => {
    if (product.outOfStock) return;
    if (onBuyNow) onBuyNow(product, selectedWeight, selectedSubOption, quantity);
    else handleAddToCart();
  };

  return (
    <div className="pt-24 sm:pt-28 pb-16 sm:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs sm:text-sm text-[#4A3728]/50 brand-rounded mb-6 sm:mb-8">
          <button onClick={() => onNavigateHome?.()} className="hover:text-coral transition-colors">Home</button>
          <Crumb size={14} className="opacity-50" />
          <button onClick={onClose} className="hover:text-coral transition-colors">{categoryLabel(product.category)}</button>
          <Crumb size={14} className="opacity-50" />
          <span className="text-[#4A3728] font-semibold truncate">{product.name}</span>
        </nav>

        <div className="grid md:grid-cols-2 gap-6 lg:gap-12">
          {/* ── Left: image gallery (natural ratio, no gaps) + thumbnail row ── */}
          <div className="min-w-0 flex flex-col gap-3 md:sticky md:top-28 md:self-start">
            <div className="relative w-full">
              {/* Fixed aspect-ratio container prevents height jump when switching images */}
              <div
                className="relative rounded-2xl overflow-hidden bg-cream aspect-square"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                {!imageError ? (
                  isVideoUrl(gallery[activeImg]) ? (
                    <>
                      <video
                        ref={videoRef}
                        src={gallery[activeImg]}
                        poster={product.videoPoster}
                        className="absolute inset-0 w-full h-full object-contain"
                        playsInline
                        preload="auto"
                        controls={isVideoPlaying}
                        onEnded={() => setIsVideoPlaying(false)}
                      />
                      {!isVideoPlaying && (
                        <button
                          onClick={() => {
                            setIsVideoPlaying(true);
                            videoRef.current?.play().catch(() => {});
                          }}
                          aria-label={`Play video: ${product.name}`}
                          className="absolute inset-0 flex items-center justify-center bg-black/10 hover:bg-black/25 transition-colors group/play"
                        >
                          <span className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center shadow-xl group-hover/play:scale-110 transition-transform">
                            <Play size={26} className="text-coral ml-1" fill="currentColor" />
                          </span>
                        </button>
                      )}
                    </>
                  ) : (
                    <img
                      src={ikImg(gallery[activeImg], 800)}
                      alt={`${product.name} — photo ${activeImg + 1}`}
                      onError={() => setImageError(true)}
                      decoding="async"
                      fetchPriority="high"
                      className="absolute inset-0 w-full h-full object-contain"
                    />
                  )
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-coral/5 text-coral/30 p-12 text-center">
                    <ImageOff size={48} strokeWidth={1} className="mb-4" />
                    <p className="brand-script text-3xl opacity-60">amie's</p>
                    <p className="brand-rounded text-xs font-bold uppercase tracking-widest mt-2">Homemade With Love</p>
                  </div>
                )}
                {/* Preload all gallery images so switching is instant. These must load
                    eagerly (no `loading="lazy"`) — the container is `display:none`, and a
                    lazy image inside a display:none element never counts as "near viewport",
                    so the browser never actually fetches it. That silently broke this preload
                    and made every image switch do a fresh network fetch instead of hitting a
                    warm cache. Videos are excluded — they'd fail to decode as <img> and
                    trip the onError fallback for the whole gallery. */}
                <div aria-hidden className="hidden">
                  {gallery.map((img, i) => i !== activeImg && !isVideoUrl(img) && (
                    <img key={img} src={ikImg(img, 800)} alt="" decoding="async" />
                  ))}
                </div>
              </div>

              {/* Same tag as the shop card, so a shopper remembers this is a bestseller */}
              {BESTSELLER_IDS.has(product.id) && !product.outOfStock && (
                <span className="absolute top-3 left-3 z-10 pointer-events-none uppercase rounded-md text-[9px] sm:text-[10px] font-bold tracking-widest px-2 py-0.5 bg-white/85 backdrop-blur-sm text-[#4A3728]/80 shadow-sm">
                  Bestseller
                </span>
              )}

              {gallery.length > 1 && !imageError && (
                <div className="absolute inset-0 hidden md:flex items-center justify-between px-3 pointer-events-none z-10">
                  <button
                    onClick={() => { setIsVideoPlaying(false); setActiveImg(i => (i - 1 + gallery.length) % gallery.length); }}
                    aria-label="Previous photo"
                    className="pointer-events-auto flex w-9 h-9 items-center justify-center rounded-full bg-white/85 hover:bg-white text-[#4A3728] shadow-lg transition-colors"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => { setIsVideoPlaying(false); setActiveImg(i => (i + 1) % gallery.length); }}
                    aria-label="Next photo"
                    className="pointer-events-auto flex w-9 h-9 items-center justify-center rounded-full bg-white/85 hover:bg-white text-[#4A3728] shadow-lg transition-colors"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>

            {/* Mobile swipe dots */}
            {gallery.length > 1 && !imageError && (
              <div className="flex md:hidden justify-center gap-1.5 -mt-1">
                {gallery.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setActiveImg(i); setIsVideoPlaying(false); }}
                    className={`rounded-full transition-all duration-200 ${i === activeImg ? 'w-4 h-1.5 bg-coral' : 'w-1.5 h-1.5 bg-[#4A3728]/20'}`}
                  />
                ))}
              </div>
            )}

            {gallery.length > 1 && !imageError && (
              <div className="flex gap-2 overflow-x-auto no-scrollbar">
                {gallery.map((img, i) => (
                  <button
                    key={img}
                    onClick={() => { setActiveImg(i); setIsVideoPlaying(false); }}
                    aria-label={`View photo ${i + 1}`}
                    className={`relative w-14 h-14 sm:w-16 sm:h-16 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all bg-[#F5EFE6] ${i === activeImg ? 'border-coral' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <img src={isVideoUrl(img) ? (product.videoPoster || '') : ikImg(img, 120)} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
                    {isVideoUrl(img) && (
                      <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                        <Play size={14} className="text-white" fill="currentColor" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Right: product info ── */}
          <div className="min-w-0">
            <span className="text-coral font-bold brand-rounded text-xs uppercase tracking-widest">{categoryLabel(product.category)}</span>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-[#4A3728] serif mt-1 mb-4">{product.name}</h1>

            {/* Price block (JoySpoon style) */}
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-2xl sm:text-3xl font-bold text-coral">MRP ₹{currentPrice}</span>
              <span className="text-sm text-gray-400 line-through">MRP ₹{originalPrice}</span>
              <span className="text-[10px] font-bold bg-[#F14E4E] text-white px-2 py-0.5 rounded-full uppercase tracking-wide">SAVE {savePct}%</span>
              {product.id === 'm16' && (
                <span className="text-[10px] font-extrabold bg-[#2E9E5B] text-white px-2 py-0.5 rounded-full uppercase tracking-wide animate-tag-flash">Highest Savings</span>
              )}
            </div>
            <p className="text-xs text-[#4A3728]/50 brand-rounded mb-3">Inclusive of taxes</p>
            {NO_ADDED_SUGAR_IDS.has(product.id) && (
              <span className="inline-block bg-[#4A3728] text-white text-[10px] sm:text-xs font-semibold px-2.5 py-1 rounded-md mb-3">
                No Added Sugar
              </span>
            )}

            {product.lowStock && !product.outOfStock && (
              <p className="inline-flex items-center gap-2 mb-4 px-3 py-1.5 rounded-full bg-[#F04E4E]/10 border border-[#F04E4E]/25 text-[#F04E4E] text-xs font-bold brand-rounded">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-[#F04E4E] opacity-75 animate-ping" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#F04E4E]" />
                </span>
                Last few pieces remaining in stock
              </p>
            )}

            {product.rating && product.reviewCount && (
              <div className="flex items-center gap-1.5 mb-5">
                <div className="flex">
                  {[1,2,3,4,5].map(i => {
                    const filled = i <= Math.floor(product.rating!);
                    const half = !filled && i === Math.ceil(product.rating!) && product.rating! % 1 !== 0;
                    return (
                      <span key={i} style={{ position: 'relative', display: 'inline-block', fontSize: '15px', lineHeight: 1 }}>
                        <span style={{ color: '#e5e7eb' }}>★</span>
                        {(filled || half) && (
                          <span style={{ position: 'absolute', left: 0, top: 0, overflow: 'hidden', width: filled ? '100%' : '50%', color: '#fbbf24' }}>★</span>
                        )}
                      </span>
                    );
                  })}
                </div>
                <span className="text-xs text-gray-500">{product.reviewCount} reviews</span>
              </div>
            )}

            {/* Delivery reassurance — scoped to the two gift hampers
                specifically, since the biggest hesitation at checkout for a
                gift is "will it arrive in time". Kept accurate to the real
                delivery promise already used elsewhere (Ahmedabad same day,
                pan-India 3-5 days) rather than a blanket "next-day" claim
                that wouldn't hold for customers outside Ahmedabad. */}
            {product.id === 'g5' && (
              <div className="flex items-start gap-2.5 mb-5 p-3.5 rounded-2xl bg-[#F6C94C]/10 border border-[#F6C94C]/30">
                <Truck size={18} className="text-coral flex-shrink-0 mt-0.5" />
                <p className="text-[13px] text-[#4A3728]/80 leading-snug">
                  <span className="font-bold text-[#4A3728]">Order now for the perfect gift.</span> Same-day delivery available in Ahmedabad.
                </p>
              </div>
            )}

            <div className="border-t border-[#4A3728]/10 my-5" />

            {/* Sub options */}
            {product.subOptions && (
              <div className="mb-6">
                <h4 className="text-xs font-bold brand-rounded mb-3 uppercase tracking-wider">Select Variety</h4>
                <div className="flex flex-col gap-2">
                  {product.subOptions.map(opt => (
                    <button
                      key={opt.name}
                      onClick={() => setSelectedSubOption(opt.name)}
                      className={`px-4 py-3 rounded-2xl font-bold brand-rounded text-sm transition-all border-2 flex justify-between items-center ${
                        selectedSubOption === opt.name ? 'bg-coral/5 border-coral text-coral shadow-sm' : 'border-coral/10 text-[#4A3728]/70 hover:bg-coral/5'
                      }`}
                    >
                      <span>{opt.name}</span>
                      {selectedSubOption === opt.name && <div className="w-3 h-3 rounded-full bg-coral"></div>}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size / weight options */}
            <div className="mb-6">
              <h4 className="text-xs font-bold brand-rounded mb-3 uppercase tracking-wider">Size: <span className="text-[#4A3728]/60">{selectedWeight}</span></h4>
              <div className="flex flex-wrap gap-2">
                {(product.weights || [product.weight]).map(w => (
                  <button
                    key={w}
                    onClick={() => setSelectedWeight(w)}
                    className={`px-5 py-2 rounded-full font-bold brand-rounded text-xs transition-all border-2 ${
                      selectedWeight === w ? 'bg-coral border-coral text-white shadow-lg' : 'border-coral/20 text-coral hover:bg-coral/5'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity stepper + Add to cart (with running total), side by side */}
            <div className="flex items-stretch gap-3 mb-3">
              {!product.outOfStock && (
                <div className="flex items-center justify-between border-2 border-coral rounded-2xl bg-white w-[9.5rem] sm:w-44 flex-shrink-0">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="px-4 py-4 text-coral hover:bg-coral/5 rounded-l-2xl transition-colors"
                  >
                    <Minus size={16} />
                  </button>
                  <span className="font-bold brand-rounded text-lg text-coral tabular-nums text-center" aria-live="polite">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    aria-label="Increase quantity"
                    className="px-4 py-4 text-coral hover:bg-coral/5 rounded-r-2xl transition-colors"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              )}
              <button
                disabled={product.outOfStock}
                onClick={handleAddToCart}
                className={`flex-1 py-4 px-3 rounded-2xl font-bold brand-rounded text-sm sm:text-base transition-all ${product.outOfStock ? 'bg-[#4A3728]/10 text-[#4A3728]/40 cursor-not-allowed' : 'bg-white text-coral border-2 border-coral hover:bg-coral/5 active:scale-95'}`}
              >
                {product.outOfStock ? 'Out of Stock' : `Add to cart · ₹${(currentPrice * quantity).toLocaleString('en-IN')}`}
              </button>
            </div>
            {!product.outOfStock && (
              <button
                onClick={handleBuyNow}
                className="group/btn w-full mb-6 py-4 px-5 rounded-2xl font-bold brand-rounded uppercase tracking-widest text-sm transition-all flex items-center justify-center gap-3 bg-coral text-white hover:scale-[1.02] active:scale-95 shadow-xl shadow-coral/30"
              >
                <span>Buy Now</span>
                <div className="flex -space-x-2">
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm ring-1 ring-black/5 overflow-hidden">
                    <img src="https://ik.imagekit.io/amieshomemade/paytm-logo.svg" alt="Paytm" className="w-4 h-auto" />
                  </div>
                  <div className="w-6 h-6 rounded-full bg-[#5F259F] flex items-center justify-center shadow-sm ring-1 ring-black/5">
                    <span className="text-white text-[10px] font-black italic leading-none">पे</span>
                  </div>
                  <div className="w-6 h-6 rounded-full bg-white flex items-center justify-center shadow-sm ring-1 ring-black/5 overflow-hidden">
                    <img src="https://ik.imagekit.io/amieshomemade/google-pay-icon.webp" alt="Google Pay" className="w-4 h-auto" />
                  </div>
                </div>
              </button>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-2 gap-3 mb-8">
              <div className="flex items-center gap-1.5 text-[10px] font-bold brand-rounded uppercase text-[#4A3728]/50">
                <ShieldCheck size={13} className="text-green-500" /> Hygienic Prep
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold brand-rounded uppercase text-[#4A3728]/50">
                <Truck size={13} className="text-blue-500" /> Pan India Shipping
              </div>
              <div className="flex items-center gap-1.5 text-[10px] font-bold brand-rounded uppercase text-[#4A3728]/50 col-span-2">
                Also Available on <img src="https://ik.imagekit.io/amieshomemade/Amazon-logo-meaning.jpg" alt="Amazon" className="h-4 w-auto object-contain" />
              </div>
            </div>

            {/* Accordions */}
            <div className="mt-6">
              <Accordion title="Product Description" defaultOpen>
                <p className="leading-relaxed">{product.description}</p>
              </Accordion>
              <Accordion title="Ingredients">
                <div className="flex flex-wrap gap-1.5">
                  {displayIngredients.map(i => (
                    <span key={i} className="text-xs text-[#4A3728]/80 bg-[#F6C94C]/15 px-2.5 py-1 rounded-full">• {i}</span>
                  ))}
                </div>
              </Accordion>
              <Accordion title="Additional Information">
                <ul className="space-y-1.5">
                  <li><span className="font-semibold text-[#4A3728]">Available sizes:</span> {(product.weights || [product.weight]).join(', ')}</li>
                  <li><span className="font-semibold text-[#4A3728]">Category:</span> {categoryLabel(product.category)}</li>
                  <li><span className="font-semibold text-[#4A3728]">Best before:</span> {product.shelfLife || '6 months'} from the date of packaging.</li>
                  <li>Handcrafted in small batches in Ahmedabad.</li>
                  <li>No artificial colours, flavours, or preservatives.</li>
                  {FSSAI_LICENSE && (
                    <li><span className="font-semibold text-[#4A3728]">FSSAI Lic. No.:</span> {FSSAI_LICENSE}</li>
                  )}
                </ul>
              </Accordion>
            </div>
          </div>
        </div>

        {/* ── You may also like ── */}
        {related.length > 0 && (
          <section className="mt-16 sm:mt-24">
            <h2 className="title-wave text-2xl sm:text-3xl lg:text-4xl font-bold text-[#4A3728] serif mb-8">Frequently Bought Together</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
              {related.slice(0, 4).map(p => {
                const cartIndex = cart.findIndex(ci => ci.id === p.id && ci.selectedWeight === p.weight && !ci.selectedSubOption);
                return (
                  <ProductCard
                    key={p.id}
                    product={p}
                    onAddToCart={(prod) => onAddToCart(prod, prod.weights?.[0] || prod.weight)}
                    onOpen={(prod) => onSelectProduct?.(prod)}
                    cartQuantity={cartIndex >= 0 ? cart[cartIndex].quantity : 0}
                    onDecrement={() => cartIndex >= 0 && onUpdateQuantity?.(cartIndex, -1)}
                    onRemove={() => cartIndex >= 0 && onRemoveFromCart?.(cartIndex)}
                  />
                );
              })}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetail;
