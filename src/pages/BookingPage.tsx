import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Headphones,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { BookingPrefill, PageRoute, SavedBooking } from '../types';
import {
  MANALI_STAY_TIERS,
  TOUR_PACKAGES,
  getPackageById,
} from '../data/packages';
import {
  BRAND_CONTACT,
  buildWhatsAppUrl,
  formatINR,
  formatReadableDate,
  generateBookingRef,
  getTodayIso,
  monthLabelToIsoDate,
} from '../utils/format';
import { SafeImage } from '../components/SafeImage';
import { saveBookingToFirestore } from '../lib/firestoreRepo';
import { isQuotaError } from '../lib/firebase';

interface BookingPageProps {
  prefill: BookingPrefill | null;
  onNavigate: (route: PageRoute) => void;
}

const STORAGE_KEY = 'traveyto_saved_bookings_v1';

const STANDARD_TIERS = [
  { id: 'standard', label: 'Standard (3★)', multiplier: 1 },
  { id: 'deluxe', label: 'Deluxe (4★)', multiplier: 1.22 },
  { id: 'luxury', label: 'Luxury (5★)', multiplier: 1.48 },
] as const;

const BOARDING_CITY_OPTIONS = [
  { value: 'Delhi (R K Ashram / Majnu Ka Tilla)', label: 'Delhi (R K Ashram / Majnu Ka Tilla)' },
  { value: 'Nagpur', label: 'Nagpur (Direct / Train / Flight Assist)' },
  { value: 'Mumbai', label: 'Mumbai' },
  { value: 'Pune', label: 'Pune' },
  { value: 'Chennai', label: 'Chennai' },
  { value: 'Madurai', label: 'Madurai' },
  { value: 'Bengaluru', label: 'Bengaluru' },
  { value: 'Hyderabad', label: 'Hyderabad' },
  { value: 'Kochi', label: 'Kochi' },
  { value: 'Destination Arrival', label: 'Destination Arrival (Airport / Station)' },
] as const;

function resolveBoardingCity(input?: string): string {
  if (!input) return 'Delhi (R K Ashram / Majnu Ka Tilla)';
  const normalized = input.trim().toLowerCase();
  const match = BOARDING_CITY_OPTIONS.find(
    (opt) =>
      opt.value.toLowerCase() === normalized ||
      opt.value.toLowerCase().startsWith(normalized)
  );
  return match ? match.value : 'Destination Arrival';
}

const PREFERENCES = [
  'Pure Veg / Satvik Meals',
  'Senior-Friendly Ground Floor Room',
  'College / Group Coordinator',
];

const ADDONS = [
  {
    id: 'darshan',
    label: 'Priority Darshan & Local Guide',
    title: 'Priority Darshan & Guide',
    desc: 'Assisted temple entry & heritage storytelling',
  },
  {
    id: 'decor',
    label: 'Celebration Room Decor',
    title: 'Celebration Room Decor',
    desc: 'Flower bed decoration, saffron milk & cake',
  },
  {
    id: 'protection',
    label: 'Trip Protection Cover',
    title: 'Trip Protection Cover',
    desc: 'Domestic medical & baggage delay cover',
  },
  {
    id: 'permit',
    label: 'Snow Point / Permit Add-on',
    title: 'Snow Point / Permit Add-on',
    desc: 'Atal Tunnel / high-altitude union cab permit',
  },
];

