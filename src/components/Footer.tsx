import React, { useState } from 'react';
import { ChevronDown, Instagram, Facebook, Phone, MapPin, Mail, X, ShieldCheck, Truck, CheckCircle, Clock, Scale } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../constants.ts';
import Logo from './Logo.tsx';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  icon: React.ReactNode;
}

interface FooterProps {
  onNavigate?: (page: string) => void;
  onGiftHampersClick?: () => void;
}

const PolicyModal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, icon }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-[#2A1E14]/60 backdrop-blur-sm transition-opacity" onClick={onClose} />
      <div className="relative bg-[#FFF8EE] w-full max-w-2xl rounded-[3rem] shadow-2xl overflow-hidden animate-in zoom-in fade-in duration-300 flex flex-col max-h-[90vh]">
        <div className="p-8 sm:p-10 border-b border-[#F04E4E]/10 flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-coral/5 rounded-2xl flex items-center justify-center text-coral shadow-sm">
              {icon}
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold serif text-[#4A3728]">{title}</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-[#F04E4E]/5 rounded-full text-coral transition-colors">
            <X size={28} />
          </button>
        </div>
        <div className="p-8 sm:p-12 overflow-y-auto no-scrollbar">
          <div className="prose prose-sm text-[#4A3728]/80 leading-relaxed font-medium">
            {children}
          </div>
        </div>
        <div className="p-8 bg-white border-t border-[#F04E4E]/10 text-center shrink-0">
          <button 
            onClick={onClose}
            className="px-12 py-4 bg-coral text-white rounded-full font-bold tracking-widest uppercase text-[10px] hover:scale-105 transition-all shadow-xl shadow-coral/20"
          >
            I Understand
          </button>
        </div>
      </div>
    </div>
  );
};

