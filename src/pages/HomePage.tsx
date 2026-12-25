import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  Headphones,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Search,
  Users,
} from 'lucide-react';
import {
  BookingPrefill,
  CatalogCategory,
  HomeCategory,
  PageRoute,
  TourPackage,
  TripWizardPrefill,
} from '../types';
import { STITCH_IMAGES } from '../data/images';
import {
  HOME_TESTIMONIALS,
  POPULAR_CATEGORY_CARDS,
  TOUR_PACKAGES,
} from '../data/packages';
import {
  BRAND_CONTACT,
  buildWhatsAppUrl,
  capitalizeDestination,
  formatINR,
  formatReadableDate,
  getTodayIso,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { TripPlannerWizard } from '../components/TripPlannerWizard';
import { saveEnquiryToFirestore } from '../lib/firestoreRepo';
import { isQuotaError } from '../lib/firebase';

interface HomePageProps {
  onNavigate: (
    route: PageRoute,
    sectionId?: string,
    catalogFilter?: CatalogCategory
  ) => void;
  onOpenItinerary: (pkg: TourPackage, ctx?: { departureCity: string; travelMonth: string }) => void;
  onBookPackage: (prefill: BookingPrefill) => void;
  wizardPrefill?: TripWizardPrefill | null;
}

const HOME_TABS: { id: HomeCategory; label: string }[] = [
  { id: 'all', label: 'All Packages' },
  { id: 'himalayas', label: 'Himalayas & Snow' },
  { id: 'spiritual', label: 'Divine & Spiritual' },
  { id: 'coast', label: 'Honeymoon & Coast' },
  { id: 'group', label: 'College & Group' },
];

const FEATURED_PACKAGES = TOUR_PACKAGES.filter((p) => p.isFeaturedHome);

export function HomePage({
  onNavigate,
  onOpenItinerary,
  onBookPackage,
  wizardPrefill,
}: HomePageProps) {
  const trendingRef = useRef<HTMLElement | null>(null);

  const [activeCategory, setActiveCategory] = useState<HomeCategory>('all');
  const [destination, setDestination] = useState<string>('all');
  const [departureCity, setDepartureCity] = useState<string>('Nagpur');
  const [travelMonth, setTravelMonth] = useState<string>('Jan 2027');
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'duration'>('popular');

  // Split enquiry form state
  const [eqName, setEqName] = useState('');
  const [eqCity, setEqCity] = useState('');
  const [eqEmail, setEqEmail] = useState('');
  const [eqPhone, setEqPhone] = useState('');
  const [eqDest, setEqDest] = useState('');
  const todayIso = useMemo(() => getTodayIso(), []);
  const [eqDate, setEqDate] = useState('2027-01-15');
  const [eqPeople, setEqPeople] = useState('2');
  const [eqType, setEqType] = useState('Family Trip');
  const [eqSubmitted, setEqSubmitted] = useState(false);
  const [eqSaving, setEqSaving] = useState(false);
  const [eqError, setEqError] = useState<string | null>(null);
  const [eqSnapshot, setEqSnapshot] = useState<{
    name: string;
    city: string;
    email: string;
    phone: string;
    destination: string;
    vacationType: string;
    travelDate: string;
    travelers: string;
    waUrl: string;
  } | null>(null);

  const filteredTours = useMemo(() => {
    const list = FEATURED_PACKAGES.filter((pkg) => {
      const matchCat =
        activeCategory === 'all' || pkg.homeCategories.includes(activeCategory);
      const matchDest = destination === 'all' || pkg.id === destination;
      return matchCat && matchDest;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'duration') sorted.sort((a, b) => a.durationDays - b.durationDays);
    return sorted;
  }, [activeCategory, destination, sortBy]);

  const hasFilters = activeCategory !== 'all' || destination !== 'all';

  const handleHeroSearch = (e: FormEvent) => {
    e.preventDefault();
    trendingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleResetFilters = () => {
    setActiveCategory('all');
    setDestination('all');
    setSortBy('popular');
  };

  const resetHomeEnquiry = () => {
    setEqSubmitted(false);
    setEqSnapshot(null);
    setEqError(null);
    setEqName('');
    setEqCity('');
    setEqEmail('');
    setEqPhone('');
    setEqDest('');
    setEqPeople('2');
    setEqType('Family Trip');
  };

  const handleEnquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (eqSaving) return;
    if (!eqDest.trim()) {
      setEqError('Please choose a travel destination before submitting.');
      return;
    }
    setEqError(null);
    setEqSaving(true);
    const cleanDest = capitalizeDestination(eqDest);
    const message = [
      'Namaste Traveyto Divine Moments! I would like to plan a trip:',
      `• Name: ${eqName.trim() || 'Traveler'}${eqCity.trim() ? ` (${eqCity.trim()})` : ''}`,
      `• Destination: ${cleanDest}`,
      `• Vacation Type: ${eqType}`,
      `• Travel Date: ${formatReadableDate(eqDate)}`,
      `• Travelers: ${eqPeople}`,
      eqPhone.trim() ? `• Phone: ${eqPhone.trim()}` : null,
      eqEmail.trim() ? `• Email: ${eqEmail.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
    const url = buildWhatsAppUrl(message);

    const snapshot = {
      name: eqName.trim() || 'Traveler',
      city: eqCity.trim(),
      email: eqEmail.trim(),
      phone: eqPhone.trim(),
      destination: cleanDest,
      vacationType: eqType,
      travelDate: formatReadableDate(eqDate),
      travelers: eqPeople,
      waUrl: url,
    };

    try {
      await saveEnquiryToFirestore({
        source: 'home-enquiry',
        name: eqName,
        city: eqCity,
        email: eqEmail,
        phone: eqPhone,
        destination: cleanDest,
        vacationType: eqType,
        travelDate: eqDate,
        travelers: Math.max(1, Number(eqPeople) || 1),
        hotelTier: '',
        estimatedBudget: '',
        whatsappUrl: url,
      });
      setEqSnapshot(snapshot);
      setEqSubmitted(true);
    } catch (err) {
      setEqError(
        isQuotaError(err)
          ? 'Daily save quota reached. You can still connect with us on WhatsApp below.'
          : 'Your enquiry summary is ready below, though online syncing had a temporary hiccup.'
      );
      setEqSnapshot(snapshot);
      setEqSubmitted(true);
    } finally {
      setEqSaving(false);
    }
  };

  return (
    <div>
      {/* Full-Bleed Editorial Hero Banner */}
      <section className="relative min-h-[540px] lg:min-h-[600px] flex items-center bg-light-primary overflow-hidden">
        <SafeImage
          src={STITCH_IMAGES.heroSoloFemaleTrek}
          alt="Solo female traveler trekking along a scenic Himalayan mountain ridge at golden hour"
          loading="eager"
          fallbackLabel="Traveyto Journeys"
          className="absolute inset-0 w-full h-full object-cover brightness-105"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-light-scrim/90 via-light-scrim/70 lg:via-light-scrim/40 to-light-scrim/55 lg:to-transparent" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 w-full">
          <div className="max-w-2xl flex flex-col gap-5">
            <p className="font-label text-[13px] font-semibold text-light-on-primary/90 tracking-wide">
              Extraordinary · Divine · Handcrafted
            </p>

            <h1 className="font-display text-[36px] sm:text-[46px] lg:text-[56px] font-bold text-light-on-primary leading-[1.12] tracking-tight">
              The Real Voyage of Discovery Across India
            </h1>

            <p className="font-body text-[17px] leading-relaxed text-light-on-primary/92 max-w-xl">
              Discover spiritual circuits, Himalayan Volvo getaways, heritage walks, and college group expeditions with Traveyto.com — your trusted domestic travel partner from Nagpur.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-accent text-on-accent font-label text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
              >
                <span>Explore All Packages</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  document
                    .getElementById('plan-trip-wizard')
                    ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[14px] font-semibold transition-colors whitespace-nowrap cursor-pointer shadow-sm"
              >
                <Headphones className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Plan Trip &amp; Book Tickets</span>
              </button>
            </div>
          </div>

          {/* Floating Interactive Multi-Mode Search Widget */}
          <div className="mt-10 bg-light-surface-container-lowest/95 backdrop-blur-md rounded-xl p-5 sm:p-6 shadow-xl border border-light-outline-variant">
            <div
              className="flex flex-wrap items-center gap-2 pb-4 border-b border-light-outline-variant"
              role="tablist"
              aria-label="Trip mode filter"
            >
              {HOME_TABS.map((tab) => {
                const active = activeCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveCategory(tab.id)}
                    className={`px-4 py-2 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-low text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <form
              onSubmit={handleHeroSearch}
              className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
            >
              <label className="lg:col-span-4 flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Destination
                </span>
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="all">All Destinations</option>
                  <option value="manali-volvo">Kullu–Manali</option>
                  <option value="kashmir-paradise">Kashmir</option>
                  <option value="south-temple">South India Temples</option>
                  <option value="goa-group">Goa</option>
                  <option value="family-yatra">Kashi &amp; Ayodhya</option>
                  <option value="jaipur-heritage">Jaipur</option>
                </select>
              </label>

              <label className="lg:col-span-3 flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Departure City
                </span>
                <select
                  value={departureCity}
                  onChange={(e) => setDepartureCity(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Nagpur">Nagpur</option>
                  <option value="Pune">Pune</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Delhi">Delhi</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Chennai">Chennai</option>
                  <option value="Hyderabad">Hyderabad</option>
                </select>
              </label>

              <label className="lg:col-span-3 flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Travel Month
                </span>
                <select
                  value={travelMonth}
                  onChange={(e) => setTravelMonth(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="Jan 2027">Jan 2027</option>
                  <option value="Feb 2027">Feb 2027</option>
                  <option value="Mar 2027">Mar 2027</option>
                  <option value="Apr 2027">Apr 2027</option>
                </select>
              </label>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-accent text-on-accent font-label text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Explore Tours</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Interactive Step-by-Step Trip & Ticket Booking Wizard */}
      <TripPlannerWizard prefill={wizardPrefill} />

      {/* Popular Packages 5-Card Strip */}
      <section id="popular-categories" className="py-12 lg:py-16 bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="font-label text-[12px] font-semibold text-light-secondary">
                Explore by Interest
              </p>
              <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-surface mt-1">
                Popular Packages
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog', undefined, 'all')}
              className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-light-primary hover:underline cursor-pointer self-start sm:self-auto"
            >
              <span>View Full Catalog</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-stretch">
            {POPULAR_CATEGORY_CARDS.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => onNavigate('catalog', undefined, cat.filter)}
                className="group relative rounded-xl overflow-hidden aspect-[4/5] bg-light-surface-container flex items-end text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-light-primary cursor-pointer"
              >
                <SafeImage
                  src={cat.image}
                  alt={cat.alt}
                  fallbackLabel={cat.title}
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-light-scrim/85 via-light-scrim/25 to-transparent" />
                <div className="relative z-10 p-4 flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-accent tabular-nums">
                    {cat.count}
                  </span>
                  <h3 className="font-headline text-[18px] font-semibold text-light-on-primary leading-snug">
                    {cat.title}
                  </h3>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* 3-Column Trust & Value Pillars */}
      <section className="bg-light-surface-container-low border-y border-light-outline-variant py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-start gap-4">
              <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <Compass className="w-6 h-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  100+ Domestic Circuits
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-1 leading-relaxed">
                  Carefully planned itineraries covering Kashmir, Manali, Kashi, South India temples, Rajasthan, and Goa.
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-start gap-4">
              <span className="w-12 h-12 rounded-full bg-light-secondary-container text-light-on-secondary-container flex items-center justify-center shrink-0">
                <Award className="w-6 h-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Handcrafted Experiences
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-1 leading-relaxed">
                  Every journey is tailored to your group’s pace—from senior-friendly darshan to college adventure treks.
                </p>
              </div>
            </div>

            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex items-start gap-4">
              <span className="w-12 h-12 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[18px] font-semibold text-light-on-surface">
                  Happy Families &amp; Colleges
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-1 leading-relaxed">
                  Verified AC Volvo coaches, clean stays, satvik dining options, and 24/7 trip desk support.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Welcome to Traveyto Brand Story */}
      <section className="py-12 lg:py-16 bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <p className="font-label text-[12px] font-semibold text-light-secondary">
                Your Trusted Domestic Travel Partner
              </p>
              <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-surface leading-tight">
                Welcome to Traveyto.com — Divine Moments
              </h2>
              <p className="font-body text-[15px] leading-relaxed text-light-on-surface-variant max-w-2xl">
                Based in Nagpur, Traveyto.com specializes in spiritual yatras, cultural heritage circuits, Himalayan honeymoon Volvo packages, and educational college excursions across India. Whether you are planning a sacred family pilgrimage to Kashi and Ayodhya or a high-energy campus trip to Manali and Goa, our team handles every hotel, transfer, and darshan detail end-to-end.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  Browse Tour Catalog
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('booking')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
                >
                  Request Custom Quote
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 items-center gap-4">
              <div className="rounded-xl overflow-hidden aspect-[4/5] bg-light-surface-container">
                <SafeImage
                  src={STITCH_IMAGES.varanasiAarti}
                  alt="Evening Ganga Aarti in Varanasi"
                  fallbackLabel="Varanasi Ganga Aarti"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-xl overflow-hidden aspect-[4/5] bg-light-surface-container mt-8">
                <SafeImage
                  src={STITCH_IMAGES.keralaBackwaters}
                  alt="Serene Alleppey backwaters in Kerala"
                  fallbackLabel="Kerala Backwaters"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Domestic Tours */}
      <section
        id="trending-tours"
        ref={trendingRef}
        className="py-12 lg:py-16 bg-light-surface-container-low border-y border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="font-label text-[12px] font-semibold text-light-secondary">
                Most Requested Itineraries
              </p>
              <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-surface mt-1">
                Trending Domestic Tours
              </h2>
              <p className="font-body text-[13px] text-light-on-surface-variant mt-1">
                Showing {filteredTours.length} verified{' '}
                {filteredTours.length === 1 ? 'itinerary' : 'itineraries'} · Departing from{' '}
                {departureCity} ({travelMonth})
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              {hasFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-[12px] font-semibold hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
                >
                  Reset Filters
                </button>
              )}
              <label className="inline-flex items-center gap-2">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant whitespace-nowrap">
                  Sort by:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(
                      e.target.value as
                        | 'popular'
                        | 'price-asc'
                        | 'price-desc'
                        | 'duration'
                    )
                  }
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="popular">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="duration">Duration: Short to Long</option>
                </select>
              </label>
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-2 mb-8"
            role="tablist"
            aria-label="Filter trending tours"
          >
            {HOME_TABS.map((tab) => {
              const active = activeCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-4 py-2 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {filteredTours.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredTours.map((pkg) => (
                <article
                  key={pkg.id}
                  className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200"
                >
                  <div className="relative aspect-[16/10] bg-light-surface-container overflow-hidden">
                    <SafeImage
                      src={pkg.image}
                      alt={pkg.imageAlt}
                      fallbackLabel={pkg.shortTitle}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-light-scrim/65 to-transparent" />
                    <span className="absolute bottom-3 left-4 font-label text-[12px] font-semibold text-light-on-primary tabular-nums">
                      {pkg.durationLabel}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 text-[12px] font-label">
                      <span className="text-light-secondary font-semibold truncate">
                        {pkg.location}
                      </span>
                      <span className="text-light-primary font-semibold tabular-nums whitespace-nowrap shrink-0">
                        From {formatINR(pkg.price)}
                      </span>
                    </div>
                    <h3 className="font-headline text-[19px] font-semibold text-light-on-surface leading-snug">
                      {pkg.title}
                    </h3>
                    <p className="font-body text-[13px] text-light-on-surface-variant leading-relaxed">
                      {pkg.summary}
                    </p>
                    <div className="mt-auto pt-3 border-t border-light-outline-variant grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenItinerary(pkg, { departureCity, travelMonth })
                        }
                        className="inline-flex items-center justify-center px-3 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        View Itinerary
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onBookPackage({
                            packageId: pkg.id,
                            departureCity,
                            travelMonth,
                          })
                        }
                        className="inline-flex items-center justify-center px-3 py-2.5 rounded-full bg-accent text-on-accent font-label text-[13px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        Enquire Now
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-10 text-center flex flex-col items-center gap-3">
              <Compass
                className="w-9 h-9 text-light-secondary"
                aria-hidden="true"
              />
              <h3 className="font-headline text-[22px] font-semibold text-light-on-surface">
                No matching packages for this filter
              </h3>
              <p className="font-body text-[14px] text-light-on-surface-variant max-w-md">
                Try selecting All Destinations or resetting your filters to view all 6 curated domestic tours.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-1 px-5 py-2.5 rounded-full bg-accent text-on-accent font-label text-[14px] font-semibold cursor-pointer"
              >
                Show All Packages
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Stay Connected + Book Your Dream Vacay Today */}
      <section
        id="enquiry-section"
        className="py-12 lg:py-16 bg-light-primary text-light-on-primary"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 flex flex-col gap-5">
              <p className="font-label text-[12px] font-semibold text-light-secondary-container">
                Stay Connected
              </p>
              <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-primary leading-tight">
                Plan Your Next Domestic Journey With Us
              </h2>
              <p className="font-body text-[15px] leading-relaxed text-light-on-primary/85">
                Share your destination, travel dates, and group size. Our Nagpur trip specialists will craft a personalized itinerary and send it straight to your WhatsApp.
              </p>

              <div className="flex flex-col gap-4 pt-2">
                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-light-on-primary/10 flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-accent" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-label text-[12px] text-light-on-primary/70">
                      Phone &amp; WhatsApp
                    </span>
                    <a
                      href={`tel:${BRAND_CONTACT.phoneDisplay.replace(/\s+/g, '')}`}
                      className="font-headline text-[18px] font-semibold text-light-on-primary tabular-nums hover:underline"
                    >
                      {BRAND_CONTACT.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-light-on-primary/10 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-accent" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-label text-[12px] text-light-on-primary/70">
                      Email Support
                    </span>
                    <a
                      href={`mailto:${BRAND_CONTACT.email}`}
                      className="font-headline text-[18px] font-semibold text-light-on-primary hover:underline"
                    >
                      {BRAND_CONTACT.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-light-on-primary/10 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-accent" aria-hidden="true" />
                  </span>
                  <div>
                    <span className="block font-label text-[12px] text-light-on-primary/70">
                      Head Office
                    </span>
                    <span className="font-body text-[15px] text-light-on-primary">
                      {BRAND_CONTACT.address}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest text-light-on-surface rounded-xl p-6 sm:p-8 shadow-lg">
              <h3 className="font-headline text-[26px] font-bold text-light-on-surface mb-1">
                Book Your Dream Vacay Today!
              </h3>
              <p className="font-body text-[13px] text-light-on-surface-variant mb-6">
                Fill in your details below to receive a custom itinerary on WhatsApp.
              </p>

              <form
                onSubmit={handleEnquirySubmit}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Name *
                  </span>
                  <input
                    type="text"
                    required
                    value={eqName}
                    onChange={(e) => setEqName(e.target.value)}
                    placeholder="e.g., Aarav Sharma"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    City of Residence *
                  </span>
                  <input
                    type="text"
                    required
                    value={eqCity}
                    onChange={(e) => setEqCity(e.target.value)}
                    placeholder="e.g., Nagpur"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Email *
                  </span>
                  <input
                    type="email"
                    required
                    value={eqEmail}
                    onChange={(e) => setEqEmail(e.target.value)}
                    placeholder="name@gmail.com"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    WhatsApp / Phone *
                  </span>
                  <input
                    type="tel"
                    required
                    value={eqPhone}
                    onChange={(e) => setEqPhone(e.target.value)}
                    placeholder="+91 98230 45120"
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Travel Destination *
                  </span>
                  <select
                    required
                    value={eqDest}
                    onChange={(e) => setEqDest(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="">Select a destination...</option>
                    {TOUR_PACKAGES.map((pkg) => (
                      <option key={pkg.id} value={pkg.title}>
                        {pkg.title}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Date of Travel *
                  </span>
                  <input
                    type="date"
                    required
                    min={todayIso}
                    value={eqDate}
                    onChange={(e) => setEqDate(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    No. of People *
                  </span>
                  <input
                    type="number"
                    required
                    min="1"
                    max="100"
                    value={eqPeople}
                    onChange={(e) => setEqPeople(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <label className="flex flex-col gap-1">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Vacation Type *
                  </span>
                  <select
                    value={eqType}
                    onChange={(e) => setEqType(e.target.value)}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    <option value="Family Trip">Family Trip</option>
                    <option value="Honeymoon">Honeymoon</option>
                    <option value="Spiritual Yatra">Spiritual Yatra</option>
                    <option value="College / Friends Trip">College / Friends Trip</option>
                  </select>
                </label>

                <div className="sm:col-span-2 pt-2 flex flex-col gap-3">
                  {!eqSubmitted && (
                    <button
                      type="submit"
                      disabled={eqSaving}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[14px] font-bold disabled:opacity-60 disabled:cursor-not-allowed transition-colors cursor-pointer shadow-sm"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{eqSaving ? 'Submitting...' : 'Submit Enquiry'}</span>
                    </button>
                  )}

                  {eqError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-light-error/10 border border-light-error/30 px-4 py-2.5 font-body text-[13px] text-light-error"
                    >
                      {eqError}
                    </p>
                  )}

                  {eqSubmitted && eqSnapshot && (
                    <div
                      role="status"
                      className="rounded-xl border-2 border-antique-gold/60 bg-light-surface-container-low p-5 flex flex-col gap-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-full bg-temple-teal text-antique-gold flex items-center justify-center shrink-0">
                          <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="font-headline text-[18px] font-bold text-temple-teal">
                            Enquiry Submitted
                          </p>
                          <p className="font-body text-[13.5px] text-light-on-surface mt-0.5 leading-relaxed">
                            Thank you! Your enquiry has been submitted successfully. Our Traveyto Divine Moments team will reach out to you shortly.
                          </p>
                        </div>
                      </div>

                      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-4 font-body text-[13px]">
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Destination</dt>
                          <dd className="font-semibold text-temple-teal">{eqSnapshot.destination}</dd>
                        </div>
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Travel Date</dt>
                          <dd className="font-semibold text-temple-teal tabular-nums">{eqSnapshot.travelDate}</dd>
                        </div>
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Travelers</dt>
                          <dd className="font-semibold text-temple-teal">{eqSnapshot.travelers} · {eqSnapshot.vacationType}</dd>
                        </div>
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Name</dt>
                          <dd className="font-semibold text-temple-teal">{eqSnapshot.name}</dd>
                        </div>
                      </dl>

                      <div className="pt-1 flex flex-col gap-3">
                        <p className="font-label text-[14px] font-bold text-temple-teal">
                          Would you like to connect with us on WhatsApp as well?
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={eqSnapshot.waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13px] font-bold transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Yes, Connect on WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={resetHomeEnquiry}
                            className="px-5 py-2.5 rounded-full border-2 border-light-outline-variant bg-light-surface-container-lowest text-temple-teal font-label text-[13px] font-semibold hover:border-temple-teal transition-colors cursor-pointer whitespace-nowrap"
                          >
                            No, Thanks
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Our Testimonials */}
      <section id="testimonials" className="py-12 lg:py-16 bg-light-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="font-label text-[12px] font-semibold text-light-secondary">
              Traveler Stories · 4.9 / 5 Verified Rating
            </p>
            <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-surface mt-1">
              Our Testimonials
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {HOME_TESTIMONIALS.map((item) => (
              <article
                key={item.name}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-label text-[14px] font-semibold shrink-0 ${
                        item.tone === 'primary'
                          ? 'bg-light-primary text-light-on-primary'
                          : 'bg-light-secondary text-light-on-secondary'
                      }`}
                    >
                      {item.initials}
                    </span>
                    <div>
                      <h3 className="font-label text-[14px] font-semibold text-light-on-surface">
                        {item.name}
                      </h3>
                      <span className="font-body text-[12px] text-light-on-surface-variant">
                        {item.trip}
                      </span>
                    </div>
                  </div>
                  <span
                    className="font-label text-[12px] text-light-secondary shrink-0"
                    aria-label="5 out of 5 stars"
                  >
                    ★★★★★
                  </span>
                </div>
                <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
                  {item.quote}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
