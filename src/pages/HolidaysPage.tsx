import { FormEvent, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe,
  GraduationCap,
  Headphones,
  Heart,
  Landmark,
  MessageCircle,
  PlaneTakeoff,
  Play,
  Receipt,
  Search,
  SlidersHorizontal,
  Star,
  Umbrella,
} from 'lucide-react';
import { HolidayCategory, TourPackage } from '../types';
import { STITCH_IMAGES } from '../data/images';
import {
  HOLIDAY_TESTIMONIALS,
  TOUR_PACKAGES,
  TRAVEL_REELS,
  getPackageById,
} from '../data/packages';
import {
  BRAND_CONTACT,
  buildWhatsAppUrl,
  capitalizeDestination,
  formatINR,
  formatReadableDate,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { saveEnquiryToFirestore } from '../lib/firestoreRepo';
import { isQuotaError } from '../lib/firebase';

interface HolidaysPageProps {
  onOpenItinerary: (pkg: TourPackage, ctx?: { departureCity: string; travelMonth: string }) => void;
}

const MODE_TABS: { id: HolidayCategory; label: string }[] = [
  { id: 'all', label: 'All Packages' },
  { id: 'honeymoon', label: 'Honeymoon' },
  { id: 'family', label: 'Family' },
  { id: 'group', label: 'Group' },
  { id: 'college', label: 'Corporate / College' },
];

const CATEGORY_STRIP: {
  id: HolidayCategory;
  label: string;
  icon: typeof Compass;
}[] = [
  { id: 'all', label: 'Trending Domestic', icon: Compass },
  { id: 'international', label: 'International Escapes', icon: PlaneTakeoff },
  { id: 'honeymoon', label: 'Honeymoon Specials', icon: Heart },
  { id: 'college', label: 'College / IV Tours', icon: GraduationCap },
  { id: 'corporate', label: 'Corporate MICE', icon: Briefcase },
  { id: 'weekend', label: 'Weekend Getaways', icon: Umbrella },
  { id: 'spiritual', label: 'Spiritual Circuits', icon: Landmark },
];

const WIZARD_DESTINATIONS = TOUR_PACKAGES.map((p) => ({
  value: p.id,
  label: p.shortTitle,
  base: p.price,
}));

export function HolidaysPage({ onOpenItinerary }: HolidaysPageProps) {
  const packagesRef = useRef<HTMLElement | null>(null);
  const builderRef = useRef<HTMLElement | null>(null);

  const [activeMode, setActiveMode] = useState<HolidayCategory>('all');
  const [selectedDest, setSelectedDest] = useState<string>('all');
  const [departureCity, setDepartureCity] = useState<string>('Chennai');
  const [travelMonth, setTravelMonth] = useState<string>('Jan 2027');
  const [maxBudget, setMaxBudget] = useState<number>(60000);
  const [sortBy, setSortBy] = useState<'popular' | 'price-asc' | 'price-desc' | 'duration'>('popular');

  // 3-Step Custom Trip Builder Wizard
  const [wizStep, setWizStep] = useState<1 | 2 | 3>(1);
  const [wizDest, setWizDest] = useState<string>('');
  const [wizVibe, setWizVibe] = useState<string>('Family Holiday');
  const [wizDate, setWizDate] = useState<string>('2027-02-14');
  const [wizGuests, setWizGuests] = useState<number>(4);
  const [wizTierMult, setWizTierMult] = useState<number>(1.25);
  const [wizName, setWizName] = useState<string>('');
  const [wizPhone, setWizPhone] = useState<string>('');
  const [showEstimate, setShowEstimate] = useState<boolean>(false);
  const [wizSaving, setWizSaving] = useState<boolean>(false);
  const [wizError, setWizError] = useState<string | null>(null);
  const [wizStep1Error, setWizStep1Error] = useState<string | null>(null);

  const filteredPackages = useMemo(() => {
    const list = TOUR_PACKAGES.filter((pkg) => {
      const matchMode =
        activeMode === 'all' || pkg.holidayCategories.includes(activeMode);
      const matchDest = selectedDest === 'all' || pkg.id === selectedDest;
      const matchBudget = pkg.price <= maxBudget;
      return matchMode && matchDest && matchBudget;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'duration') sorted.sort((a, b) => a.durationDays - b.durationDays);
    return sorted;
  }, [activeMode, selectedDest, maxBudget, sortBy]);

  const isFiltered =
    activeMode !== 'all' || selectedDest !== 'all' || maxBudget < 60000;

  const handleReset = () => {
    setActiveMode('all');
    setSelectedDest('all');
    setMaxBudget(60000);
    setSortBy('popular');
  };

  const handleHeroSubmit = (e: FormEvent) => {
    e.preventDefault();
    packagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuickQuote = (pkg: TourPackage) => {
    setWizDest(pkg.id);
    setWizStep(1);
    setShowEstimate(false);
    builderRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const wizDestInfo = WIZARD_DESTINATIONS.find((d) => d.value === wizDest) ?? null;
  const wizDestLabel = wizDestInfo ? capitalizeDestination(wizDestInfo.label) : '';
  const estLow = wizDestInfo ? Math.round(wizDestInfo.base * wizTierMult) : 0;
  const estHigh = wizDestInfo ? Math.round(estLow * 1.15) : 0;
  const wizTierLabel =
    wizTierMult === 1 ? 'Standard (3★)' : wizTierMult === 1.25 ? 'Deluxe (4★)' : 'Luxury (5★)';

  const wizWaHref = buildWhatsAppUrl(
    [
      'Namaste Traveyto Divine Moments! Custom Trip Enquiry:',
      wizDestLabel ? `• Destination: ${wizDestLabel}` : null,
      `• Vibe: ${wizVibe}`,
      `• Date: ${formatReadableDate(wizDate)}`,
      `• Travelers: ${wizGuests}`,
      `• Hotel Tier: ${wizTierLabel}`,
      estLow > 0 ? `• Est. Budget: ${formatINR(estLow)} – ${formatINR(estHigh)} / person` : null,
      `• Name: ${wizName.trim() || 'Traveler'}`,
      wizPhone.trim() ? `• Phone: ${wizPhone.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n')
  );

  const resetHolidaysWizard = () => {
    setWizDest('');
    setWizVibe('Family Holiday');
    setWizGuests(4);
    setWizTierMult(1.25);
    setWizName('');
    setWizPhone('');
    setShowEstimate(false);
    setWizError(null);
    setWizStep1Error(null);
    setWizStep(1);
  };

  return (
    <div>
      {/* Hero Section with Dynamic Multi-Mode Search & Budget Slider */}
      <section className="relative bg-light-primary overflow-hidden">
        <SafeImage
          src={STITCH_IMAGES.heroCoastalAerial}
          alt="Aerial coastal cliffs meeting turquoise ocean waters at golden hour"
          loading="eager"
          fallbackLabel="Traveyto Holidays"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-scrim/75 via-light-scrim/55 to-light-scrim/85" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-16 lg:pt-20 lg:pb-20 flex flex-col gap-10">
          <div className="max-w-3xl flex flex-col gap-4">
            <p className="font-label text-[13px] font-semibold text-gold tracking-wide">
              Trusted Across India · Transparent Pricing
            </p>
            <h1 className="font-display text-[36px] sm:text-[46px] lg:text-[56px] font-bold text-light-on-primary leading-[1.1]">
              Curated Holidays. Zero Stress. Pure Memories.
            </h1>
            <p className="font-body text-[17px] text-light-on-primary/90 max-w-2xl leading-relaxed">
              Smart departure search, crystal-clear day-by-day itineraries, and handcrafted tours for families, honeymooners, corporate teams, and college groups.
            </p>
          </div>

          {/* Search Bar Card */}
          <div className="bg-light-surface-container-lowest rounded-xl p-5 sm:p-6 shadow-xl border border-light-outline-variant">
            <div
              className="flex flex-wrap items-center gap-2 pb-4 border-b border-light-outline-variant"
              role="tablist"
              aria-label="Trip mode filter"
            >
              {MODE_TABS.map((tab) => {
                const active = activeMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setActiveMode(tab.id)}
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
              onSubmit={handleHeroSubmit}
              className="pt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-4 items-end"
            >
              <label className="lg:col-span-3 flex flex-col gap-1.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Destination
                </span>
                <select
                  value={selectedDest}
                  onChange={(e) => setSelectedDest(e.target.value)}
                  className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="all">All Destinations</option>
                  {TOUR_PACKAGES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.shortTitle}
                    </option>
                  ))}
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
                  <option value="Chennai">Chennai</option>
                  <option value="Madurai">Madurai</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Hyderabad">Hyderabad</option>
                  <option value="Kochi">Kochi</option>
                  <option value="Mumbai">Mumbai</option>
                  <option value="Nagpur">Nagpur</option>
                </select>
              </label>

              <label className="lg:col-span-2 flex flex-col gap-1.5">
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
                  <option value="May 2027">May 2027</option>
                </select>
              </label>

              <div className="lg:col-span-2 flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Max Budget
                  </span>
                  <span className="font-label text-[12px] font-semibold text-light-primary tabular-nums">
                    {formatINR(maxBudget)}
                  </span>
                </div>
                <input
                  type="range"
                  min={10000}
                  max={60000}
                  step={5000}
                  value={maxBudget}
                  onChange={(e) => setMaxBudget(Number(e.target.value))}
                  aria-label="Maximum budget per person"
                  className="w-full accent-accent cursor-pointer h-9"
                />
              </div>

              <div className="lg:col-span-2">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-accent text-on-accent font-label text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                >
                  <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Explore Tours</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Scrollable Category Strip */}
      <section className="py-6 bg-light-surface-container-lowest border-b border-light-outline-variant">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-1">
            {CATEGORY_STRIP.map((cat) => {
              const Icon = cat.icon;
              const active = activeMode === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveMode(cat.id);
                    packagesRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border font-label text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-light-primary bg-light-primary text-light-on-primary'
                      : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-light-primary'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-light-on-primary' : 'text-light-secondary'
                    }`}
                    aria-hidden="true"
                  />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Curated Holiday Packages Grid */}
      <section
        id="packages"
        ref={packagesRef}
        className="py-12 lg:py-16 bg-light-surface"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-surface">
                Curated Holiday Packages
              </h2>
              <p className="font-body text-[15px] text-light-on-surface-variant mt-1">
                Showing {filteredPackages.length} verified itineraries · Departing from{' '}
                {departureCity}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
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
                  className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-label text-[13px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                >
                  <option value="popular">Popular</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="duration">Duration</option>
                </select>
              </label>

              {isFiltered && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-4 py-2 rounded-md border border-light-outline-variant bg-light-surface-container-lowest text-light-primary font-label text-[13px] font-semibold hover:bg-light-surface-container-low cursor-pointer whitespace-nowrap"
                >
                  Reset Filters
                </button>
              )}
            </div>
          </div>

          {filteredPackages.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {filteredPackages.map((pkg) => (
                <article
                  key={pkg.id}
                  className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col h-full hover:shadow-lg transition-shadow duration-200"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                    <SafeImage
                      src={pkg.image}
                      alt={pkg.imageAlt}
                      fallbackLabel={pkg.shortTitle}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-light-scrim/75 to-transparent" />
                    <span className="absolute bottom-2.5 left-3 font-label text-[12px] font-semibold text-light-on-primary tabular-nums">
                      {pkg.durationLabel}
                    </span>
                    {pkg.isInternational && (
                      <span className="absolute bottom-2.5 right-3 font-label text-[12px] font-semibold text-accent">
                        International
                      </span>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 text-[12px] font-label">
                      <span className="inline-flex items-center gap-1 text-light-on-surface tabular-nums font-semibold">
                        <Star
                          className="w-3.5 h-3.5 text-gold fill-gold shrink-0"
                          aria-hidden="true"
                        />
                        {pkg.rating} ({pkg.reviews})
                      </span>
                      <span className="text-light-secondary font-semibold tabular-nums whitespace-nowrap">
                        From {formatINR(pkg.price)}
                      </span>
                    </div>

                    <h3 className="font-headline text-[18px] font-semibold text-light-primary leading-snug">
                      {pkg.title}
                    </h3>

                    <p className="font-body text-[12px] text-light-on-surface-variant">
                      {pkg.highlights.map((h) => h.label).join(' · ')}
                    </p>

                    <div className="mt-auto pt-4 border-t border-light-outline-variant grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          onOpenItinerary(pkg, { departureCity, travelMonth })
                        }
                        className="px-3 py-2.5 rounded-md bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        View Itinerary
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickQuote(pkg)}
                        className="px-3 py-2.5 rounded-md bg-accent text-on-accent font-label text-[12px] font-semibold hover:opacity-95 transition-opacity cursor-pointer whitespace-nowrap"
                      >
                        Quick Quote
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
                No matching packages for this exact filter
              </h3>
              <p className="font-body text-[15px] text-light-on-surface-variant max-w-md">
                Try increasing your budget slider or reset filters to explore all domestic and international departures.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold cursor-pointer"
              >
                Show All Packages
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Interactive 3-Step Custom Trip Builder Wizard */}
      <section
        id="custom-builder"
        ref={builderRef}
        className="py-12 lg:py-16 bg-light-primary text-light-on-primary"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <p className="font-label text-[12px] font-semibold text-gold">
                Custom Trip Wizard
              </p>
              <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-primary leading-tight">
                Build Your Custom Trip in 30 Seconds
              </h2>
              <p className="font-body text-[15px] text-light-on-primary/85 leading-relaxed">
                Pick your destination vibe, group size, and hotel tier to get an instant per-person budget estimate and a dedicated callback slot.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                {[
                  { num: 1 as const, label: '1. Destination' },
                  { num: 2 as const, label: '2. Group & Dates' },
                  { num: 3 as const, label: '3. Instant Estimate' },
                ].map((s) => (
                  <button
                    key={s.num}
                    type="button"
                    onClick={() => setWizStep(s.num)}
                    className={`px-3.5 py-1.5 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      wizStep === s.num
                        ? 'bg-accent text-on-accent'
                        : 'bg-light-on-primary/15 text-light-on-primary hover:bg-light-on-primary/25'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 bg-light-surface-container-lowest text-light-on-surface rounded-xl p-6 sm:p-8 shadow-xl">
              {wizStep === 1 && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h3 className="font-headline text-[22px] font-semibold text-light-primary">
                      Step 1: Pick Destination &amp; Vibe
                    </h3>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      Where are you dreaming of going next?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Destination
                      </span>
                      <select
                        value={wizDest}
                        onChange={(e) => {
                          setWizDest(e.target.value);
                          setWizStep1Error(null);
                        }}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="">Select a destination...</option>
                        {WIZARD_DESTINATIONS.map((d) => (
                          <option key={d.value} value={d.value}>
                            {d.label}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Travel Vibe
                      </span>
                      <select
                        value={wizVibe}
                        onChange={(e) => setWizVibe(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="Family Holiday">Family Holiday</option>
                        <option value="Romantic Honeymoon">Romantic Honeymoon</option>
                        <option value="Friends Group">Friends Group</option>
                        <option value="College / IV Tour">College / IV Tour</option>
                        <option value="Corporate Offsite">Corporate Offsite</option>
                      </select>
                    </label>
                  </div>

                  {wizStep1Error && (
                    <p role="alert" className="font-body text-[13px] text-light-error">
                      {wizStep1Error}
                    </p>
                  )}

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        if (!wizDest) {
                          setWizStep1Error('Please select a destination to continue.');
                          return;
                        }
                        setWizStep1Error(null);
                        setWizStep(2);
                      }}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
                    >
                      <span>Next: Dates &amp; Group</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {wizStep === 2 && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h3 className="font-headline text-[22px] font-semibold text-light-primary">
                      Step 2: Dates, Group Size &amp; Stay Tier
                    </h3>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      Customize comfort and headcount for an accurate budget.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Departure Date
                      </span>
                      <input
                        type="date"
                        value={wizDate}
                        onChange={(e) => setWizDate(e.target.value)}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Travelers
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={80}
                        value={wizGuests}
                        onChange={(e) =>
                          setWizGuests(
                            Math.min(80, Math.max(1, Number(e.target.value) || 1))
                          )
                        }
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Hotel Tier
                      </span>
                      <select
                        value={String(wizTierMult)}
                        onChange={(e) => setWizTierMult(Number(e.target.value))}
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none"
                      >
                        <option value="1">Standard (3★)</option>
                        <option value="1.25">Deluxe (4★)</option>
                        <option value="1.55">Luxury (5★)</option>
                      </select>
                    </label>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setWizStep(1)}
                      className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-[14px] font-semibold hover:bg-light-surface-container-low cursor-pointer"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={() => setWizStep(3)}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
                    >
                      <span>View Estimate</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {wizStep === 3 && (
                <div className="flex flex-col gap-5">
                  <div>
                    <h3 className="font-headline text-[22px] font-semibold text-light-primary">
                      Step 3: View Your Estimated Budget
                    </h3>
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      Enter your details to view the live range and request a callback slot.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        Your Name (Optional)
                      </span>
                      <input
                        type="text"
                        value={wizName}
                        onChange={(e) => setWizName(e.target.value)}
                        placeholder="e.g., Karthik Subramanian"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none"
                      />
                    </label>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-label text-[12px] font-semibold text-light-on-surface">
                        WhatsApp Number (Optional)
                      </span>
                      <input
                        type="tel"
                        value={wizPhone}
                        onChange={(e) => setWizPhone(e.target.value)}
                        placeholder="+91 98230 45120"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none"
                      />
                    </label>
                  </div>

                  {showEstimate && (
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
                          <dd className="font-semibold text-temple-teal">{wizDestLabel}</dd>
                        </div>
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Estimated Budget</dt>
                          <dd className="font-semibold text-temple-teal tabular-nums">
                            {formatINR(estLow)} – {formatINR(estHigh)} / person
                          </dd>
                        </div>
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Travel Date</dt>
                          <dd className="font-semibold text-temple-teal tabular-nums">{formatReadableDate(wizDate)}</dd>
                        </div>
                        <div>
                          <dt className="text-light-on-surface-variant text-[11.5px] font-semibold">Group &amp; Tier</dt>
                          <dd className="font-semibold text-temple-teal">
                            {wizGuests} {wizGuests === 1 ? 'Traveler' : 'Travelers'} · {wizTierLabel}
                          </dd>
                        </div>
                      </dl>

                      <div className="pt-1 flex flex-col gap-3">
                        <p className="font-label text-[14px] font-bold text-temple-teal">
                          Would you like to connect with us on WhatsApp as well?
                        </p>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <a
                            href={wizWaHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13px] font-bold transition-colors whitespace-nowrap"
                          >
                            <MessageCircle className="w-4 h-4" aria-hidden="true" />
                            <span>Yes, Connect on WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={resetHolidaysWizard}
                            className="px-5 py-2.5 rounded-full border-2 border-light-outline-variant bg-light-surface-container-lowest text-temple-teal font-label text-[13px] font-semibold hover:border-temple-teal transition-colors cursor-pointer whitespace-nowrap"
                          >
                            No, Thanks
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {!showEstimate && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setWizStep(2)}
                        className="px-5 py-2.5 rounded-full border border-light-outline-variant text-light-on-surface font-label text-[14px] font-semibold hover:bg-light-surface-container-low cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={wizSaving}
                        onClick={async () => {
                          if (!wizDestInfo) {
                            setWizStep(1);
                            setWizStep1Error('Please select a destination first.');
                            return;
                          }
                          setWizError(null);
                          setWizSaving(true);
                          try {
                            await saveEnquiryToFirestore({
                              source: 'custom-wizard',
                              name: wizName,
                              city: departureCity,
                              email: '',
                              phone: wizPhone,
                              destination: wizDestLabel,
                              vacationType: wizVibe,
                              travelDate: wizDate,
                              travelers: wizGuests,
                              hotelTier: wizTierLabel,
                              estimatedBudget: `${formatINR(estLow)} – ${formatINR(estHigh)} / person`,
                              whatsappUrl: wizWaHref,
                            });
                          } catch (err) {
                            setWizError(
                              isQuotaError(err)
                                ? 'Daily save quota reached. You can still connect with us on WhatsApp below.'
                                : 'Your enquiry summary is ready below, though online syncing had a temporary hiccup.'
                            );
                          } finally {
                            setWizSaving(false);
                            setShowEstimate(true);
                          }
                        }}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[14px] font-bold disabled:opacity-60 cursor-pointer whitespace-nowrap shadow-sm"
                      >
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>{wizSaving ? 'Submitting...' : 'Submit Enquiry'}</span>
                      </button>
                    </div>
                  )}
                  {wizError && (
                    <p
                      role="alert"
                      className="font-body text-[12px] text-light-error"
                    >
                      {wizError}
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Travel Reels 9:16 Strip + Testimonials */}
      <section
        id="reels"
        className="py-12 lg:py-16 bg-light-surface-container-low border-b border-light-outline-variant"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <h2 className="font-headline text-[28px] md:text-[38px] font-bold text-light-on-surface">
                  Travel Reels from Recent Trips
                </h2>
                <p className="font-body text-[15px] text-light-on-surface-variant mt-1">
                  Real moments captured by our travelers — tap any vibe to jump straight to that package.
                </p>
              </div>
              <a
                href={BRAND_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-label text-[14px] font-semibold text-light-secondary hover:underline whitespace-nowrap"
              >
                <span>{BRAND_CONTACT.instagramHandle} on Instagram</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
              {TRAVEL_REELS.map((reel) => {
                const pkg = getPackageById(reel.packageId);
                return (
                  <article
                    key={reel.id}
                    className="group relative rounded-xl overflow-hidden aspect-[9/16] bg-light-primary"
                  >
                    <SafeImage
                      src={reel.image}
                      alt={reel.alt}
                      fallbackLabel={reel.title}
                      className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-light-scrim/85 via-light-scrim/20 to-transparent" />
                    <button
                      type="button"
                      onClick={() => onOpenItinerary(pkg)}
                      aria-label={`View itinerary for ${reel.title}`}
                      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-light-surface-container-lowest/90 text-light-primary flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Play className="w-5 h-5 fill-light-primary ml-0.5" aria-hidden="true" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 p-4 flex flex-col gap-2">
                      <span className="font-headline text-[18px] font-semibold text-light-on-primary">
                        {reel.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => onOpenItinerary(pkg)}
                        className="self-start px-3.5 py-1.5 rounded-full bg-accent text-on-accent font-label text-[12px] font-semibold hover:opacity-95 cursor-pointer whitespace-nowrap"
                      >
                        Book This Vibe
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {HOLIDAY_TESTIMONIALS.map((t) => (
              <article
                key={t.name}
                className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 flex flex-col gap-4 h-full"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-0.5 text-gold" aria-label="5 stars">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-gold" aria-hidden="true" />
                    ))}
                  </div>
                  <span className="font-label text-[12px] font-semibold text-light-secondary">
                    {t.tag}
                  </span>
                </div>
                <p className="font-body text-[14px] leading-relaxed text-light-on-surface flex-1">
                  {t.quote}
                </p>
                <div className="pt-3 border-t border-light-outline-variant flex items-center justify-between">
                  <span className="font-headline text-[16px] font-semibold text-light-primary">
                    {t.name}
                  </span>
                  <span className="font-label text-[12px] text-light-on-surface-variant">
                    {t.city}
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4-Column Trust & Why Choose Us Strip */}
      <section className="py-12 bg-light-surface-container-lowest">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-lg bg-light-secondary-container text-light-secondary flex items-center justify-center shrink-0">
                <Headphones className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[17px] font-semibold text-light-primary">
                  24/7 Live Trip Support
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                  Dedicated trip desk from boarding to return.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <Receipt className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[17px] font-semibold text-light-primary">
                  100% Transparent Pricing
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                  Clear inclusions &amp; exclusions with zero hidden fees.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-lg bg-light-secondary-container text-light-secondary flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[17px] font-semibold text-light-primary">
                  Customizable Itineraries
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                  Tailor stay tiers, meals, and pace to your group.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span className="w-11 h-11 rounded-lg bg-light-primary-container text-light-primary flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-headline text-[17px] font-semibold text-light-primary">
                  Pan-India Departure Experts
                </h3>
                <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                  Smooth departures from South, West &amp; Central India.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
