import React, { useState, useEffect, useRef, useCallback } from 'react';
import { X, ArrowRight } from 'lucide-react';
import { Product, Category } from '../types.ts';
import { PRODUCTS, isProductVisible, isCategoryVisible, categoryLabel } from '../constants.ts';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
  /** Tapping a "Recommended for you" tile (a shop category, or 'All'). */
  onBrowseCategory?: (cat: Category | 'All') => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  [Category.MUKHWAS]:  'bg-amber-100 text-amber-800',
  [Category.SNACKS]:   'bg-orange-100 text-orange-800',
  [Category.SWEETS]:   'bg-pink-100 text-pink-800',
  [Category.WELLNESS]: 'bg-green-100 text-green-700',
  [Category.GIFTING]:  'bg-purple-100 text-purple-700',
};

const POPULAR_QUERIES = ['Amla Ginger', 'Chatpati Mango', 'Cranberry Mix', 'Mukhwas Trio', 'Hampers'];

const imgOf = (id: string) => PRODUCTS.find(p => p.id === id)?.image ?? '';
const ikImg = (url: string, w: number) => (url.includes('ik.imagekit.io') ? `${url.split('?')[0]}?tr=w-${w},q-80,f-auto` : url);

function searchProducts(query: string): Product[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase().trim();

  const scored = PRODUCTS.filter(isProductVisible).map(p => {
    let score = 0;
    const name = p.name.toLowerCase();
    const cat  = p.category.toLowerCase();
    const desc = p.description.toLowerCase();
    const ings = p.ingredients.map(i => i.toLowerCase()).join(' ');

    if (name === q)                    score += 100;
    else if (name.startsWith(q))       score += 60;
    else if (name.includes(q))         score += 40;
    if (cat.includes(q))               score += 30;
    if (desc.includes(q))              score += 15;
    if (ings.includes(q))              score += 10;

    // multi-word: each word that matches across all fields
    q.split(/\s+/).forEach(word => {
      if (word.length > 1) {
        if (name.includes(word))       score += 8;
        if (cat.includes(word))        score += 6;
        if (desc.includes(word))       score += 4;
        if (ings.includes(word))       score += 4;
      }
    });
    return { product: p, score };
  });

  const filtered = scored.filter(s => s.score > 0).sort((a, b) => b.score - a.score);

  // If the query matches a category, show ALL products in that category — no cap
  const isCategorySearch = Object.values(Category).some(cat =>
    cat.toLowerCase().includes(q) || q.includes(cat.toLowerCase().split(' ')[0])
  );

  const limit = isCategorySearch ? filtered.length : 12;
  return filtered.slice(0, limit).map(s => s.product);
}

function getDisplayPrice(p: Product): string {
  if (p.prices) {
    const firstKey = Object.keys(p.prices)[0];
    return `from ₹${p.prices[firstKey]}`;
  }
  return `₹${p.price}`;
}

