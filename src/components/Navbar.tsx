import React from 'react';
import { createPortal } from 'react-dom';
import { ShoppingCart, Menu, X, Gift, Search, ChevronRight } from 'lucide-react';
import { CartItem } from '../types.ts';
import Logo from './Logo.tsx';

interface NavbarProps {
  cartCount: number;
  onCartClick: () => void;
  onNavigate: (page: string) => void;
  /** Gift Hampers now lives on the Shop All page (filtered), not the standalone /gifting page. */
  onGiftHampersClick: () => void;
  /** Opens Shop with the Mukhwas category selected. */
  onMukhwasClick: () => void;
  onSearchOpen: () => void;
  currentPage: string;
  /** Shop All page with the Diwali Gift Hampers filter active — /gifting was retired, so this replaces the old currentPage === 'gifting' check. */
  isGiftingActive: boolean;
}

const Navbar: React.FC<NavbarProps> = ({ cartCount, onCartClick, onNavigate, onGiftHampersClick, onMukhwasClick, onSearchOpen, currentPage, isGiftingActive }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  // Lock body scroll while the mobile menu is open — without this, the menu
  // (rendered fixed to the top of the screen) stays put while the page
  // scrolls underneath it, and the lack of a backdrop makes the page content
  // look like it's bleeding through a broken overlay.
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <nav
      className="fixed w-full bg-[#FFF8EE]/90 backdrop-blur-md z-50 border-b border-[#F04E4E]/10 top-[40px]"
      style={{ transform: 'translateZ(0)', WebkitTransform: 'translateZ(0)', willChange: 'transform' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 md:h-20 items-center">
          <div className="flex items-center gap-3 md:gap-6">
            <button className="md:hidden p-2 text-[#4A3728]" onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <button onClick={() => onNavigate('home')} className="flex items-center transition-transform hover:scale-105 active:scale-95">
              <Logo manualHeight="h-12 md:h-16" />
            </button>
          </div>

          <div className="hidden md:flex items-center space-x-8 uppercase text-[15px] tracking-widest font-bold brand-rounded">
            <a href="/" onClick={(e) => { e.preventDefault(); onNavigate('home'); }} className={`transition-colors ${currentPage === 'home' ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>Home</a>
            <a href="/shop" onClick={(e) => { e.preventDefault(); onNavigate('shop'); }} className={`transition-colors ${currentPage === 'shop' ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>Shop All</a>
            <a href="/shop/hampers" onClick={(e) => { e.preventDefault(); onGiftHampersClick(); }} className={`transition-colors flex items-center gap-2 ${isGiftingActive ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>
              <Gift size={14} className={isGiftingActive ? 'text-[#F04E4E]' : ''} /> Gifting
            </a>
            <a href="/about" onClick={(e) => { e.preventDefault(); onNavigate('about'); }} className={`transition-colors ${currentPage === 'about' ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>Our Story</a>
            <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); }} className={`transition-colors ${currentPage === 'contact' ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>Contact</a>
            <a href="/blog" onClick={(e) => { e.preventDefault(); onNavigate('blog'); }} className={`transition-colors ${currentPage === 'blog' ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>Blog</a>
            <a href="/faq" onClick={(e) => { e.preventDefault(); onNavigate('faq'); }} className={`transition-colors ${currentPage === 'faq' ? 'text-[#F04E4E]' : 'text-[#4A3728]/80 hover:text-[#F04E4E]'}`}>FAQ</a>
          </div>

          <div className="flex items-center space-x-1">
            <button onClick={onSearchOpen} className="p-2 text-[#4A3728] hover:text-[#F04E4E] transition-colors" title="Search (⌘K)">
              <Search size={22} />
            </button>
            <button onClick={onCartClick} className="relative p-2 text-[#4A3728] hover:text-[#F04E4E] transition-colors flex items-center gap-2">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#F04E4E] text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full font-bold border-2 border-[#FFF8EE]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu: full-screen drawer with a banner, big links and a WhatsApp button */}
      {/* Rendered into <body>: the nav has a CSS transform, which would otherwise trap this fixed full-screen drawer inside the 64px bar. */}
      {isOpen && createPortal(
        <div className="md:hidden fixed inset-0 z-[70] bg-[#FFF1E3] flex flex-col overflow-y-auto" role="dialog" aria-modal="true" aria-label="Menu">
          <div className="flex items-center justify-between px-4 h-20 shrink-0">
            <button onClick={() => { onNavigate('home'); setIsOpen(false); }} aria-label="Amie's Homemade home">
              <Logo manualHeight="h-14" />
            </button>
            <button
              onClick={() => setIsOpen(false)}
              aria-label="Close menu"
              className="w-10 h-10 flex items-center justify-center rounded-lg border-2 border-[#4A3728] text-[#4A3728] bg-white/60 active:scale-95 transition"
            >
              <X size={20} />
            </button>
          </div>

          {/* Banner */}
          <div className="relative h-44 shrink-0 overflow-hidden">
            <img
              src="https://ik.imagekit.io/amieshomemade/067A4324-1.jpg?tr=w-900,q-80,f-auto"
              alt="Amie's Homemade mukhwas range"
              className="absolute inset-0 w-full h-full object-cover"
              width={900}
              height={450}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#2A1810]/90 via-[#2A1810]/55 to-transparent" />
            <div className="relative h-full px-5 flex flex-col justify-center items-start gap-3 max-w-[62%]">
              <p className="text-white leading-tight">
                <span className="block text-lg font-extrabold uppercase tracking-wide text-[#FBD15B]">Handcrafted mukhwas</span>
                <span className="block text-sm opacity-90">made in small batches</span>
              </p>
              <button
                onClick={() => { onMukhwasClick(); setIsOpen(false); }}
                className="bg-[#F14E4E] text-white text-xs font-extrabold uppercase tracking-wide px-6 py-2.5 rounded-lg active:scale-95 transition"
              >
                Shop now
              </button>
            </div>
          </div>

          {/* Links */}
          <ul className="px-6 pt-2 brand-rounded">
            {[
              { label: 'Shop All', href: '/shop', go: () => onNavigate('shop'), arrow: true },
              { label: 'Premium Mukhwas', href: '/shop/mukhwas', go: onMukhwasClick },
              { label: 'Festive Gifting', href: '/shop/hampers', go: onGiftHampersClick },
              { label: 'Our Stories', href: '/about', go: () => onNavigate('about') },
            ].map(item => (
              <li key={item.label} className="border-b border-[#4A3728]/10">
                <a
                  href={item.href}
                  onClick={(e) => { e.preventDefault(); item.go(); setIsOpen(false); }}
                  className="flex items-center justify-between py-5 text-xl font-extrabold uppercase tracking-wide text-[#4A3728]"
                >
                  {item.label}
                  {item.arrow && <ChevronRight size={18} className="text-[#4A3728]/60" />}
                </a>
              </li>
            ))}
          </ul>

          {/* Secondary links + WhatsApp */}
          <div className="mt-auto px-6 pb-8 pt-6">
            <div className="flex justify-center gap-6 text-xs font-bold uppercase tracking-widest text-[#4A3728]/60 mb-5 brand-rounded">
              <a href="/contact" onClick={(e) => { e.preventDefault(); onNavigate('contact'); setIsOpen(false); }}>Contact</a>
              <a href="/blog" onClick={(e) => { e.preventDefault(); onNavigate('blog'); setIsOpen(false); }}>Blog</a>
              <a href="/faq" onClick={(e) => { e.preventDefault(); onNavigate('faq'); setIsOpen(false); }}>FAQ</a>
            </div>
            <a
              href="https://wa.me/919054038876"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-center bg-[#F14E4E] text-white font-extrabold uppercase tracking-wide py-4 rounded-lg shadow-md active:scale-[0.98] transition brand-rounded"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>,
        document.body
      )}
    </nav>
  );
};

export default Navbar;
