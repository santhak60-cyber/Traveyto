import { useEffect, useState } from 'react';
import { Menu, MessageCircle, X } from 'lucide-react';
import { PageRoute } from '../types';
import { STITCH_IMAGES } from '../data/images';
import { BRAND_CONTACT, buildWhatsAppUrl } from '../utils/format';
import { SafeImage } from './SafeImage';

interface HeaderProps {
  currentRoute: PageRoute;
  onNavigate: (route: PageRoute, sectionId?: string) => void;
}

const NAV_ITEMS: { label: string; route: PageRoute; sectionId?: string }[] = [
  { label: 'Home', route: 'home' },
  { label: 'Tour Packages', route: 'catalog' },
  { label: 'Holidays & Reels', route: 'holidays' },
  { label: 'Booking', route: 'booking' },
  { label: 'Contact', route: 'home', sectionId: 'enquiry-section' },
];

export function Header({ currentRoute, onNavigate }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  const waHref = buildWhatsAppUrl(
    'Namaste Traveyto! I would like to book a domestic tour package.'
  );

  const handleLinkClick = (route: PageRoute, sectionId?: string) => {
    setMobileOpen(false);
    onNavigate(route, sectionId);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-light-surface/95 backdrop-blur-md border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => handleLinkClick('home')}
            className="flex items-center gap-3 shrink-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary rounded-md cursor-pointer"
          >
            <SafeImage
              src={STITCH_IMAGES.logo}
              alt="Traveyto logo"
              loading="eager"
              fallbackLabel="T"
              className="w-11 h-11 rounded-full object-cover shrink-0 bg-light-surface-container-lowest border border-light-outline-variant/60"
            />
            <span className="font-headline text-[22px] font-bold tracking-tight text-light-primary whitespace-nowrap shrink-0 leading-none">
              {BRAND_CONTACT.name}
            </span>
          </button>

          {/* Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-7"
          >
            {NAV_ITEMS.map((item) => {
              const isActive =
                !item.sectionId && item.route === currentRoute;
              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => handleLinkClick(item.route, item.sectionId)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`font-label text-[14px] font-semibold whitespace-nowrap shrink-0 pb-0.5 transition-colors duration-150 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-light-primary border-accent'
                      : 'text-light-on-surface border-transparent hover:text-light-primary hover:border-accent/50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Primary CTA + Mobile Menu Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-accent text-on-accent font-label text-[14px] font-semibold whitespace-nowrap shrink-0 hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] transition-all duration-150"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Book on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-light-scrim/50 backdrop-blur-xs animate-fade-in"
          />
          <nav className="fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-light-surface-container-lowest border-l border-light-outline-variant p-6 flex flex-col justify-between shadow-2xl animate-drawer-in">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between pb-4 border-b border-light-outline-variant">
                <span className="font-headline text-[22px] font-bold text-light-primary">
                  {BRAND_CONTACT.name}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    !item.sectionId && item.route === currentRoute;
                  return (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => handleLinkClick(item.route, item.sectionId)}
                      className={`py-3 text-left font-label text-[15px] font-semibold border-b border-light-outline-variant/60 cursor-pointer transition-colors ${
                        isActive
                          ? 'text-light-primary'
                          : 'text-light-on-surface hover:text-light-primary'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-accent text-on-accent font-label text-[14px] font-semibold"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Book on WhatsApp</span>
            </a>
          </nav>
        </div>
      )}
    </>
  );
}
