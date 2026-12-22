import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Compass, Search } from 'lucide-react';
import {
  BookingPrefill,
  CatalogCategory,
  PageRoute,
  TourPackage,
} from '../types';
import { MANALI_STAY_TIERS, TOUR_PACKAGES } from '../data/packages';
import { buildWhatsAppUrl, formatINR } from '../utils/format';
import { SafeImage } from '../components/SafeImage';

interface CatalogPageProps {
  initialCategory?: CatalogCategory;
  onNavigate: (route: PageRoute) => void;
  onOpenItinerary: (pkg: TourPackage) => void;
  onBookPackage: (prefill: BookingPrefill) => void;
}

const CATALOG_TABS: { id: CatalogCategory; label: string }[] = [
  { id: 'all', label: 'All Packages' },
  { id: 'spiritual', label: 'Spiritual / Divine' },
  { id: 'heritage', label: 'Heritage & Culture' },
  { id: 'college', label: 'College & Group' },
  { id: 'hills', label: 'Hills & Honeymoon' },
  { id: 'international', label: 'International' },
];

export function CatalogPage({
  initialCategory = 'all',
  onNavigate,
  onOpenItinerary,
  onBookPackage,
}: CatalogPageProps) {
  const [category, setCategory] = useState<CatalogCategory>(initialCategory);
  const [query, setQuery] = useState('');
  const [duration, setDuration] = useState<'all' | 'short' | 'medium'>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  useEffect(() => {
    setCategory(initialCategory);
  }, [initialCategory]);

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TOUR_PACKAGES.filter((pkg) => {
      const matchCat =
        category === 'all' || pkg.catalogCategories.includes(category);
      const matchDur = duration === 'all' || pkg.durationGroup === duration;
      const matchQuery =
        !q ||
        `${pkg.title} ${pkg.route} ${pkg.location} ${pkg.searchKeywords} ${pkg.summary}`
          .toLowerCase()
          .includes(q);
      return matchCat && matchDur && matchQuery;
    });

    const sorted = [...list];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [category, query, duration, sortBy]);

  const handleReset = () => {
    setCategory('all');
    setQuery('');
    setDuration('all');
    setSortBy('featured');
  };

  const manaliPkg = TOUR_PACKAGES.find((p) => p.id === 'manali-volvo') ?? TOUR_PACKAGES[0];

  return (
    <div>
      {/* Catalog Header Band */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-10 lg:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl flex flex-col gap-3">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-label text-[12px] font-semibold text-light-on-surface-variant"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-light-primary transition-colors cursor-pointer"
                >
                  Home
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-light-primary">Tour Package Catalog</span>
              </nav>

              <h1 className="font-display text-[32px] md:text-[42px] font-bold text-light-on-surface leading-tight">
                Curated Tour Packages
              </h1>
              <p className="font-body text-[15px] text-light-on-surface-variant leading-relaxed">
                Browse spiritual circuits, heritage walks, Himalayan Volvo getaways, college group expeditions, and international escapes. Every itinerary can be customized for your dates and group size.
              </p>
            </div>

            {/* Quick Catalog Stats */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4 shrink-0">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-4 py-3 text-center">
                <span className="block font-headline text-[22px] font-bold text-light-primary tabular-nums">
                  {TOUR_PACKAGES.length}
                </span>
                <span className="block font-label text-[12px] text-light-on-surface-variant">
                  Packages
                </span>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-4 py-3 text-center">
                <span className="block font-headline text-[22px] font-bold text-light-primary tabular-nums">
                  ₹6,999
                </span>
                <span className="block font-label text-[12px] text-light-on-surface-variant">
                  Starts from
                </span>
              </div>
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-4 py-3 text-center">
                <span className="block font-headline text-[22px] font-bold text-light-primary tabular-nums">
                  24/7
                </span>
                <span className="block font-label text-[12px] text-light-on-surface-variant">
                  Trip Support
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Search, Category Filters & Sort Toolbar */}
      <section
        aria-label="Filter tour packages"
        className="bg-light-surface border-b border-light-outline-variant py-5"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-4">
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
            {/* Category Tabs */}
            <div
              role="tablist"
              aria-label="Filter by tour category"
              className="flex flex-wrap items-center gap-2"
            >
              {CATALOG_TABS.map((tab) => {
                const active = category === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(tab.id)}
                    className={`px-4 py-2 rounded-full font-label text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search + Duration + Sort */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search
                  className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search destinations"
                  placeholder="Search city or state..."
                  className="w-full rounded-full border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-2 font-body text-[13px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                />
              </div>

              <select
                value={duration}
                onChange={(e) =>
                  setDuration(e.target.value as 'all' | 'short' | 'medium')
                }
                aria-label="Filter by duration"
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-[12px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option value="all">Any Duration</option>
                <option value="short">3–4 Days</option>
                <option value="medium">5–6 Days</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) =>
                  setSortBy(
                    e.target.value as 'featured' | 'price-asc' | 'price-desc'
                  )
                }
                aria-label="Sort packages"
                className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-4 py-2 font-label text-[12px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="font-label text-[12px] font-semibold text-light-on-surface-variant tabular-nums">
              Showing {filteredPackages.length} of {TOUR_PACKAGES.length} tour packages
            </p>
            {(category !== 'all' || query || duration !== 'all') && (
              <button
                type="button"
                onClick={handleReset}
                className="font-label text-[12px] font-semibold text-light-primary hover:underline cursor-pointer"
              >
                Clear filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {filteredPackages.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {filteredPackages.map((pkg) => (
              <article
                key={pkg.id}
                className="group bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden flex flex-col h-full hover:shadow-md transition-shadow duration-200"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                  <SafeImage
                    src={pkg.image}
                    alt={pkg.imageAlt}
                    fallbackLabel={pkg.shortTitle}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-light-scrim/70 to-transparent" />
                  <span className="absolute bottom-3 left-4 font-label text-[12px] font-semibold text-light-on-primary tabular-nums">
                    {pkg.durationLabel}
                  </span>
                  {pkg.badge && (
                    <span className="absolute bottom-3 right-4 font-label text-[12px] font-semibold text-accent">
                      {pkg.badge}
                    </span>
                  )}
                </div>

                <div className="p-6 flex flex-col flex-1 gap-4">
                  <div>
                    <p className="font-label text-[12px] font-semibold text-light-secondary">
                      {pkg.categoryLabel}
                    </p>
                    <h2 className="font-headline text-[21px] font-semibold text-light-on-surface mt-1 leading-snug">
                      {pkg.title}
                    </h2>
                    <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5">
                      {pkg.route}
                    </p>
                  </div>

                  <ul className="flex flex-col gap-2 font-body text-[13px] text-light-on-surface-variant">
                    {pkg.bullets.map((bullet) => (
                      <li key={bullet} className="flex items-start gap-2">
                        <CheckCircle2
                          className="w-4 h-4 text-light-secondary shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-auto pt-4 border-t border-light-outline-variant flex items-center justify-between gap-3">
                    <div>
                      <span className="block font-label text-[12px] text-light-on-surface-variant">
                        Starts from
                      </span>
                      <span className="font-headline text-[22px] font-bold text-light-primary tabular-nums">
                        {formatINR(pkg.price)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenItinerary(pkg)}
                      className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
                    >
                      View Itinerary
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="py-16 text-center flex flex-col items-center gap-3">
            <Compass
              className="w-10 h-10 text-light-on-surface-variant"
              aria-hidden="true"
            />
            <h2 className="font-headline text-[22px] font-semibold text-light-on-surface">
              No matching packages found
            </h2>
            <p className="font-body text-[15px] text-light-on-surface-variant max-w-md">
              Try clearing your search or switching filters—or message us on WhatsApp for a custom itinerary anywhere in India.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Kullu–Manali Volvo Stay Tiers Spotlight */}
      <section
        aria-labelledby="manali-tiers-heading"
        className="bg-light-surface-container-low border-t border-light-outline-variant py-12 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl flex flex-col gap-2">
              <p className="font-label text-[12px] font-semibold text-light-secondary">
                Featured Brochure · 05 Nights / 06 Days
              </p>
              <h2
                id="manali-tiers-heading"
                className="font-headline text-[28px] font-bold text-light-on-surface"
              >
                Kullu–Manali Volvo Stay Tiers
              </h2>
              <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
                Includes round-trip Delhi–Manali AC Volvo tickets, 3 nights hotel stay, 3 breakfasts &amp; 3 dinners, private Alto sightseeing (Local, Solang Valley, Kullu &amp; Manikaran), and candlelight dinner.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenItinerary(manaliPkg)}
              className="self-start md:self-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-[14px] font-semibold hover:bg-light-surface-container transition-colors cursor-pointer whitespace-nowrap"
            >
              Full 6-Day Itinerary
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {MANALI_STAY_TIERS.map((tier) => {
              const waHref = buildWhatsAppUrl(
                `Namaste Traveyto! I want to book the Kullu-Manali Volvo ${tier.label} Tier (${formatINR(tier.pricePerCouple)} per couple).`
              );
              return (
                <div
                  key={tier.id}
                  className={`bg-light-surface-container-lowest rounded-xl p-5 flex flex-col gap-3 ${
                    tier.popular
                      ? 'border-2 border-accent shadow-sm'
                      : 'border border-light-outline-variant'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[13px] font-semibold text-light-secondary">
                      {tier.label}
                    </span>
                    {tier.popular && (
                      <span className="font-label text-[12px] font-semibold text-light-primary">
                        Popular
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="block font-label text-[12px] text-light-on-surface-variant">
                      Starts from
                    </span>
                    <p className="font-headline text-[24px] font-bold text-light-primary tabular-nums">
                      {formatINR(tier.pricePerCouple)}{' '}
                      <span className="font-body text-[13px] font-normal text-light-on-surface-variant">
                        / couple
                      </span>
                    </p>
                  </div>
                  <p className="font-body text-[13px] text-light-on-surface-variant flex-1 leading-relaxed">
                    {tier.hotels}
                  </p>
                  <div className="mt-2 flex flex-col gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onBookPackage({
                          packageId: 'manali-volvo',
                          tier: tier.id,
                          guests: 1,
                        })
                      }
                      className={`inline-flex items-center justify-center px-4 py-2 rounded-full font-label text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        tier.popular
                          ? 'bg-accent text-on-accent hover:opacity-95'
                          : 'bg-light-surface-container-low border border-light-outline-variant text-light-primary hover:bg-light-primary hover:text-light-on-primary'
                      }`}
                    >
                      Book {tier.label}
                    </button>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-center font-label text-[12px] font-semibold text-light-on-surface-variant hover:text-light-primary hover:underline"
                    >
                      Enquire on WhatsApp
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
