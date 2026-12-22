import { FormEvent, useState } from 'react';
import { Camera, Mail, Phone } from 'lucide-react';
import { CatalogCategory, PageRoute } from '../types';
import { STITCH_IMAGES } from '../data/images';
import { BRAND_CONTACT } from '../utils/format';
import { SafeImage } from './SafeImage';
import { saveNewsletterToFirestore } from '../lib/firestoreRepo';
import { isQuotaError } from '../lib/firebase';

interface FooterProps {
  onNavigate: (
    route: PageRoute,
    sectionId?: string,
    filterCategory?: CatalogCategory
  ) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [subError, setSubError] = useState<string | null>(null);

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || submitting) return;
    setSubError(null);
    setSubscribed(false);
    setSubmitting(true);
    try {
      await saveNewsletterToFirestore(email);
      setSubscribed(true);
      setEmail('');
    } catch (err) {
      setSubError(
        isQuotaError(err)
          ? 'Daily save quota reached. Please try again tomorrow.'
          : 'Please enter a valid email address and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="bg-light-primary text-light-on-primary">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-light-on-primary/15">
          {/* Brand & Head Office */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="flex items-center gap-3 self-start cursor-pointer"
            >
              <SafeImage
                src={STITCH_IMAGES.logo}
                alt="Traveyto logo"
                fallbackLabel="T"
                className="w-11 h-11 rounded-full object-cover shrink-0 bg-light-surface-container-lowest"
              />
              <div className="text-left">
                <span className="block font-headline text-[22px] font-bold text-light-on-primary leading-tight">
                  {BRAND_CONTACT.name}
                </span>
                <span className="block font-label text-[12px] text-light-on-primary/70">
                  {BRAND_CONTACT.tagline}
                </span>
              </div>
            </button>
            <p className="font-body text-[13px] leading-relaxed text-light-on-primary/80 max-w-xs">
              {BRAND_CONTACT.addressFull}
            </p>
            <ul className="flex flex-col gap-2 font-body text-[13px] text-light-on-primary/85 pt-1">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <a
                  href={`tel:${BRAND_CONTACT.phoneDisplay.replace(/\s+/g, '')}`}
                  className="tabular-nums hover:underline"
                >
                  {BRAND_CONTACT.phoneDisplay}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${BRAND_CONTACT.email}`}
                  className="hover:underline"
                >
                  {BRAND_CONTACT.email}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                <a
                  href={BRAND_CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:underline"
                >
                  Instagram: {BRAND_CONTACT.instagramHandle}
                </a>
              </li>
            </ul>
          </div>

          {/* Destinations */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h3 className="font-label text-[14px] font-semibold text-light-on-primary">
              Destinations
            </h3>
            <ul className="flex flex-col gap-2 font-body text-[13px] text-light-on-primary/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'hills')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Kullu–Manali &amp; Shimla
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'hills')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Kashmir &amp; Gulmarg
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'hills')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Kerala Backwaters
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'heritage')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Jaipur &amp; Hampi
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'international')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Bali &amp; Dubai Escapes
                </button>
              </li>
            </ul>
          </div>

          {/* Yatras & Groups */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <h3 className="font-label text-[14px] font-semibold text-light-on-primary">
              Yatras &amp; Groups
            </h3>
            <ul className="flex flex-col gap-2 font-body text-[13px] text-light-on-primary/80">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'spiritual')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Kashi &amp; Ayodhya Yatra
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', undefined, 'spiritual')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  South India Temples
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('holidays', 'custom-builder')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Custom Trip Builder
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('holidays', 'reels')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Travel Reels
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="hover:text-light-on-primary transition-colors cursor-pointer"
                >
                  Request Custom Quote
                </button>
              </li>
            </ul>
          </div>

          {/* Weekend Deals Newsletter */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <h3 className="font-label text-[14px] font-semibold text-light-on-primary">
              Get Secret Weekend Deals
            </h3>
            <p className="font-body text-[13px] text-light-on-primary/80 leading-relaxed">
              Weekly curated fixed-departure drops &amp; seasonal flash fares delivered every Friday.
            </p>
            <form
              onSubmit={handleSubscribe}
              className="flex flex-col sm:flex-row gap-2 pt-1"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for weekend deals"
                className="flex-1 rounded-md border border-light-on-primary/25 bg-light-on-primary/10 px-3.5 py-2.5 font-body text-[13px] text-light-on-primary placeholder:text-light-on-primary/60 focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-md bg-accent text-on-accent font-label text-[13px] font-semibold whitespace-nowrap shrink-0 hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Subscribe'}
              </button>
            </form>
            {subscribed && (
              <p
                role="status"
                className="font-body text-[13px] text-gold"
              >
                Subscribed! Watch your inbox for Friday weekend drops.
              </p>
            )}
            {subError && (
              <p
                role="alert"
                className="font-body text-[13px] text-light-secondary-container"
              >
                {subError}
              </p>
            )}
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 font-body text-[13px] text-light-on-primary/75">
          <p>© 2026 Traveyto — Divine Moments. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Curated Domestic &amp; Spiritual Journeys Across India</span>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className="text-light-on-primary/80 hover:text-light-on-primary underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
