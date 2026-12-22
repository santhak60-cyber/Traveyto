import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  Minus,
  Plus,
  X,
  XCircle,
} from 'lucide-react';
import { BookingPrefill, TourPackage } from '../types';
import { buildWhatsAppUrl, formatINR } from '../utils/format';
import { SafeImage } from './SafeImage';

interface ItineraryDrawerProps {
  pkg: TourPackage | null;
  departureCity?: string;
  travelMonth?: string;
  onClose: () => void;
  onCustomizeBooking: (prefill: BookingPrefill) => void;
}

const STANDARD_TIERS = [
  { id: 'standard', label: 'Standard (3★)', multiplier: 1 },
  { id: 'deluxe', label: 'Deluxe (4★)', multiplier: 1.22 },
  { id: 'luxury', label: 'Luxury (5★)', multiplier: 1.48 },
] as const;

export function ItineraryDrawer({
  pkg,
  departureCity = 'Nagpur',
  travelMonth = 'Jan 2027',
  onClose,
  onCustomizeBooking,
}: ItineraryDrawerProps) {
  const [tierId, setTierId] = useState<string>('standard');
  const [guests, setGuests] = useState<number>(2);
  const [openDayIdx, setOpenDayIdx] = useState<number>(0);

  useEffect(() => {
    if (pkg) {
      setTierId(pkg.manaliTiers ? 'deluxe' : 'standard');
      setGuests(pkg.unitType === 'couple' ? 1 : 2);
      setOpenDayIdx(0);
    }
  }, [pkg]);

  useEffect(() => {
    if (!pkg) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [pkg, onClose]);

  if (!pkg) return null;

  const isManali = Boolean(pkg.manaliTiers && pkg.manaliTiers.length > 0);

  let tierLabel = 'Standard (3★)';
  let unitPrice = pkg.price;
  let total = unitPrice * guests;
  let unitText = 'person';

  if (isManali && pkg.manaliTiers) {
    const selected =
      pkg.manaliTiers.find((t) => t.id === tierId) ?? pkg.manaliTiers[0];
    tierLabel = selected.label;
    unitPrice = selected.pricePerCouple;
    total = unitPrice * guests;
    unitText = 'couple';
  } else {
    const selected =
      STANDARD_TIERS.find((t) => t.id === tierId) ?? STANDARD_TIERS[0];
    tierLabel = selected.label;
    unitPrice = Math.round(pkg.price * selected.multiplier);
    total = unitPrice * guests;
  }

  const waMessage = [
    `Namaste Traveyto! I want to book "${pkg.title}" (${pkg.durationLabel}):`,
    `• Hotel Tier: ${tierLabel}`,
    `• ${unitText === 'couple' ? 'Couples' : 'Guests'}: ${guests}`,
    `• Departure: ${departureCity} (${travelMonth})`,
    `• Estimated Total: ${formatINR(total)} (${formatINR(unitPrice)} / ${unitText})`,
  ].join('\n');

  const waHref = buildWhatsAppUrl(waMessage);

  return (
    <div
      className="fixed inset-0 z-50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-pkg-title"
    >
      <div
        onClick={onClose}
        className="fixed inset-0 bg-light-scrim/55 backdrop-blur-xs animate-fade-in"
      />
      <div className="fixed inset-y-0 right-0 w-full max-w-2xl bg-light-surface-container-lowest shadow-2xl border-l border-light-outline-variant flex flex-col overflow-hidden animate-drawer-in">
        {/* Header */}
        <div className="px-6 py-4 bg-light-surface border-b border-light-outline-variant flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="font-label text-[12px] font-semibold text-light-secondary">
              {pkg.durationLabel} · {pkg.location}
            </p>
            <h2
              id="drawer-pkg-title"
              className="font-headline text-[22px] font-semibold text-light-on-surface mt-0.5 leading-snug"
            >
              {pkg.title}
            </h2>
            <p className="font-body text-[13px] text-light-on-surface-variant mt-0.5 truncate">
              {pkg.route}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close itinerary drawer"
            className="w-10 h-10 rounded-full bg-light-surface-container-low hover:bg-light-surface-container text-light-on-surface flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
          {/* 3-Photo Gallery Strip */}
          <div className="grid grid-cols-3 gap-3">
            {pkg.gallery.slice(0, 3).map((src, idx) => (
              <div
                key={`${pkg.id}-${src}-${idx}`}
                className="aspect-[16/10] rounded-lg overflow-hidden bg-light-surface-container"
              >
                <SafeImage
                  src={src}
                  alt={`${pkg.title} view ${idx + 1}`}
                  fallbackLabel={pkg.shortTitle}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          {pkg.notes && (
            <div className="p-4 rounded-lg bg-light-secondary-container text-light-on-secondary-container font-body text-[13px] leading-relaxed">
              {pkg.notes}
            </div>
          )}

          {/* Live Price & Tier Calculator */}
          <div className="bg-light-surface-container-low border border-light-outline-variant rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                  Estimated Total (Starts from)
                </span>
                <div className="flex items-baseline gap-2 mt-0.5">
                  <span className="font-headline text-[30px] font-bold text-light-primary tabular-nums leading-none">
                    {formatINR(total)}
                  </span>
                  <span className="font-body text-[13px] text-light-on-surface-variant tabular-nums">
                    ({formatINR(unitPrice)} / {unitText})
                  </span>
                </div>
              </div>

              {/* Guest / Couple Stepper */}
              <div className="flex items-center gap-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-full px-3 py-1.5">
                <span className="font-label text-[12px] font-semibold text-light-on-surface-variant mr-1">
                  {unitText === 'couple' ? 'Couples' : 'Guests'}
                </span>
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.max(1, g - 1))}
                  aria-label="Decrease count"
                  className="w-7 h-7 rounded-full bg-light-surface-container-low hover:bg-light-surface-container text-light-on-surface flex items-center justify-center cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
                <span className="w-6 text-center font-label text-[14px] font-semibold text-light-on-surface tabular-nums">
                  {guests}
                </span>
                <button
                  type="button"
                  onClick={() => setGuests((g) => Math.min(30, g + 1))}
                  aria-label="Increase count"
                  className="w-7 h-7 rounded-full bg-light-surface-container-low hover:bg-light-surface-container text-light-on-surface flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Tier Selector */}
            <div className="flex flex-col gap-1.5">
              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                Select Hotel Tier
              </span>
              {isManali && pkg.manaliTiers ? (
                <div
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2"
                  role="radiogroup"
                  aria-label="Hotel tier"
                >
                  {pkg.manaliTiers.map((tier) => {
                    const active = tier.id === tierId;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierId(tier.id)}
                        className={`px-3 py-2 rounded-lg border font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-light-primary bg-light-primary text-light-on-primary'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        {tier.label}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div
                  className="grid grid-cols-3 gap-2"
                  role="radiogroup"
                  aria-label="Hotel tier"
                >
                  {STANDARD_TIERS.map((tier) => {
                    const active = tier.id === tierId;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierId(tier.id)}
                        className={`px-3 py-2 rounded-lg border font-label text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          active
                            ? 'border-light-primary bg-light-primary text-light-on-primary'
                            : 'border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container'
                        }`}
                      >
                        {tier.label}
                      </button>
                    );
                  })}
                </div>
              )}
              {isManali && pkg.manaliTiers && (
                <p className="font-body text-[12px] text-light-on-surface-variant pt-1">
                  Sample stays:{' '}
                  {
                    (
                      pkg.manaliTiers.find((t) => t.id === tierId) ??
                      pkg.manaliTiers[0]
                    ).hotels
                  }
                </p>
              )}
            </div>
          </div>

          {/* Day-by-Day Expandable Itinerary */}
          <div>
            <h3 className="font-headline text-[18px] font-semibold text-light-on-surface mb-3">
              Day-by-Day Itinerary
            </h3>
            <div className="flex flex-col gap-2.5">
              {pkg.days.map((d, idx) => {
                const isOpen = openDayIdx === idx;
                return (
                  <div
                    key={d.day}
                    className="bg-light-surface-container-low border border-light-outline-variant rounded-xl overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDayIdx(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-light-surface-container/60 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="font-label text-[12px] font-semibold text-light-secondary shrink-0">
                          {d.day}
                        </span>
                        <span className="font-label text-[14px] font-semibold text-light-on-surface truncate">
                          {d.title}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-light-on-surface-variant shrink-0 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-2 border-t border-light-outline-variant/60 flex flex-col gap-1.5">
                        <p className="font-body text-[13px] leading-relaxed text-light-on-surface-variant">
                          {d.detail}
                        </p>
                        {(d.time || (d.meals && d.meals.length > 0)) && (
                          <p className="font-label text-[12px] text-light-secondary pt-0.5">
                            {[
                              d.time,
                              d.meals && d.meals.length > 0
                                ? `Meals: ${d.meals.join(', ')}`
                                : null,
                            ]
                              .filter(Boolean)
                              .join(' · ')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Included / Excluded Checklist */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-light-outline-variant">
            <div className="bg-light-surface-container-low rounded-xl p-4 border border-light-outline-variant">
              <h4 className="font-label text-[14px] font-semibold text-light-primary flex items-center gap-1.5 mb-2.5">
                <CheckCircle2
                  className="w-4 h-4 text-whatsapp shrink-0"
                  aria-hidden="true"
                />
                <span>Included</span>
              </h4>
              <ul className="flex flex-col gap-1.5 font-body text-[13px] text-light-on-surface-variant">
                {pkg.included.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-whatsapp font-bold shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-light-surface-container-low rounded-xl p-4 border border-light-outline-variant">
              <h4 className="font-label text-[14px] font-semibold text-light-on-surface flex items-center gap-1.5 mb-2.5">
                <XCircle
                  className="w-4 h-4 text-light-error shrink-0"
                  aria-hidden="true"
                />
                <span>Excluded</span>
              </h4>
              <ul className="flex flex-col gap-1.5 font-body text-[13px] text-light-on-surface-variant">
                {pkg.excluded.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-light-error font-bold shrink-0">
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="px-6 py-4 bg-light-surface border-t border-light-outline-variant flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              onClose();
              onCustomizeBooking({
                packageId: pkg.id,
                tier: tierId,
                guests,
                departureCity,
                travelMonth,
              });
            }}
            className="px-5 py-2.5 rounded-full border border-light-primary text-light-primary bg-light-surface-container-lowest font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors cursor-pointer whitespace-nowrap"
          >
            Customize &amp; Book
          </button>
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-whatsapp text-on-whatsapp font-label text-[14px] font-semibold hover:opacity-95 transition-opacity whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Book on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