// One footer link group: tap-to-expand accordion on phones, always-open column from md up.
const FooterGroup: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/20 md:border-0">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-expanded={open}
        className="w-full flex items-center justify-between py-4 md:py-0 md:mb-4 md:cursor-default text-left"
      >
        <span className="text-xl md:text-lg font-semibold md:uppercase md:tracking-wide">{title}</span>
        <ChevronDown size={22} className={`md:hidden transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      <ul className={`${open ? 'block' : 'hidden'} md:block space-y-3 pb-4 md:pb-0 text-white/95 text-base`}>
        {children}
      </ul>
    </div>
  );
};

const Footer: React.FC<FooterProps> = ({ onNavigate, onGiftHampersClick }) => {
  const [activeModal, setActiveModal] = useState<'privacy' | 'shipping' | null>(() => {
    const hash = window.location.hash;
    if (hash === '#shipping') return 'shipping';
    if (hash === '#privacy') return 'privacy';
    return null;
  });

  const openModal = (modal: 'privacy' | 'shipping') => {
    setActiveModal(modal);
    window.history.pushState(null, '', `#${modal}`);
  };

  const closeModal = () => {
    setActiveModal(null);
    window.history.pushState(null, '', window.location.pathname);
  };

  const handleNav = (page: string) => {
    if (onNavigate) {
      onNavigate(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <>
    <footer className="relative z-40 bg-[#F14E4E] text-white pt-10 pb-8 px-5 sm:px-8 lg:px-10 mt-6">
      {/* Wavy top edge, like Eat Better's footer */}
      <svg aria-hidden="true" viewBox="0 0 1440 48" preserveAspectRatio="none" className="absolute left-0 right-0 bottom-full w-full h-6 sm:h-10 block fill-[#F14E4E]">
        <path d="M0 48V24C120 4 240 4 360 20s240 24 360 12 240-28 360-24 240 20 360 24v12z" />
      </svg>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_2.6fr] gap-8 lg:gap-14 mb-8">
          {/* Brand block */}
          <div>
            <a href="/" onClick={(e) => { e.preventDefault(); handleNav('home'); }} className="mb-5 inline-block">
              <Logo manualHeight="h-16" />
            </a>
            <p className="text-white text-lg leading-snug max-w-sm mb-5">
              Authentic Indian heritage, handcrafted in small batches, the old way.
            </p>
            <div className="flex gap-3 mb-5">
              <a href="https://www.instagram.com/amies_homemadefoods/?hl=en" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-12 h-12 bg-[#FFF5EE] text-[#2F1C1A] flex items-center justify-center rounded-full hover:scale-105 transition-transform">
                <Instagram size={22} />
              </a>
              <a href="https://www.facebook.com/profile.php?id=61577122515091" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-12 h-12 bg-[#FFF5EE] text-[#2F1C1A] flex items-center justify-center rounded-full hover:scale-105 transition-transform">
                <Facebook size={22} />
              </a>
              <a href={`https://wa.me/${WHATSAPP_NUMBER.replace(/\D/g, '')}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="w-12 h-12 bg-[#FFF5EE] text-[#2F1C1A] flex items-center justify-center rounded-full hover:scale-105 transition-transform">
                <Phone size={22} />
              </a>
            </div>
            <span className="brand-script text-white text-3xl block select-none">Homemade with Love</span>
          </div>

          {/* Link groups: accordions on phones, columns on desktop */}
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_1.1fr_1.7fr] md:gap-8">
            <FooterGroup title="Shop">
              <li><a href="/shop" onClick={(e) => { e.preventDefault(); handleNav('shop'); }} className="hover:underline">Shop All</a></li>
              <li><a href="/shop/hampers" onClick={(e) => { e.preventDefault(); if (onGiftHampersClick) { onGiftHampersClick(); window.scrollTo({ top: 0, behavior: 'smooth' }); } else { handleNav('shop'); } }} className="hover:underline">Gift Hampers</a></li>
              <li><a href="/delivery" onClick={(e) => { e.preventDefault(); handleNav('delivery'); }} className="hover:underline">Delivery in Ahmedabad</a></li>
              <li><a href="/cities" onClick={(e) => { e.preventDefault(); handleNav('cities'); }} className="hover:underline">Cities We Deliver To</a></li>
            </FooterGroup>
            <FooterGroup title="More">
              <li><a href="/about" onClick={(e) => { e.preventDefault(); handleNav('about'); }} className="hover:underline">Our Story</a></li>
              <li><a href="/blog" onClick={(e) => { e.preventDefault(); handleNav('blog'); }} className="hover:underline">The Journal</a></li>
              <li><a href="/faq" onClick={(e) => { e.preventDefault(); handleNav('faq'); }} className="hover:underline">FAQs</a></li>
              <li><a href="/contact" onClick={(e) => { e.preventDefault(); handleNav('contact'); }} className="hover:underline">Wholesale Inquiry</a></li>
            </FooterGroup>
            <FooterGroup title="Policies">
              <li><a href="/terms" onClick={(e) => { e.preventDefault(); handleNav('terms'); }} className="hover:underline">Terms &amp; Conditions</a></li>
              <li><a href="/privacy-policy" onClick={(e) => { e.preventDefault(); handleNav('privacyPolicy'); }} className="hover:underline">Privacy Policy</a></li>
              <li><a href="/refund-policy" onClick={(e) => { e.preventDefault(); handleNav('refundPolicy'); }} className="hover:underline">Refund Policy</a></li>
              <li><a href="/cancellation-policy" onClick={(e) => { e.preventDefault(); handleNav('cancellationPolicy'); }} className="hover:underline">Cancellation Policy</a></li>
              <li><button onClick={() => openModal('shipping')} className="hover:underline text-left">Shipping Terms</button></li>
            </FooterGroup>
            <FooterGroup title="Contact">
              <li className="flex gap-3"><Phone size={16} className="mt-1 shrink-0" /><a href={`tel:${WHATSAPP_NUMBER}`} className="hover:underline">{WHATSAPP_NUMBER}</a></li>
              <li className="flex gap-3"><Mail size={16} className="mt-1 shrink-0" /><a href="mailto:hello@amieshomemade.com" className="hover:underline break-all">hello@amieshomemade.com</a></li>
              <li className="flex gap-3"><MapPin size={16} className="mt-1 shrink-0" /><a href="https://www.google.com/maps/place/Samasta+Apts./@23.0280391,72.537581,1159m/data=!3m2!1e3!4b1!4m6!3m5!1s0x395e84c3a4a7d991:0x62245b39fac9ed5d!8m2!3d23.0280391!4d72.5401559!16s%2Fg%2F11b90jlbzz?entry=ttu&g_ep=EgoyMDI2MTAyNy4wIKXMDSoASAFQAw%3D%3D" target="_blank" rel="noopener noreferrer" className="hover:underline">1st Floor, A-102 Samasta Apartments, Opp. AMA, Near IIM Road, Ambawadi, Ahmedabad, Gujarat - 380015</a></li>
            </FooterGroup>
          </div>
        </div>

        {/* Payment + trust strip */}
        <div className="py-6 border-t border-white/25">
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-8">
            <img src="https://ik.imagekit.io/amieshomemade/mastecard.png" alt="Mastercard" className="h-8 w-auto object-contain" />
            <img src="https://ik.imagekit.io/amieshomemade/VISA.png" alt="Visa" className="h-7 w-auto object-contain" />
            <img src="https://ik.imagekit.io/amieshomemade/how-does-upi-work.avif" alt="UPI" className="h-8 w-auto object-contain" />
            <a href="https://razorpay.com/" target="_blank" rel="noopener noreferrer">
              <img referrerPolicy="origin" src="https://badges.razorpay.com/badge-light.png" style={{ height: '45px', width: '113px' }} alt="Razorpay | Payment Gateway | Neobank" />
            </a>
            <a href="https://surl.lt/gggvon" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 bg-white px-4 py-2 rounded-full hover:scale-105 transition-transform">
              <span className="text-[#2A1E14] text-xs font-semibold">Also on</span>
              <img src="https://ik.imagekit.io/amieshomemade/Amazon-logo-meaning.jpg" alt="Amazon" className="h-5 w-auto object-contain" />
            </a>
            <div className="flex items-center gap-3">
              <img src="https://ik.imagekit.io/amieshomemade/fssai8862.jpg" alt="FSSAI Registered" className="h-10 w-auto object-contain bg-white rounded-md p-1" />
              <span className="text-white/90 text-xs">FSSAI Reg. No. <strong>20726034001023</strong></span>
            </div>
          </div>
        </div>

        <p className="pt-5 border-t border-white/25 text-sm text-white/90">© 2026 Amie's Homemade. All rights reserved.</p>
      </div>
    </footer>

      {/* Shipping Terms Modal — rendered outside <footer> to escape z-40 stacking context */}
      <PolicyModal
        isOpen={activeModal === 'shipping'}
        onClose={closeModal}
        title="Shipping & Delivery"
        icon={<Truck size={24} />}
      >
        <div className="space-y-8">
          <div className="flex items-start gap-4 p-6 bg-green-50 rounded-3xl border border-green-100">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-green-600 shadow-sm flex-shrink-0">
               <MapPin size={20} />
            </div>
            <div>
              <h4 className="font-bold text-green-800 text-sm brand-rounded uppercase tracking-widest mb-1">Ahmedabad Delivery</h4>
              <p className="text-green-700/80 text-xs">Enjoy <span className="font-bold">FREE Home Delivery</span> within Ahmedabad city limits. Typical arrival: 1 working day.</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <Scale size={18} className="text-coral" />
              <h4 className="text-[10px] brand-rounded font-black uppercase tracking-widest text-[#4A3728]/40">Shipping Rate (Outside Ahmedabad)</h4>
            </div>

            <div className="bg-white rounded-3xl border border-coral/5 overflow-hidden shadow-sm p-5 flex items-center justify-between">
              <span className="text-xs font-bold text-[#4A3728]">Flat Courier Fee</span>
              <span className="text-xs font-black text-coral">₹100</span>
            </div>
            <p className="text-[11px] text-[#4A3728]/60 px-2">Orders of <span className="font-bold">₹999 or more</span> (outside Ahmedabad too) get <span className="font-bold">FREE shipping</span>.</p>
          </div>

          <ul className="space-y-4 list-none p-0 text-xs text-[#4A3728]/70">
            <li className="flex gap-3">
              <Clock className="text-coral shrink-0 mt-0.5" size={16} />
              <span>Orders outside Ahmedabad typically take <span className="font-bold">3-5 working days</span> to arrive.</span>
            </li>
            <li className="flex gap-3">
              <CheckCircle className="text-coral shrink-0 mt-0.5" size={16} />
              <span>Orders are freshly prepared and dispatched within <span className="font-bold">1-2 business days</span> of confirmation.</span>
            </li>
            <li className="flex gap-3">
              <CheckCircle className="text-coral shrink-0 mt-0.5" size={16} />
              <span>We accept <span className="font-bold">UPI, cards, net banking, PhonePe & Google Pay</span> via Razorpay, plus <span className="font-bold">Cash on Delivery</span> for orders within Ahmedabad.</span>
            </li>
            <li className="flex gap-3">
              <CheckCircle className="text-coral shrink-0 mt-0.5" size={16} />
              <span>If you receive a damaged order, contact us within <span className="font-bold">24 hours</span> on WhatsApp with a photo for resolution.</span>
            </li>
          </ul>

          {/* Returns & Exchanges Policy */}
          <div className="space-y-4">
            <div className="flex items-center gap-3 px-2">
              <ShieldCheck size={18} className="text-coral" />
              <h4 className="text-[10px] brand-rounded font-black uppercase tracking-widest text-[#4A3728]/40">Returns & Exchanges Policy</h4>
            </div>
            <div className="bg-white rounded-3xl border border-coral/5 overflow-hidden shadow-sm divide-y divide-coral/5">
              <div className="p-5">
                <p className="text-xs font-black brand-rounded uppercase tracking-widest text-[#4A3728] mb-2">Returns</p>
                <p className="text-xs text-[#4A3728]/70 leading-relaxed">We accept returns <span className="font-bold">only for defective or damaged products</span>. If your order arrives in an unsatisfactory condition, please contact us within <span className="font-bold">24 hours of delivery</span> on WhatsApp with clear photos of the issue. Once verified, we will arrange a replacement or refund at our discretion. Returns for change of mind, incorrect orders placed by the customer, or personal taste preferences are not accepted.</p>
              </div>
              <div className="p-5">
                <p className="text-xs font-black brand-rounded uppercase tracking-widest text-[#4A3728] mb-2">Exchanges</p>
                <p className="text-xs text-[#4A3728]/70 leading-relaxed">We do <span className="font-bold">not accept exchanges</span> on any orders. Since all our products are freshly prepared in small batches and are perishable in nature, we are unable to facilitate product swaps once an order has been dispatched. Please review your order carefully before confirming payment.</p>
              </div>
              <div className="p-5 bg-[#FFF8EE]">
                <p className="text-xs font-black brand-rounded uppercase tracking-widest text-[#4A3728] mb-2">How to raise a concern</p>
                <p className="text-xs text-[#4A3728]/70 leading-relaxed">Message us on <span className="font-bold">WhatsApp at +91 90540 38876</span> within 24 hours of receiving your order. Include your Order ID, a description of the issue, and at least one clear photo. We will respond within 1 business day.</p>
              </div>
            </div>
          </div>
        </div>
      </PolicyModal>

      {/* Privacy Policy Modal — also outside <footer> */}
      <PolicyModal
        isOpen={activeModal === 'privacy'}
        onClose={closeModal}
        title="Privacy Policy"
        icon={<ShieldCheck size={24} />}
      >
        <div className="space-y-8">
          <div className="p-8 bg-coral/5 rounded-[2.5rem] border border-coral/10">
            <h4 className="text-[10px] brand-rounded font-black uppercase tracking-widest text-coral mb-4">Information We Collect</h4>
            <p className="text-base text-[#4A3728] font-bold leading-relaxed">
              We collect only your name, phone, address and email for the sole purpose of order fulfillment.
            </p>
          </div>
          
          <div className="space-y-4">
            <h4 className="text-[10px] brand-rounded font-black uppercase tracking-widest text-[#4A3728]/40 px-4">Our Commitment</h4>
            <ul className="space-y-4">
              <li className="flex gap-4 items-center p-4 bg-white rounded-2xl border border-coral/5">
                <ShieldCheck className="text-green-600" size={20} />
                <span>We do not share your data with any third parties.</span>
              </li>
              <li className="flex gap-4 items-center p-4 bg-white rounded-2xl border border-coral/5">
                <CheckCircle className="text-coral" size={20} />
                <span>Your WhatsApp number may be used to confirm your order and send delivery updates only.</span>
              </li>
              <li className="flex gap-4 items-center p-4 bg-white rounded-2xl border border-coral/5">
                <Mail className="text-[#C9A84C]" size={20} />
                <span>For any data concerns, contact <span className="font-bold">hello@amieshomemade.com</span></span>
              </li>
            </ul>
          </div>
        </div>
      </PolicyModal>
    </>
  );
};

export default Footer;