const SearchOverlay: React.FC<SearchOverlayProps> = ({ isOpen, onClose, onSelectProduct, onBrowseCategory }) => {
  const [query, setQuery]           = useState('');
  const [results, setResults]       = useState<Product[]>([]);
  const [highlighted, setHighlighted] = useState(-1);
  const inputRef   = useRef<HTMLInputElement>(null);
  const listRef    = useRef<HTMLDivElement>(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setResults([]);
      setHighlighted(-1);
      setTimeout(() => inputRef.current?.focus(), 60);
    }
  }, [isOpen]);

  // Live search
  useEffect(() => {
    const res = searchProducts(query);
    setResults(res);
    setHighlighted(-1);
  }, [query]);

  // Keyboard navigation
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { onClose(); return; }
    if (!results.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted(h => Math.min(h + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted(h => Math.max(h - 1, -1));
    } else if (e.key === 'Enter' && highlighted >= 0) {
      e.preventDefault();
      handleSelect(results[highlighted]);
    }
  }, [results, highlighted]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlighted >= 0 && listRef.current) {
      const el = listRef.current.querySelector(`[data-idx="${highlighted}"]`) as HTMLElement;
      el?.scrollIntoView({ block: 'nearest' });
    }
  }, [highlighted]);

  const handleSelect = useCallback((product: Product) => {
    onSelectProduct(product);
    onClose();
  }, [onSelectProduct, onClose]);

  const handlePopular = useCallback((q: string) => {
    setQuery(q);
    inputRef.current?.focus();
  }, []);

  if (!isOpen) return null;

  const showPopular = query.trim() === '';

  return (
    <div className="fixed inset-0 z-[200]" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {/* Backdrop — click outside to close */}
      <div className="absolute inset-0 bg-[#2A1A0E]/60" onClick={onClose} />

      {/* Panel: drops from the top edge like Eat Better's search */}
      <div className="relative w-full max-w-3xl mx-auto bg-[#FFF1E3] rounded-b-3xl shadow-2xl overflow-hidden animate-search-in">

        {/* ── Search Input Row ── */}
        <div className="bg-[#FDE3D0] px-4 sm:px-6 py-5">
          <div className="flex items-center gap-3 bg-white rounded-2xl px-5 py-3.5 shadow-sm">
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search for..."
              className="flex-1 min-w-0 bg-transparent text-[#2F1C1A] text-xl font-medium placeholder-[#2F1C1A]/45 outline-none"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-sm font-semibold text-[#2F1C1A]/50 hover:text-[#F14E4E]">Clear</button>
            )}
            <button onClick={onClose} aria-label="Close search" className="p-1 text-[#2F1C1A] hover:text-[#F14E4E] transition-colors">
              <X size={26} />
            </button>
          </div>
        </div>

        {/* ── Results / Popular ── */}
        <div ref={listRef} className="max-h-[calc(100vh-110px)] overflow-y-auto overscroll-contain">

          {/* Popular searches + recommended tiles (empty state) */}
          {showPopular && (
            <div className="px-4 sm:px-6 pt-6 pb-8">
              <h3 className="keep-case brand-rounded text-2xl font-medium text-[#2F1C1A] mb-4">Popular Searches</h3>
              <div className="flex flex-wrap gap-3">
                {POPULAR_QUERIES.map(q => (
                  <button
                    key={q}
                    onClick={() => handlePopular(q)}
                    className="px-4 py-3 bg-white rounded-2xl text-sm sm:text-base font-medium uppercase text-[#2F1C1A] hover:text-[#F14E4E] shadow-sm transition-colors"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <hr className="my-6 border-[#2F1C1A]/10" />

              <h3 className="keep-case brand-rounded text-2xl font-medium text-[#2F1C1A] mb-4">Recommended for you</h3>
              <div className="flex gap-4 overflow-x-auto scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
                {([
                  { key: 'All', label: 'Shop All', image: imgOf('m14') },
                  { key: Category.MUKHWAS, label: 'Mukhwas', image: imgOf('m1') },
                  { key: Category.WELLNESS, label: 'Health & Wellness', image: imgOf('hw1') },
                  { key: Category.GIFTING, label: 'Gift Hampers', image: imgOf('g4') },
                ] as Array<{ key: Category | 'All'; label: string; image: string }>)
                  .filter(t => t.key === 'All' || isCategoryVisible(t.key as Category))
                  .map(t => (
                  <button
                    key={t.key}
                    onClick={() => { onBrowseCategory?.(t.key); onClose(); }}
                    className="shrink-0 w-[132px] sm:w-[150px] text-center"
                  >
                    <span className="block aspect-square rounded-3xl overflow-hidden bg-white">
                      <img src={ikImg(t.image, 400)} alt={t.label} className="w-full h-full object-cover" loading="lazy" />
                    </span>
                    <span className="block mt-3 text-base font-semibold uppercase text-[#2F1C1A] leading-tight">{t.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No results */}
          {!showPopular && results.length === 0 && (
            <div className="py-14 text-center">
              <p className="text-3xl mb-2">🔍</p>
              <p className="text-[#4A3728] font-semibold">No products found for "<span className="text-[#F04E4E]">{query}</span>"</p>
              <p className="text-[#4A3728]/50 text-sm mt-1">Try searching by ingredient or category</p>
            </div>
          )}

          {/* Search results */}
          {!showPopular && results.length > 0 && (
            <div className="py-2">
              <p className="px-5 pt-3 pb-1 text-[11px] font-bold tracking-widest text-[#4A3728]/40 uppercase">
                {results.length} result{results.length !== 1 ? 's' : ''}
              </p>
              {results.map((product, idx) => {
                const isActive = idx === highlighted;
                return (
                  <button
                    key={product.id}
                    data-idx={idx}
                    onClick={() => handleSelect(product)}
                    onMouseEnter={() => setHighlighted(idx)}
                    className={`w-full flex items-center gap-4 px-5 py-3.5 transition-colors text-left group ${
                      isActive ? 'bg-[#F04E4E]/5' : 'hover:bg-[#4A3728]/[0.03]'
                    }`}
                  >
                    {/* Product image */}
                    <div className="w-14 h-14 rounded-xl overflow-hidden border border-[#4A3728]/10 shrink-0 bg-white">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={e => { (e.target as HTMLImageElement).src = 'https://via.placeholder.com/56x56?text=🍱'; }}
                      />
                    </div>

                    {/* Text */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className={`font-semibold text-[15px] truncate ${isActive ? 'text-[#F04E4E]' : 'text-[#4A3728]'} brand-rounded`}>
                          {product.name}
                        </p>
                        <p className="text-[#F04E4E] font-bold text-sm shrink-0">{getDisplayPrice(product)}</p>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${CATEGORY_COLORS[product.category] || 'bg-gray-100 text-gray-600'}`}>
                          {categoryLabel(product.category)}
                        </span>
                        <p className="text-[#4A3728]/50 text-xs truncate">{product.weight}</p>
                      </div>
                    </div>

                    {/* Arrow */}
                    <ArrowRight
                      size={16}
                      className={`shrink-0 transition-all ${isActive ? 'text-[#F04E4E] translate-x-0 opacity-100' : 'text-[#4A3728]/20 -translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-100'}`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default SearchOverlay;