function loadSavedBookings(): SavedBooking[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function BookingPage({ prefill, onNavigate }: BookingPageProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const initialPkg = getPackageById(prefill?.packageId || 'manali-volvo');
  const initialHasManaliTiers = Boolean(
    initialPkg.manaliTiers && initialPkg.manaliTiers.length > 0
  );
  const initialTier = initialHasManaliTiers
    ? prefill?.tier &&
      MANALI_STAY_TIERS.some((t) => t.id === prefill.tier)
      ? prefill.tier
      : 'luxury'
    : prefill?.tier &&
      STANDARD_TIERS.some((t) => t.id === prefill.tier)
      ? prefill.tier
      : 'standard';

  const [packageId, setPackageId] = useState<string>(initialPkg.id);
  const [stayTier, setStayTier] = useState<string>(initialTier);
  const [departureDate, setDepartureDate] = useState<string>(
    monthLabelToIsoDate(prefill?.travelMonth)
  );
  const [boardingCity, setBoardingCity] = useState<string>(
    resolveBoardingCity(prefill?.departureCity)
  );
  const [units, setUnits] = useState<number>(prefill?.guests || 1);
  const [children, setChildren] = useState<number>(0);

  const [travelerName, setTravelerName] = useState<string>('');
  const [travelerPhone, setTravelerPhone] = useState<string>('');
  const [travelerEmail, setTravelerEmail] = useState<string>('');
  const [travelerCity, setTravelerCity] = useState<string>('Nagpur, Maharashtra');
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [notes, setNotes] = useState<string>('');
  const [termsAccepted, setTermsAccepted] = useState<boolean>(true);

  const [confirmation, setConfirmation] = useState<SavedBooking | null>(null);
  const [savedBookings, setSavedBookings] = useState<SavedBooking[]>(loadSavedBookings);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.packageId) {
      setPackageId(prefill.packageId);
      const nextPkg = getPackageById(prefill.packageId);
      if (nextPkg.manaliTiers) {
        setStayTier(
          prefill.tier && nextPkg.manaliTiers.some((t) => t.id === prefill.tier)
            ? prefill.tier
            : 'luxury'
        );
      } else {
        setStayTier(
          prefill.tier && STANDARD_TIERS.some((t) => t.id === prefill.tier)
            ? prefill.tier
            : 'standard'
        );
      }
    }
    if (prefill.guests) {
      setUnits(Math.max(1, Math.min(25, prefill.guests)));
    }
    if (prefill.departureCity) {
      setBoardingCity(resolveBoardingCity(prefill.departureCity));
    }
    if (prefill.travelMonth) {
      setDepartureDate(monthLabelToIsoDate(prefill.travelMonth));
    }
  }, [prefill]);

  useEffect(() => {
    if (!confirmation) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setConfirmation(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [confirmation]);

  const pkg = useMemo(() => getPackageById(packageId), [packageId]);
  const hasManaliTiers = Boolean(pkg.manaliTiers && pkg.manaliTiers.length > 0);

  const selectedManaliTier =
    MANALI_STAY_TIERS.find((t) => t.id === stayTier) ?? MANALI_STAY_TIERS[2];
  const selectedStandardTier =
    STANDARD_TIERS.find((t) => t.id === stayTier) ?? STANDARD_TIERS[0];
  const tierLabel = hasManaliTiers
    ? selectedManaliTier.label
    : selectedStandardTier.label;

  const formattedDate = formatReadableDate(departureDate);
  const travelersText = useMemo(() => {
    const base =
      pkg.unitType === 'couple'
        ? `${units} ${units === 1 ? 'Couple (2 Adults)' : `Couples (${units * 2} Adults)`}`
        : `${units} ${units === 1 ? 'Adult' : 'Adults'}`;
    return children > 0 ? `${base} + ${children} Child` : base;
  }, [pkg.unitType, units, children]);

  const estimatedTotal = useMemo(() => {
    if (hasManaliTiers) {
      return selectedManaliTier.pricePerCouple * units;
    }
    return Math.round(pkg.price * selectedStandardTier.multiplier) * units;
  }, [
    hasManaliTiers,
    selectedManaliTier.pricePerCouple,
    selectedStandardTier.multiplier,
    pkg.price,
    units,
  ]);

  const waMessage = useMemo(() => {
    return [
      'Namaste Traveyto! Here are my trip details:',
      `• Package: ${pkg.title} (${pkg.durationLabel})`,
      `• Stay Tier: ${tierLabel}`,
      `• Departure: ${formattedDate} from ${boardingCity}`,
      `• Travelers: ${travelersText}`,
      selectedPrefs.length ? `• Preferences: ${selectedPrefs.join(', ')}` : null,
      selectedAddons.length ? `• Experiences: ${selectedAddons.join(', ')}` : null,
      `• Lead Traveler: ${travelerName.trim() || 'Guest'}${travelerCity.trim() ? ` (${travelerCity.trim()})` : ''}`,
      travelerPhone.trim() ? `• Phone: ${travelerPhone.trim()}` : null,
      travelerEmail.trim() ? `• Email: ${travelerEmail.trim()}` : null,
      notes.trim() ? `• Notes: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  }, [
    pkg,
    tierLabel,
    formattedDate,
    boardingCity,
    travelersText,
    selectedPrefs,
    selectedAddons,
    travelerName,
    travelerCity,
    travelerPhone,
    travelerEmail,
    notes,
  ]);

  const waHref = buildWhatsAppUrl(waMessage);

  const toggleItem = (
    item: string,
    current: string[],
    setter: (next: string[]) => void
  ) => {
    if (current.includes(item)) {
      setter(current.filter((i) => i !== item));
    } else {
      setter([...current, item]);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);

    const ref = generateBookingRef();
    const recordWaHref = buildWhatsAppUrl(
      `Booking Ref: ${ref}\n${waMessage}`
    );
    const record: SavedBooking = {
      ref,
      createdAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      packageId: pkg.id,
      packageTitle: `${pkg.title} (${tierLabel})`,
      duration: pkg.durationLabel,
      stayTier: tierLabel,
      departureDate: formattedDate,
      boardingCity: boardingCity.split(' (')[0],
      travelersText,
      travelerName: travelerName.trim(),
      phone: travelerPhone.trim(),
      email: travelerEmail.trim(),
      city: travelerCity.trim(),
      preferences: selectedPrefs,
      addons: selectedAddons,
      notes: notes.trim(),
      whatsappUrl: recordWaHref,
    };

    try {
      await saveBookingToFirestore({
        ref: record.ref,
        packageId: record.packageId,
        packageTitle: record.packageTitle,
        duration: record.duration,
        stayTier: record.stayTier,
        departureDate: record.departureDate,
        boardingCity: record.boardingCity,
        travelersText: record.travelersText,
        estimatedTotal,
        travelerName: record.travelerName,
        phone: record.phone,
        email: record.email,
        city: record.city,
        preferences: record.preferences,
        addons: record.addons,
        notes: record.notes,
        whatsappUrl: record.whatsappUrl,
      });

      const next = [record, ...savedBookings].slice(0, 8);
      setSavedBookings(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      setConfirmation(record);
    } catch (err) {
      setSubmitError(
        isQuotaError(err)
          ? 'Daily database quota has been reached. Please send your booking directly via WhatsApp below.'
          : 'Could not save your booking request right now. Please check your email format or send directly via WhatsApp below.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSaved = (ref: string) => {
    const next = savedBookings.filter((b) => b.ref !== ref);
    setSavedBookings(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore
    }
  };

  return (
    <div>
      {/* Checkout Header Band */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-8 lg:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl flex flex-col gap-2.5">
              <nav
                aria-label="Breadcrumb"
                className="flex items-center gap-2 font-label text-[12px] font-semibold text-light-on-surface-variant"
              >
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-light-primary cursor-pointer"
                >
                  Home
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog')}
                  className="hover:text-light-primary cursor-pointer"
                >
                  Tour Packages
                </button>
                <span aria-hidden="true">/</span>
                <span className="text-light-primary">Booking &amp; Checkout</span>
              </nav>

              <h1 className="font-display text-[32px] md:text-[42px] font-bold text-light-on-surface leading-tight">
                Reserve Your Journey
              </h1>
              <p className="font-body text-[15px] text-light-on-surface-variant leading-relaxed">
                Share your preferred tour package, travel dates, and group details. Our trip desk will send a customized itinerary and booking confirmation directly on WhatsApp.
              </p>
            </div>

            {/* 3-Step Checkout Progress */}
            <div className="flex items-center gap-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-lg px-4 py-3 shrink-0 self-start lg:self-auto">
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-[12px] font-semibold tabular-nums">
                  1
                </span>
                <span className="font-label text-[12px] font-semibold text-light-primary whitespace-nowrap">
                  Package
                </span>
              </div>
              <span className="w-4 h-px bg-light-outline-variant" aria-hidden="true" />
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-label text-[12px] font-semibold tabular-nums">
                  2
                </span>
                <span className="font-label text-[12px] font-semibold text-light-primary whitespace-nowrap">
                  Travelers
                </span>
              </div>
              <span className="w-4 h-px bg-light-outline-variant" aria-hidden="true" />
              <div className="flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-accent text-on-accent flex items-center justify-center font-label text-[12px] font-semibold tabular-nums">
                  3
                </span>
                <span className="font-label text-[12px] font-semibold text-light-on-surface whitespace-nowrap">
                  Request
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Checkout Form & Sticky Summary */}
      <section className="py-10 lg:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            {/* Left Column: Steps 1–3 */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col gap-6">
              {/* Step 1: Tour Package & Departure */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-6">
                <div className="flex items-center justify-between gap-4 border-b border-light-outline-variant pb-4">
                  <div>
                    <p className="font-label text-[12px] font-semibold text-light-secondary">
                      Step 1 of 3
                    </p>
                    <h2 className="font-headline text-[22px] font-semibold text-light-on-surface mt-0.5">
                      Tour Package &amp; Departure
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog')}
                    className="font-label text-[12px] font-semibold text-light-primary hover:underline shrink-0 cursor-pointer"
                  >
                    Browse All Packages
                  </button>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    Select Tour Package
                  </span>
                  <select
                    value={packageId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setPackageId(nextId);
                      const nextPkg = getPackageById(nextId);
                      if (nextPkg.manaliTiers) {
                        setStayTier((prev) =>
                          nextPkg.manaliTiers!.some((t) => t.id === prev)
                            ? prev
                            : 'luxury'
                        );
                      } else {
                        setStayTier((prev) =>
                          STANDARD_TIERS.some((t) => t.id === prev)
                            ? prev
                            : 'standard'
                        );
                      }
                    }}
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  >
                    {TOUR_PACKAGES.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title} ({p.durationLabel})
                      </option>
                    ))}
                  </select>
                </label>

                {hasManaliTiers ? (
                  <div className="flex flex-col gap-2.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Preferred Hotel &amp; Stay Tier
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {MANALI_STAY_TIERS.map((tier) => {
                        const checked = selectedManaliTier.id === tier.id;
                        return (
                          <label
                            key={tier.id}
                            className={`cursor-pointer rounded-lg p-4 flex items-start gap-3 transition-colors ${
                              checked
                                ? 'border-2 border-light-primary bg-light-surface-container-lowest'
                                : 'border border-light-outline-variant bg-light-surface-container-low/50 hover:border-light-primary'
                            }`}
                          >
                            <input
                              type="radio"
                              name="stay-tier"
                              value={tier.id}
                              checked={checked}
                              onChange={() => setStayTier(tier.id)}
                              className="mt-1 accent-light-primary"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-label text-[14px] font-semibold text-light-on-surface">
                                  {tier.label}
                                  {tier.popular ? ' · Popular' : ''}
                                </span>
                                <span className="font-label text-[12px] font-semibold text-light-primary tabular-nums shrink-0">
                                  {formatINR(tier.pricePerCouple)}
                                </span>
                              </div>
                              <p className="font-body text-[12px] text-light-on-surface-variant mt-0.5 leading-relaxed">
                                {tier.hotels}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Preferred Hotel &amp; Stay Tier
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {STANDARD_TIERS.map((tier) => {
                        const checked = selectedStandardTier.id === tier.id;
                        const tierUnitPrice = Math.round(
                          pkg.price * tier.multiplier
                        );
                        return (
                          <label
                            key={tier.id}
                            className={`cursor-pointer rounded-lg p-4 flex items-start gap-3 transition-colors ${
                              checked
                                ? 'border-2 border-light-primary bg-light-surface-container-lowest'
                                : 'border border-light-outline-variant bg-light-surface-container-low/50 hover:border-light-primary'
                            }`}
                          >
                            <input
                              type="radio"
                              name="stay-tier"
                              value={tier.id}
                              checked={checked}
                              onChange={() => setStayTier(tier.id)}
                              className="mt-1 accent-light-primary"
                            />
                            <div className="flex-1 min-w-0">
                              <span className="block font-label text-[14px] font-semibold text-light-on-surface">
                                {tier.label}
                              </span>
                              <span className="block font-label text-[12px] font-semibold text-light-primary tabular-nums mt-0.5">
                                {formatINR(tierUnitPrice)} / person
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Preferred Departure Date
                    </span>
                    <input
                      type="date"
                      value={departureDate}
                      min={todayIso}
                      onChange={(e) => setDepartureDate(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface tabular-nums focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Boarding / Pickup City
                    </span>
                    <select
                      value={boardingCity}
                      onChange={(e) => setBoardingCity(e.target.value)}
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    >
                      {BOARDING_CITY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Traveler Steppers */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                  <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low/50 px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <span className="block font-label text-[14px] font-semibold text-light-on-surface">
                        {pkg.unitLabel}
                      </span>
                      <span className="block font-body text-[12px] text-light-on-surface-variant">
                        {pkg.unitSub}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setUnits((u) => Math.max(1, u - 1))}
                        aria-label="Decrease traveler count"
                        className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-headline text-[18px] font-semibold text-light-on-surface tabular-nums">
                        {units}
                      </span>
                      <button
                        type="button"
                        onClick={() => setUnits((u) => Math.min(25, u + 1))}
                        aria-label="Increase traveler count"
                        className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="rounded-lg border border-light-outline-variant bg-light-surface-container-low/50 px-4 py-3 flex items-center justify-between gap-3">
                    <div>
                      <span className="block font-label text-[14px] font-semibold text-light-on-surface">
                        Children (5–11 yrs)
                      </span>
                      <span className="block font-body text-[12px] text-light-on-surface-variant">
                        Extra mattress / bed if needed
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setChildren((c) => Math.max(0, c - 1))}
                        aria-label="Decrease children"
                        className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-headline text-[18px] font-semibold text-light-on-surface tabular-nums">
                        {children}
                      </span>
                      <button
                        type="button"
                        onClick={() => setChildren((c) => Math.min(10, c + 1))}
                        aria-label="Increase children"
                        className="w-9 h-9 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:bg-light-surface-container flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Step 2: Lead Traveler Details */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-5">
                <div className="border-b border-light-outline-variant pb-4">
                  <p className="font-label text-[12px] font-semibold text-light-secondary">
                    Step 2 of 3
                  </p>
                  <h2 className="font-headline text-[22px] font-semibold text-light-on-surface mt-0.5">
                    Lead Traveler &amp; Contact Details
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      required
                      value={travelerName}
                      onChange={(e) => setTravelerName(e.target.value)}
                      placeholder="e.g., Aarav Sharma"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      WhatsApp Number *
                    </span>
                    <div className="relative flex items-center">
                      <Phone
                        className="w-4 h-4 text-light-on-surface-variant absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="tel"
                        required
                        value={travelerPhone}
                        onChange={(e) => setTravelerPhone(e.target.value)}
                        placeholder="+91 98765 43210"
                        inputMode="tel"
                        className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-4 py-3 font-body text-[15px] text-light-on-surface tabular-nums placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                      />
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Email Address *
                    </span>
                    <input
                      type="email"
                      required
                      value={travelerEmail}
                      onChange={(e) => setTravelerEmail(e.target.value)}
                      placeholder="name@gmail.com"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      Home City
                    </span>
                    <input
                      type="text"
                      value={travelerCity}
                      onChange={(e) => setTravelerCity(e.target.value)}
                      placeholder="e.g., Nagpur, Maharashtra"
                      className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                    />
                  </label>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    Special Preferences (Optional)
                  </span>
                  <div className="flex flex-wrap gap-3">
                    {PREFERENCES.map((pref) => {
                      const checked = selectedPrefs.includes(pref);
                      return (
                        <label
                          key={pref}
                          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full border cursor-pointer transition-colors ${
                            checked
                              ? 'border-light-primary bg-light-primary-container/50'
                              : 'border-light-outline-variant bg-light-surface-container-low/60'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() =>
                              toggleItem(pref, selectedPrefs, setSelectedPrefs)
                            }
                            className="accent-light-primary"
                          />
                          <span className="font-body text-[13px] text-light-on-surface">
                            {pref}
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Optional Experiences & Add-Ons */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-4">
                <div>
                  <p className="font-label text-[12px] font-semibold text-light-secondary">
                    Customize Your Trip
                  </p>
                  <h2 className="font-headline text-[22px] font-semibold text-light-on-surface mt-0.5">
                    Optional Experiences &amp; Add-Ons
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ADDONS.map((addon) => {
                    const checked = selectedAddons.includes(addon.label);
                    return (
                      <label
                        key={addon.id}
                        className={`cursor-pointer rounded-lg p-4 flex items-start gap-3 transition-colors ${
                          checked
                            ? 'border-2 border-light-primary bg-light-surface-container-lowest'
                            : 'border border-light-outline-variant bg-light-surface-container-low/40 hover:border-light-primary'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            toggleItem(
                              addon.label,
                              selectedAddons,
                              setSelectedAddons
                            )
                          }
                          className="mt-1 accent-light-primary"
                        />
                        <div className="flex-1">
                          <span className="block font-label text-[14px] font-semibold text-light-on-surface">
                            {addon.title}
                          </span>
                          <p className="font-body text-[12px] text-light-on-surface-variant mt-0.5">
                            {addon.desc}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Step 3: Additional Notes & Confirmation */}
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 sm:p-8 flex flex-col gap-5">
                <div className="border-b border-light-outline-variant pb-4">
                  <p className="font-label text-[12px] font-semibold text-light-secondary">
                    Step 3 of 3
                  </p>
                  <h2 className="font-headline text-[22px] font-semibold text-light-on-surface mt-0.5">
                    Additional Notes &amp; Contact Preference
                  </h2>
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    Custom Requests or Questions (Optional)
                  </span>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share any specific train/flight timings, room preferences, or custom stopovers..."
                    className="w-full rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:outline-none focus:ring-1 focus:ring-light-primary"
                  />
                </label>

                <div className="flex flex-col gap-2">
                  <span className="font-label text-[14px] font-semibold text-light-on-surface">
                    Preferred Contact Channel
                  </span>
                  <div className="inline-flex self-start items-center gap-2.5 rounded-lg border border-light-primary bg-light-surface-container-lowest px-4 py-3">
                    <MessageCircle
                      className="w-5 h-5 text-whatsapp"
                      aria-hidden="true"
                    />
                    <span className="font-label text-[14px] font-semibold text-light-on-surface">
                      WhatsApp ({BRAND_CONTACT.phoneDisplay})
                    </span>
                  </div>
                </div>

                <label className="inline-flex items-start gap-2.5 pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-1 accent-light-primary"
                  />
                  <span className="font-body text-[13px] text-light-on-surface">
                    I confirm these trip details are accurate and would like Traveyto to share the itinerary and availability.
                  </span>
                </label>
              </div>
            </div>

            {/* Right Column: Sticky Order Summary */}
            <aside className="lg:col-span-5 xl:col-span-4 lg:sticky lg:top-24 flex flex-col gap-5">
              <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden shadow-sm">
                <div className="relative aspect-[16/9] bg-light-surface-container">
                  <SafeImage
                    src={pkg.image}
                    alt={pkg.title}
                    fallbackLabel={pkg.shortTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-light-scrim/75 via-light-scrim/20 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4">
                    <span className="block font-label text-[12px] font-semibold text-accent tabular-nums">
                      {pkg.durationLabel}
                    </span>
                    <h3 className="font-headline text-[19px] font-semibold text-light-on-primary leading-snug">
                      {pkg.title}
                    </h3>
                  </div>
                </div>

                <div className="p-6 flex flex-col gap-5">
                  <div className="flex flex-col gap-2.5 pb-4 border-b border-light-outline-variant font-body text-[13px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-light-on-surface-variant">Stay Tier</span>
                      <span className="font-label text-[14px] font-semibold text-light-on-surface">
                        {tierLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-light-on-surface-variant">Departure</span>
                      <span className="font-label text-[14px] font-semibold text-light-on-surface tabular-nums">
                        {formattedDate}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-light-on-surface-variant">Boarding City</span>
                      <span className="font-label text-[14px] font-semibold text-light-on-surface text-right">
                        {boardingCity.split(' (')[0]}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-light-on-surface-variant">Travelers</span>
                      <span className="font-label text-[14px] font-semibold text-light-on-surface tabular-nums text-right">
                        {travelersText}
                      </span>
                    </div>
                    <div className="flex items-start justify-between gap-2 pt-2 border-t border-light-outline-variant/60">
                      <div className="flex flex-col">
                        <span className="text-light-on-surface-variant">
                          Estimated Base Total
                        </span>
                        {(children > 0 || selectedAddons.length > 0) && (
                          <span className="text-[11px] text-light-on-surface-variant/80">
                            Children &amp; add-ons quoted on WhatsApp
                          </span>
                        )}
                      </div>
                      <span className="font-headline text-[20px] font-bold text-light-primary tabular-nums shrink-0">
                        {formatINR(estimatedTotal)}
                      </span>
                    </div>
                    {selectedAddons.length > 0 && (
                      <div className="flex flex-col gap-1 pt-1">
                        <span className="text-light-on-surface-variant">
                          Selected Experiences
                        </span>
                        <span className="font-label text-[12px] font-semibold text-light-primary">
                          {selectedAddons.join(' · ')}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-1">
                    <span className="font-label text-[13px] font-semibold text-light-primary">
                      Custom Quote &amp; Availability
                    </span>
                    <p className="font-body text-[12px] text-light-on-surface-variant leading-relaxed">
                      No payment required now. Our trip desk will confirm room availability and share your final quote on WhatsApp.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    {submitError && (
                      <p
                        role="alert"
                        className="rounded-lg bg-light-error/10 border border-light-error/30 px-3.5 py-2.5 font-body text-[12px] text-light-error"
                      >
                        {submitError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-accent text-on-accent font-label text-[14px] font-semibold hover:opacity-95 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed transition-all cursor-pointer"
                    >
                      <Send className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isSubmitting
                          ? 'Saving Request...'
                          : 'Submit Booking Request'}
                      </span>
                    </button>

                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-light-surface-container-low border border-light-outline-variant text-light-primary font-label text-[14px] font-semibold hover:bg-light-surface-container transition-colors"
                    >
                      <MessageCircle
                        className="w-4 h-4 text-whatsapp shrink-0"
                        aria-hidden="true"
                      />
                      <span>Send Details on WhatsApp</span>
                    </a>
                  </div>

                  <div className="pt-3 border-t border-light-outline-variant flex flex-col gap-2 font-body text-[12px] text-light-on-surface-variant">
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        className="w-4 h-4 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span>Personalized itinerary within 30 mins</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Headphones
                        className="w-4 h-4 text-light-primary shrink-0"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">
                        24/7 Trip Desk: {BRAND_CONTACT.phoneDisplay}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </form>

          {/* Saved Enquiries History */}
          {savedBookings.length > 0 && (
            <div className="mt-12 bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6">
              <h2 className="font-headline text-[20px] font-semibold text-light-on-surface mb-4">
                Your Recent Booking Requests
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-body text-[13px]">
                  <thead>
                    <tr className="border-b border-light-outline-variant text-light-on-surface-variant font-label text-[12px]">
                      <th className="py-2.5 pr-4">Reference</th>
                      <th className="py-2.5 pr-4">Package</th>
                      <th className="py-2.5 pr-4">Departure</th>
                      <th className="py-2.5 pr-4">Travelers</th>
                      <th className="py-2.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {savedBookings.map((b) => (
                      <tr
                        key={b.ref}
                        className="border-b border-light-outline-variant/60 last:border-b-0"
                      >
                        <td className="py-3 pr-4 font-label font-semibold text-light-primary tabular-nums whitespace-nowrap">
                          {b.ref}
                        </td>
                        <td className="py-3 pr-4 text-light-on-surface">
                          {b.packageTitle}
                        </td>
                        <td className="py-3 pr-4 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                          {b.departureDate}
                        </td>
                        <td className="py-3 pr-4 text-light-on-surface-variant tabular-nums">
                          {b.travelersText}
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <a
                              href={b.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-label text-[12px] font-semibold text-whatsapp hover:underline"
                            >
                              WhatsApp
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteSaved(b.ref)}
                              aria-label={`Remove booking request ${b.ref}`}
                              className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Confirmation Modal */}
      {confirmation && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
          <div
            onClick={() => setConfirmation(null)}
            className="fixed inset-0 bg-light-scrim/55 backdrop-blur-xs animate-fade-in"
          />
          <div className="relative z-10 rounded-xl bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant p-6 sm:p-8 w-full max-w-lg shadow-2xl flex flex-col gap-5 animate-fade-in">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-label text-[12px] font-semibold text-light-secondary">
                    Booking Request Created
                  </p>
                  <h2
                    id="confirm-modal-title"
                    className="font-headline text-[22px] font-semibold text-light-on-surface tabular-nums"
                  >
                    Ref: {confirmation.ref}
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                aria-label="Close confirmation"
                className="w-9 h-9 rounded-full bg-light-surface-container-low text-light-on-surface flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
              Your trip enquiry has been saved. Tap below to send your details directly to Traveyto’s trip desk on WhatsApp ({BRAND_CONTACT.phoneDisplay}) for availability and a custom quote.
            </p>

            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-4 flex flex-col gap-2 font-body text-[13px]">
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Package</span>
                <span className="font-label font-semibold text-light-on-surface text-right">
                  {confirmation.packageTitle}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Departure</span>
                <span className="font-label font-semibold text-light-on-surface tabular-nums">
                  {confirmation.departureDate}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-light-on-surface-variant">Travelers</span>
                <span className="font-label font-semibold text-light-on-surface tabular-nums">
                  {confirmation.travelersText}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <a
                href={confirmation.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-whatsapp text-on-whatsapp font-label text-[14px] font-semibold hover:opacity-95"
              >
                <MessageCircle className="w-4 h-4" aria-hidden="true" />
                <span>Send Request on WhatsApp</span>
              </a>
              <button
                type="button"
                onClick={() => setConfirmation(null)}
                className="px-5 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-[14px] font-semibold hover:bg-light-surface-container-low cursor-pointer"
              >
                Back to Form
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
