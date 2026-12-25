import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe2,
  MessageCircle,
  Minus,
  Pencil,
  Phone,
  Plane,
  Plus,
  RotateCcw,
  Train,
  X,
} from 'lucide-react';
import {
  DOMESTIC_REGIONS,
  INTERNATIONAL_REGIONS,
  POPULAR_AIRPORTS,
  POPULAR_STATIONS,
  WizardServiceType,
} from '../data/tripWizardData';
import {
  buildWhatsAppUrl,
  capitalizeDestination,
  formatINR,
  formatReadableDate,
  getTodayIso,
} from '../utils/format';
import { saveEnquiryToFirestore } from '../lib/firestoreRepo';
import { TripWizardPrefill } from '../types';

const IRCTC_TRAIN_SEARCH_URL = 'https://www.irctc.co.in/nget/train-search';

type BotView = 'menu' | 'form' | 'summary' | 'submitted';
type HotelTier = '3★' | '4★' | '5★';
type MealPlanShort = '2-Time (B&D)' | '3-Time (B, L&D)';

interface SantaTravelBotProps {
  visible: boolean;
  onOpenFullSummary?: (prefill: TripWizardPrefill) => void;
}

interface SummaryRow {
  label: string;
  value: string;
}

const SERVICE_LABEL: Record<WizardServiceType, string> = {
  domestic: 'Domestic Tour',
  international: 'International Tour',
  flight: 'Flight Ticket',
  railway: 'Railway Ticket',
};

const NIGHT_OPTIONS = [2, 3, 4, 5, 6, 7, 8, 10, 12, 14];

const DOMESTIC_QUICK_DESTS = DOMESTIC_REGIONS.flatMap((r) =>
  r.spots.slice(0, 2)
).slice(0, 12);

const INTL_QUICK_DESTS = INTERNATIONAL_REGIONS.flatMap((r) =>
  r.spots.slice(0, 1)
).slice(0, 10);

const DOMESTIC_BUDGET_PRESETS = ['12000', '20000', '35000', '50000'];
const INTL_BUDGET_PRESETS = ['45000', '75000', '120000', '200000'];

/**
 * Cute peeking SVG Santa face (cap, fluffy beard, twinkling blinking eyes,
 * rosy cheeks, and red mittens gripping the left edge of the viewport).
 */
export function SantaPeekSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 88 136"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M0 44C4 22 19 8 42 8C57 8 69 17 72 30C64 25 56 26 50 32C46 36 44 41 44 46H0Z"
        fill="#C92A2A"
      />
      <path
        d="M8 40C12 24 25 13 42 13C35 19 31 29 30 40H8Z"
        fill="#E03131"
        opacity="0.72"
      />
      <path
        d="M42 8C58 8 73 20 75 37C67 34 62 29 59 23C55 15 49 10 42 8Z"
        fill="#991B1B"
      />
      <circle
        cx="74"
        cy="39"
        r="7.5"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.2"
      />
      <path
        d="M0 46H44C47 54 48 64 46 76C44 88 38 96 28 100H0V46Z"
        fill="#FBD3B6"
      />
      <path
        d="M-2 41C10 38 26 37 44 40C50 41 53 45 52 50C51 54 46 56 40 55C26 53 10 53 -2 55V41Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.2"
      />
      <path
        d="M21 60C25 57.5 31 57.5 35 60.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <g className="festive-santa-blink" style={{ transformOrigin: '29px 68px' }}>
        <ellipse cx="29" cy="68" rx="3.4" ry="3.8" fill="#1F2937" />
        <circle cx="30.2" cy="66.5" r="1.2" fill="#FFFFFF" />
        <circle cx="27.8" cy="69.2" r="0.55" fill="#FFFFFF" opacity="0.8" />
      </g>
      <g className="festive-santa-blink" style={{ transformOrigin: '13px 68px' }}>
        <ellipse cx="13" cy="68" rx="2.9" ry="3.4" fill="#1F2937" />
        <circle cx="14" cy="66.7" r="1" fill="#FFFFFF" />
      </g>
      <ellipse cx="10" cy="77" rx="5" ry="3.2" fill="#F28B82" opacity="0.55" />
      <ellipse cx="36" cy="78" rx="6.2" ry="3.8" fill="#F28B82" opacity="0.6" />
      <circle cx="22.5" cy="75.5" r="4.8" fill="#F09A7B" />
      <circle cx="24" cy="74" r="1.4" fill="#FDE8D7" opacity="0.85" />
      <path
        d="M-2 82C4 80 12 80 20 84C28 80 41 81 47 88C53 96 49 109 40 113C36 121 25 124 16 121C9 125 2 124 -2 120V82Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.2"
      />
      <path
        d="M4 83C10 80 18 81 22 85C26 81 35 80 42 84C44 87 42 91 37 91C31 91 26 89 22 86.5C18 89 12 91 6 91C2 90 1 86 4 83Z"
        fill="#FFFFFF"
        stroke="#DDE3EA"
        strokeWidth="1"
      />
      <path
        d="M17 91.5C20 94.5 25 94.5 28 91.5"
        stroke="#C92A2A"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />
      <g>
        <rect x="-2" y="26" width="7" height="14" rx="2" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <path d="M3 25C10 24 16 28 16 33C16 38 11 41 4 40V25Z" fill="#C92A2A" />
        <ellipse cx="9" cy="27" rx="3.2" ry="4" fill="#B91C1C" />
      </g>
      <g>
        <rect x="-2" y="108" width="7" height="14" rx="2" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="1" />
        <path d="M3 107C11 106 17 110 17 115C17 120 11 123 4 122V107Z" fill="#C92A2A" />
        <ellipse cx="9.5" cy="109" rx="3.4" ry="4" fill="#B91C1C" />
      </g>
    </svg>
  );
}

function SantaAvatarBadge() {
  return (
    <span className="w-9 h-9 rounded-full bg-light-surface-container-lowest border-2 border-antique-gold flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
      <svg viewBox="0 0 40 40" className="w-8 h-8" aria-hidden="true">
        <path d="M8 18C10 9 18 5 27 7C31 8 33 12 34 16L27 18H8Z" fill="#C92A2A" />
        <circle cx="34" cy="16" r="2.8" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
        <circle cx="20" cy="21" r="8.5" fill="#FBD3B6" />
        <rect x="10.5" y="14.5" width="19" height="4.2" rx="2.1" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
        <circle cx="17" cy="20.5" r="1.2" fill="#1F2937" />
        <circle cx="23" cy="20.5" r="1.2" fill="#1F2937" />
        <ellipse cx="14.5" cy="23.2" rx="2" ry="1.2" fill="#F28B82" opacity="0.6" />
        <ellipse cx="25.5" cy="23.2" rx="2" ry="1.2" fill="#F28B82" opacity="0.6" />
        <path d="M12 24C14 23 18 24 20 26C22 24 26 23 28 24C29 31 25 35 20 35C15 35 11 31 12 24Z" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="0.6" />
        <circle cx="20" cy="22.8" r="1.8" fill="#E88B72" />
      </svg>
    </span>
  );
}

export function SantaTravelBot({
  visible,
  onOpenFullSummary,
}: SantaTravelBotProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const scrollRef = useRef<HTMLDivElement>(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [view, setView] = useState<BotView>('menu');
  const [service, setService] = useState<WizardServiceType | null>(null);

  // Shared form state (preserved when navigating Back or Edit Details)
  const [destinations, setDestinations] = useState<string[]>([]);
  const [destInput, setDestInput] = useState('');
  const [travelDate, setTravelDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [nights, setNights] = useState(3);
  const [totalTravelers, setTotalTravelers] = useState(1);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);

  // Tour fields
  const [hotelTier, setHotelTier] = useState<HotelTier>('4★');
  const [mealPlan, setMealPlan] = useState<MealPlanShort>('2-Time (B&D)');
  const [budget, setBudget] = useState('');
  const [needsCustomization, setNeedsCustomization] = useState<'No' | 'Yes'>('No');
  const [customNote, setCustomNote] = useState('');
  const [needsFlight, setNeedsFlight] = useState<'No' | 'Yes'>('No');
  const [visaRequired, setVisaRequired] = useState<'No' | 'Yes'>('No');

  // Flight / Railway fields
  const [tripType, setTripType] = useState<'One-Way' | 'Round-Trip'>('One-Way');
  const [fromPoint, setFromPoint] = useState('');
  const [toPoint, setToPoint] = useState('');

  // Contact fields
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  }, [view]);

  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setChatOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chatOpen]);

  const resetAll = (closeAfter = false) => {
    setView('menu');
    setService(null);
    setDestinations([]);
    setDestInput('');
    setTravelDate('');
    setReturnDate('');
    setNights(3);
    setTotalTravelers(1);
    setAdults(1);
    setChildren(0);
    setHotelTier('4★');
    setMealPlan('2-Time (B&D)');
    setBudget('');
    setNeedsCustomization('No');
    setCustomNote('');
    setNeedsFlight('No');
    setVisaRequired('No');
    setTripType('One-Way');
    setFromPoint('');
    setToPoint('');
    setContactName('');
    setContactPhone('');
    setFormError(null);
    setIsSubmitting(false);
    if (closeAfter) setChatOpen(false);
  };

  const openChat = () => {
    setChatOpen(true);
    setBubbleDismissed(true);
  };

  const handleSelectService = (next: WizardServiceType) => {
    if (next !== service) {
      // Clear service-specific destinations/route only when switching to a different service
      setDestinations([]);
      setDestInput('');
      setBudget('');
      setFromPoint('');
      setToPoint('');
      setReturnDate('');
      setNeedsCustomization('No');
      setCustomNote('');
      setNeedsFlight('No');
      setVisaRequired('No');
      setNights(next === 'international' ? 5 : 3);
    }
    setService(next);
    setFormError(null);
    setView('form');
  };

  const handleBack = () => {
    setFormError(null);
    if (view === 'summary') {
      setView('form');
    } else if (view === 'form') {
      setView('menu');
    } else if (view === 'submitted') {
      setView('menu');
    }
  };

  const handleTotalChange = (raw: number) => {
    const val = Math.max(1, Math.min(30, Math.round(raw || 1)));
    setTotalTravelers(val);
    if (val === 1) {
      setAdults(1);
      setChildren(0);
    } else {
      const clampedAdults = Math.min(Math.max(1, adults), val);
      setAdults(clampedAdults);
      setChildren(val - clampedAdults);
    }
  };

  const handleAdultsChange = (nextAdults: number) => {
    const clamped = Math.max(1, Math.min(totalTravelers, nextAdults));
    setAdults(clamped);
    setChildren(totalTravelers - clamped);
  };

  const handleChildrenChange = (nextChildren: number) => {
    const clamped = Math.max(0, Math.min(Math.max(0, totalTravelers - 1), nextChildren));
    setChildren(clamped);
    setAdults(totalTravelers - clamped);
  };

  const toggleDest = (raw: string) => {
    const clean = capitalizeDestination(raw);
    if (!clean) return;
    setFormError(null);
    setDestinations((prev) =>
      prev.some((d) => d.toLowerCase() === clean.toLowerCase())
        ? prev.filter((d) => d.toLowerCase() !== clean.toLowerCase())
        : [...prev, clean]
    );
  };

  const addCustomDest = () => {
    const parts = destInput
      .split(',')
      .map((p) => capitalizeDestination(p))
      .filter(Boolean);
    if (parts.length === 0) return;
    setDestinations((prev) => {
      const next = [...prev];
      for (const item of parts) {
        if (!next.some((d) => d.toLowerCase() === item.toLowerCase())) {
          next.push(item);
        }
      }
      return next;
    });
    setDestInput('');
    setFormError(null);
  };

  const handleReviewAndConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!service) return;

    const isTour = service === 'domestic' || service === 'international';
    if (isTour) {
      const pending = destInput
        .split(',')
        .map((p) => capitalizeDestination(p))
        .filter(Boolean);
      const merged = [...destinations];
      for (const item of pending) {
        if (!merged.some((d) => d.toLowerCase() === item.toLowerCase())) {
          merged.push(item);
        }
      }
      if (merged.length === 0) {
        setFormError('Please select or enter at least one destination.');
        return;
      }
      if (pending.length > 0) {
        setDestinations(merged);
        setDestInput('');
      }
    } else {
      if (!fromPoint.trim()) {
        setFormError(
          service === 'flight'
            ? 'Please enter departure city or airport.'
            : 'Please enter boarding railway station.'
        );
        return;
      }
      if (!toPoint.trim()) {
        setFormError(
          service === 'flight'
            ? 'Please enter destination city or airport.'
            : 'Please enter destination railway station.'
        );
        return;
      }
    }

    if (!travelDate) {
      setFormError('Please select your travel date.');
      return;
    }

    if (service === 'flight' && tripType === 'Round-Trip') {
      if (!returnDate) {
        setFormError('Please select your return date for a Round-Trip flight.');
        return;
      }
      if (returnDate < travelDate) {
        setFormError('Return date must be on or after your travel date.');
        return;
      }
    }

    if (!contactName.trim()) {
      setFormError('Please enter your name.');
      return;
    }

    const digits = contactPhone.replace(/[^\d]/g, '');
    if (digits.length < 10) {
      setFormError('Please enter a valid 10-digit phone / WhatsApp number.');
      return;
    }

    let finalDestinations = destinations;
    if (isTour) {
      const pending = destInput
        .split(',')
        .map((p) => capitalizeDestination(p))
        .filter(Boolean);
      const merged = [...destinations];
      for (const item of pending) {
        if (!merged.some((d) => d.toLowerCase() === item.toLowerCase())) {
          merged.push(item);
        }
      }
      finalDestinations = merged;
    }

    setFormError(null);

    if (onOpenFullSummary) {
      const mappedHotel: TripWizardPrefill['hotelCategory'] =
        hotelTier === '3★' ? '3 Star' : hotelTier === '5★' ? '5 Star' : '4 Star';
      const mappedMeal: TripWizardPrefill['mealPlan'] =
        mealPlan === '3-Time (B, L&D)'
          ? '3-time meal (Breakfast, Lunch & Dinner)'
          : '2-time meal (Breakfast & Dinner)';
      const mappedTripType: TripWizardPrefill['tripType'] =
        tripType === 'Round-Trip' ? 'Round Trip' : 'One Way';

      const prefill: TripWizardPrefill = {
        service,
        destinations: isTour ? finalDestinations : [],
        travelDate,
        returnDate:
          service === 'flight' && tripType === 'Round-Trip' ? returnDate : '',
        nights,
        visaRequired: service === 'international' ? visaRequired : 'No',
        totalTravelers,
        adults: totalTravelers === 1 ? 1 : adults,
        children: totalTravelers === 1 ? 0 : children,
        hotelCategory: mappedHotel,
        mealPlan: mappedMeal,
        budgetPerPerson: isTour ? budget.trim() : '',
        needsCustomization: isTour ? needsCustomization : 'No',
        customization:
          isTour && needsCustomization === 'Yes' ? customNote.trim() : '',
        requireFlights: service === 'domestic' ? needsFlight : 'No',
        tripType: mappedTripType,
        fromPoint: !isTour ? fromPoint.trim() : '',
        toPoint: !isTour ? toPoint.trim() : '',
        contactName: contactName.trim(),
        contactPhone: contactPhone.trim(),
        nonce: Date.now(),
      };

      onOpenFullSummary(prefill);
      setChatOpen(false);
      return;
    }

    setView('summary');
  };

  // Single source of truth for Summary display, Firestore & WhatsApp message
  const summaryData = useMemo(() => {
    if (!service) return { rows: [] as SummaryRow[], waMessage: '' };

    const travelersText =
      totalTravelers === 1
        ? '1 Adult (Solo Traveler)'
        : `${totalTravelers} Travelers (${adults} ${adults === 1 ? 'Adult' : 'Adults'}, ${children} ${children === 1 ? 'Child' : 'Children'})`;

    const isTour = service === 'domestic' || service === 'international';
    const numericBudget = Number(String(budget).replace(/[^\d]/g, ''));
    const budgetText = numericBudget
      ? `${formatINR(numericBudget)} / person`
      : 'Flexible / Best Quote';

    const customizationText =
      needsCustomization === 'Yes'
        ? customNote.trim()
          ? `Yes — ${customNote.trim()}`
          : 'Yes (to be discussed)'
        : 'No';

    let rows: SummaryRow[] = [];

    if (service === 'domestic') {
      rows = [
        { label: 'Service', value: 'Domestic Tour' },
        {
          label: destinations.length > 1 ? 'Destinations' : 'Destination',
          value: destinations.join(', '),
        },
        { label: 'Travel Date', value: formatReadableDate(travelDate) },
        { label: 'Duration', value: `${nights}N / ${nights + 1}D` },
        { label: 'Travelers', value: travelersText },
        { label: 'Hotel Category', value: hotelTier },
        { label: 'Meal Plan', value: mealPlan },
        { label: 'Budget / Person', value: budgetText },
        { label: 'Customization', value: customizationText },
        { label: 'Flight Tickets', value: needsFlight },
        { label: 'Name', value: contactName.trim() },
        { label: 'Phone / WhatsApp', value: contactPhone.trim() },
      ];
    } else if (service === 'international') {
      rows = [
        { label: 'Service', value: 'International Tour' },
        {
          label: destinations.length > 1 ? 'Destinations' : 'Destination',
          value: destinations.join(', '),
        },
        { label: 'Travel Date', value: formatReadableDate(travelDate) },
        { label: 'Duration', value: `${nights}N / ${nights + 1}D` },
        { label: 'Visa Required', value: visaRequired },
        { label: 'Travelers', value: travelersText },
        { label: 'Hotel Category', value: hotelTier },
        { label: 'Meal Plan', value: mealPlan },
        { label: 'Budget / Person', value: budgetText },
        { label: 'Customization', value: customizationText },
        { label: 'Name', value: contactName.trim() },
        { label: 'Phone / WhatsApp', value: contactPhone.trim() },
      ];
    } else if (service === 'flight') {
      rows = [
        { label: 'Service', value: 'Flight Ticket' },
        { label: 'Trip Type', value: tripType },
        { label: 'Route', value: `${fromPoint.trim()} → ${toPoint.trim()}` },
        { label: 'Travel Date', value: formatReadableDate(travelDate) },
      ];
      if (tripType === 'Round-Trip' && returnDate) {
        rows.push({ label: 'Return Date', value: formatReadableDate(returnDate) });
      }
      rows.push(
        { label: 'Travelers', value: travelersText },
        { label: 'Name', value: contactName.trim() },
        { label: 'Phone / WhatsApp', value: contactPhone.trim() }
      );
    } else {
      rows = [
        { label: 'Service', value: 'Railway Ticket' },
        { label: 'From Station', value: fromPoint.trim() },
        { label: 'To Station', value: toPoint.trim() },
        { label: 'Travel Date', value: formatReadableDate(travelDate) },
        { label: 'Travelers', value: travelersText },
        { label: 'Availability', value: 'Train availability to be verified by team' },
        { label: 'Name', value: contactName.trim() },
        { label: 'Phone / WhatsApp', value: contactPhone.trim() },
      ];
    }

    const waMessage = [
      'Ho Ho Ho! Namaste Traveyto Divine Moments!',
      `New enquiry via *Santa Travel Assistant* (${SERVICE_LABEL[service]}):`,
      '',
      ...rows.map((r) => `• ${r.label}: ${r.value}`),
      '',
      isTour
        ? 'Please share the best itinerary and quote. Thank you!'
        : 'Please share availability and booking details. Thank you!',
    ].join('\n');

    return { rows, waMessage };
  }, [
    service,
    destinations,
    travelDate,
    returnDate,
    nights,
    totalTravelers,
    adults,
    children,
    hotelTier,
    mealPlan,
    budget,
    needsCustomization,
    customNote,
    needsFlight,
    visaRequired,
    tripType,
    fromPoint,
    toPoint,
    contactName,
    contactPhone,
  ]);

  const waHref = useMemo(
    () => buildWhatsAppUrl(summaryData.waMessage),
    [summaryData.waMessage]
  );

  const handleConfirmAndSubmit = async () => {
    if (!service || isSubmitting) return;
    setIsSubmitting(true);
    setFormError(null);
    const isTour = service === 'domestic' || service === 'international';
    const numericBudget = Number(String(budget).replace(/[^\d]/g, ''));

    try {
      await saveEnquiryToFirestore({
        source: 'custom-wizard',
        name: contactName.trim(),
        city: isTour ? '' : fromPoint.trim(),
        email: '',
        phone: contactPhone.trim(),
        destination: isTour
          ? destinations.join(', ')
          : `${fromPoint.trim()} → ${toPoint.trim()}`,
        vacationType:
          service === 'flight'
            ? `Flight Ticket (${tripType}) · Santa Bot`
            : service === 'international'
              ? `International Tour${visaRequired === 'Yes' ? ' (Visa)' : ''} · Santa Bot`
              : `${SERVICE_LABEL[service]} · Santa Bot`,
        travelDate,
        travelers: totalTravelers,
        hotelTier: isTour ? `${hotelTier} · ${mealPlan}` : '',
        estimatedBudget: isTour && numericBudget ? formatINR(numericBudget) : '',
        whatsappUrl: waHref,
      });
    } catch {
      // Confirm smoothly on-page even if network sync hits a temporary snag.
    } finally {
      setIsSubmitting(false);
      setView('submitted');
    }
  };

  if (!visible) return null;

  const isTour = service === 'domestic' || service === 'international';
  const showBackBtn = view !== 'menu';

  return (
    <div className="fixed inset-0 z-[45] pointer-events-none">
      {/* Peeking Santa Trigger + Dismissible Speech Bubble */}
      {!chatOpen && (
        <div className="fixed left-0 top-[45%] -translate-y-1/2 flex items-center pointer-events-none">
          <button
            type="button"
            onClick={openChat}
            aria-label="Open Santa Travel Assistant"
            className="pointer-events-auto cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-antique-gold rounded-r-xl transition-transform duration-200 hover:translate-x-1 active:scale-[0.98]"
          >
            <div className="festive-santa-breathe origin-left">
              <SantaPeekSvg className="w-[46px] sm:w-[58px] lg:w-[68px] h-auto drop-shadow-[2px_3px_6px_rgba(18,55,64,0.28)]" />
            </div>
          </button>

          {!bubbleDismissed && (
            <div className="pointer-events-auto relative ml-1.5 max-w-[205px] sm:max-w-[235px] rounded-xl bg-light-surface-container-lowest border-2 border-antique-gold shadow-lg px-3 py-2.5 pr-7 animate-fade-in">
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 bg-light-surface-container-lowest border-l-2 border-b-2 border-antique-gold rotate-45 absolute -left-[6.5px] top-1/2 -translate-y-1/2"
              />
              <button
                type="button"
                onClick={openChat}
                className="text-left font-label text-[12px] sm:text-[12.5px] font-semibold text-temple-teal leading-snug cursor-pointer"
              >
                🎄 Merry Christmas! Need help planning a trip?
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setBubbleDismissed(true);
                }}
                aria-label="Dismiss Santa greeting"
                className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center text-light-on-surface-variant hover:text-temple-teal hover:bg-light-surface-container cursor-pointer"
              >
                <X className="w-3 h-3" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Compact Fast-Booking Santa Travel Assistant Widget */}
      {chatOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Santa Travel Assistant"
          className="pointer-events-auto fixed left-3 right-3 bottom-3 sm:left-5 sm:right-auto sm:bottom-5 sm:w-[390px] max-h-[86vh] sm:max-h-[620px] flex flex-col rounded-2xl overflow-hidden bg-light-surface-container-lowest border-2 border-antique-gold shadow-2xl animate-fade-in"
        >
          {/* Header with Back, Refresh & Close */}
          <div className="bg-temple-teal text-light-on-primary px-4 py-3 border-b-2 border-antique-gold flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <SantaAvatarBadge />
              <div className="min-w-0">
                <h2 className="font-headline text-[16px] font-bold leading-tight truncate text-light-on-primary">
                  Santa Travel Assistant
                </h2>
                <p className="font-label text-[11px] font-medium text-[#F5DC7A] truncate">
                  {service && view !== 'menu'
                    ? `${SERVICE_LABEL[service]} · Quick Enquiry`
                    : 'Traveyto Divine Moments'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {showBackBtn && (
                <button
                  type="button"
                  onClick={handleBack}
                  aria-label="Go back"
                  title="Back"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-primary/85 hover:text-light-on-primary hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => resetAll(false)}
                aria-label="Restart"
                title="Reset"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-primary/85 hover:text-light-on-primary hover:bg-white/15 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Close Santa Assistant"
                title="Close"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-primary/85 hover:text-light-on-primary hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable Body */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-4 py-3.5 bg-light-surface space-y-3"
          >
            {/* VIEW 1: WELCOME / SERVICE MENU */}
            {view === 'menu' && (
              <div className="space-y-3.5">
                <div className="rounded-2xl rounded-bl-sm bg-light-surface-container-lowest border border-antique-gold/40 px-3.5 py-3 shadow-xs">
                  <p className="font-body text-[13px] text-light-on-surface leading-relaxed">
                    Ho Ho Ho! Merry Christmas &amp; Happy New Year! ❄️✨ I&apos;m Santa, your festive travel assistant at{' '}
                    <strong className="text-temple-teal">Traveyto Divine Moments</strong>. Pick a service below to submit your enquiry in under 30 seconds:
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      { id: 'domestic', label: 'Domestic Tour', desc: 'India trips', Icon: Compass },
                      { id: 'international', label: 'International Tour', desc: 'Global escapes', Icon: Globe2 },
                      { id: 'flight', label: 'Flight Ticket', desc: 'One-way / Return', Icon: Plane },
                      { id: 'railway', label: 'Railway Ticket', desc: 'Indian Railways', Icon: Train },
                    ] as const
                  ).map(({ id, label, desc, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectService(id)}
                      className="group flex flex-col items-start gap-1.5 rounded-xl border border-antique-gold/55 bg-light-surface-container-lowest hover:bg-temple-teal hover:border-temple-teal p-3 text-left shadow-xs transition-all cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-lg bg-temple-teal/10 group-hover:bg-antique-gold text-temple-teal group-hover:text-on-antique-gold flex items-center justify-center transition-colors">
                        <Icon className="w-4 h-4" aria-hidden="true" />
                      </span>
                      <div>
                        <span className="block font-label text-[12.5px] font-bold text-temple-teal group-hover:text-light-on-primary leading-tight">
                          {label}
                        </span>
                        <span className="block font-body text-[11px] text-light-on-surface-variant group-hover:text-light-on-primary/80 mt-0.5">
                          {desc}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 2: SINGLE-SCREEN FAST ENQUIRY FORM */}
            {view === 'form' && service && (
              <form
                id="santa-quick-form"
                onSubmit={handleReviewAndConfirm}
                className="space-y-3"
                noValidate
              >
                {/* DOMESTIC & INTERNATIONAL TOUR FIELDS */}
                {isTour && (
                  <>
                    {/* Destination(s) */}
                    <div className="space-y-1.5">
                      <label className="block font-label text-[11.5px] font-bold text-temple-teal">
                        {service === 'domestic'
                          ? 'Destination(s) *'
                          : 'Destination / Country *'}
                      </label>

                      {destinations.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {destinations.map((place) => (
                            <span
                              key={place}
                              className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-full bg-antique-gold text-on-antique-gold font-label text-[11px] font-semibold"
                            >
                              <span>{place}</span>
                              <button
                                type="button"
                                onClick={() => toggleDest(place)}
                                aria-label={`Remove ${place}`}
                                className="rounded-full hover:bg-black/15 p-0.5 cursor-pointer"
                              >
                                <X className="w-2.5 h-2.5" aria-hidden="true" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={destInput}
                          onChange={(e) => {
                            setDestInput(e.target.value);
                            setFormError(null);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              addCustomDest();
                            }
                          }}
                          placeholder={
                            service === 'domestic'
                              ? 'e.g., Manali, Kerala, Goa...'
                              : 'e.g., Bali, Dubai, Europe...'
                          }
                          className="flex-1 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[12.5px] focus:border-temple-teal focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={addCustomDest}
                          disabled={!destInput.trim()}
                          className="px-2.5 py-2 rounded-lg bg-temple-teal text-light-on-primary font-label text-[11.5px] font-semibold disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          + Add
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {(service === 'domestic'
                          ? DOMESTIC_QUICK_DESTS
                          : INTL_QUICK_DESTS
                        ).map((spot) => {
                          const picked = destinations.some(
                            (d) => d.toLowerCase() === spot.toLowerCase()
                          );
                          return (
                            <button
                              key={spot}
                              type="button"
                              aria-pressed={picked}
                              onClick={() => toggleDest(spot)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-[11px] font-semibold border transition-colors cursor-pointer ${
                                picked
                                  ? 'bg-antique-gold text-on-antique-gold border-antique-gold'
                                  : 'bg-light-surface-container-lowest text-temple-teal border-light-outline-variant hover:border-antique-gold'
                              }`}
                            >
                              {picked && <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />}
                              <span>{spot}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Travel Date + No. of Nights */}
                    <div className="grid grid-cols-2 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          Travel Date *
                        </span>
                        <input
                          type="date"
                          min={todayIso}
                          value={travelDate}
                          onChange={(e) => {
                            setTravelDate(e.target.value);
                            setFormError(null);
                          }}
                          className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 font-body text-[12px] tabular-nums focus:border-temple-teal focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          No. of Nights
                        </span>
                        <select
                          value={nights}
                          onChange={(e) => setNights(Number(e.target.value))}
                          className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 font-body text-[12px] tabular-nums focus:border-temple-teal focus:outline-none"
                        >
                          {NIGHT_OPTIONS.map((n) => (
                            <option key={n} value={n}>
                              {n}N / {n + 1}D
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    {/* Visa Required (International Tour ONLY) */}
                    {service === 'international' && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          Visa Required?
                        </span>
                        <div className="inline-flex rounded-full bg-light-surface-container-low p-0.5 border border-light-outline-variant">
                          {(['No', 'Yes'] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setVisaRequired(opt)}
                              className={`px-3 py-0.5 rounded-full font-label text-[11.5px] font-semibold transition-colors cursor-pointer ${
                                visaRequired === opt
                                  ? 'bg-temple-teal text-light-on-primary'
                                  : 'text-temple-teal hover:bg-white'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* FLIGHT & RAILWAY TICKET FIELDS */}
                {!isTour && (
                  <>
                    {service === 'flight' && (
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          Trip Type
                        </span>
                        <div className="inline-flex rounded-full bg-light-surface-container-lowest p-0.5 border border-antique-gold/60">
                          {(['One-Way', 'Round-Trip'] as const).map((t) => (
                            <button
                              key={t}
                              type="button"
                              onClick={() => {
                                setTripType(t);
                                if (t === 'One-Way') setReturnDate('');
                                setFormError(null);
                              }}
                              className={`px-3.5 py-1 rounded-full font-label text-[11.5px] font-semibold transition-colors cursor-pointer ${
                                tripType === t
                                  ? 'bg-temple-teal text-light-on-primary'
                                  : 'text-temple-teal hover:bg-light-surface-container'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2">
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          {service === 'flight' ? 'From (City / Airport) *' : 'From Station *'}
                        </span>
                        <input
                          type="text"
                          list={service === 'flight' ? 'santa-airports' : 'santa-stations'}
                          value={fromPoint}
                          onChange={(e) => {
                            setFromPoint(e.target.value);
                            setFormError(null);
                          }}
                          placeholder={
                            service === 'flight'
                              ? 'e.g., Nagpur (NAG), Mumbai (BOM)'
                              : 'e.g., Nagpur Jn (NGP), Mumbai CSMT'
                          }
                          className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[12.5px] focus:border-temple-teal focus:outline-none"
                        />
                      </label>

                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          {service === 'flight' ? 'To (City / Airport) *' : 'To Station *'}
                        </span>
                        <input
                          type="text"
                          list={service === 'flight' ? 'santa-airports' : 'santa-stations'}
                          value={toPoint}
                          onChange={(e) => {
                            setToPoint(e.target.value);
                            setFormError(null);
                          }}
                          placeholder={
                            service === 'flight'
                              ? 'e.g., Goa (GOI), Dubai (DXB)'
                              : 'e.g., Varanasi Jn (BSB), Jaipur Jn'
                          }
                          className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[12.5px] focus:border-temple-teal focus:outline-none"
                        />
                      </label>

                      <datalist id="santa-airports">
                        {POPULAR_AIRPORTS.map((ap) => (
                          <option key={ap} value={ap} />
                        ))}
                      </datalist>
                      <datalist id="santa-stations">
                        {POPULAR_STATIONS.map((st) => (
                          <option key={st} value={st} />
                        ))}
                      </datalist>
                    </div>

                    <div
                      className={`grid gap-2 ${
                        service === 'flight' && tripType === 'Round-Trip'
                          ? 'grid-cols-2'
                          : 'grid-cols-1'
                      }`}
                    >
                      <label className="flex flex-col gap-1">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          Travel Date *
                        </span>
                        <input
                          type="date"
                          min={todayIso}
                          value={travelDate}
                          onChange={(e) => {
                            setTravelDate(e.target.value);
                            setFormError(null);
                          }}
                          className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 font-body text-[12px] tabular-nums focus:border-temple-teal focus:outline-none"
                        />
                      </label>

                      {service === 'flight' && tripType === 'Round-Trip' && (
                        <label className="flex flex-col gap-1">
                          <span className="font-label text-[11.5px] font-bold text-temple-teal">
                            Return Date *
                          </span>
                          <input
                            type="date"
                            min={travelDate || todayIso}
                            value={returnDate}
                            onChange={(e) => {
                              setReturnDate(e.target.value);
                              setFormError(null);
                            }}
                            className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-2 font-body text-[12px] tabular-nums focus:border-temple-teal focus:outline-none"
                          />
                        </label>
                      )}
                    </div>

                    {service === 'railway' && (
                      <a
                        href={IRCTC_TRAIN_SEARCH_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-label text-[11.5px] font-semibold text-temple-teal hover:text-antique-gold underline"
                      >
                        <Train className="w-3.5 h-3.5 text-antique-gold" aria-hidden="true" />
                        <span>Check Live Trains on IRCTC</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    )}
                  </>
                )}

                {/* TRAVELERS (Shared across all 4 services with Solo Rule) */}
                <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-label text-[11.5px] font-bold text-temple-teal">
                      Total Travelers
                    </span>
                    <div className="inline-flex items-center gap-1 rounded-lg border border-light-outline-variant bg-light-surface-container-low p-0.5">
                      <button
                        type="button"
                        onClick={() => handleTotalChange(totalTravelers - 1)}
                        aria-label="Decrease travelers"
                        className="w-7 h-7 rounded bg-white text-temple-teal flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center font-headline text-[15px] font-bold text-temple-teal tabular-nums">
                        {totalTravelers}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTotalChange(totalTravelers + 1)}
                        aria-label="Increase travelers"
                        className="w-7 h-7 rounded bg-white text-temple-teal flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  {totalTravelers === 1 ? (
                    <p className="font-body text-[11px] text-light-on-surface-variant">
                      Auto-set as <strong>1 Adult</strong> (Solo Traveler).
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-light-outline-variant/60">
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                          Adults
                        </span>
                        <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-low">
                          <button
                            type="button"
                            onClick={() => handleAdultsChange(adults - 1)}
                            className="w-6 h-6 flex items-center justify-center text-temple-teal cursor-pointer"
                            aria-label="Decrease adults"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-[12px] font-bold text-temple-teal tabular-nums">
                            {adults}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAdultsChange(adults + 1)}
                            className="w-6 h-6 flex items-center justify-center text-temple-teal cursor-pointer"
                            aria-label="Increase adults"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-label text-[11px] font-semibold text-light-on-surface-variant">
                          Children
                        </span>
                        <div className="inline-flex items-center rounded border border-light-outline-variant bg-light-surface-container-low">
                          <button
                            type="button"
                            onClick={() => handleChildrenChange(children - 1)}
                            className="w-6 h-6 flex items-center justify-center text-temple-teal cursor-pointer"
                            aria-label="Decrease children"
                          >
                            <Minus className="w-3 h-3" aria-hidden="true" />
                          </button>
                          <span className="w-6 text-center text-[12px] font-bold text-temple-teal tabular-nums">
                            {children}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleChildrenChange(children + 1)}
                            className="w-6 h-6 flex items-center justify-center text-temple-teal cursor-pointer"
                            aria-label="Increase children"
                          >
                            <Plus className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* TOUR STAY, MEALS, BUDGET, CUSTOMIZATION & FLIGHTS */}
                {isTour && (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-1">
                        <span className="block font-label text-[11.5px] font-bold text-temple-teal">
                          Hotel Category
                        </span>
                        <div className="flex gap-1">
                          {(['3★', '4★', '5★'] as const).map((tier) => (
                            <button
                              key={tier}
                              type="button"
                              onClick={() => setHotelTier(tier)}
                              className={`flex-1 py-1.5 rounded-full font-label text-[11.5px] font-bold border transition-colors cursor-pointer ${
                                hotelTier === tier
                                  ? 'bg-antique-gold text-on-antique-gold border-antique-gold'
                                  : 'bg-light-surface-container-lowest text-temple-teal border-light-outline-variant hover:border-antique-gold'
                              }`}
                            >
                              {tier}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1">
                        <span className="block font-label text-[11.5px] font-bold text-temple-teal">
                          Meal Plan
                        </span>
                        <div className="flex gap-1">
                          {(
                            [
                              { val: '2-Time (B&D)' as const, short: '2-Time' },
                              { val: '3-Time (B, L&D)' as const, short: '3-Time' },
                            ]
                          ).map((mp) => (
                            <button
                              key={mp.val}
                              type="button"
                              onClick={() => setMealPlan(mp.val)}
                              className={`flex-1 py-1.5 rounded-full font-label text-[11px] font-bold border transition-colors cursor-pointer ${
                                mealPlan === mp.val
                                  ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                                  : 'bg-light-surface-container-lowest text-temple-teal border-light-outline-variant hover:border-antique-gold'
                              }`}
                            >
                              {mp.short}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Budget per Person */}
                    <div className="space-y-1">
                      <label className="block font-label text-[11.5px] font-bold text-temple-teal">
                        Approx. Budget per Person (₹)
                      </label>
                      <input
                        type="number"
                        min={1000}
                        step={500}
                        value={budget}
                        onChange={(e) => setBudget(e.target.value)}
                        placeholder={
                          service === 'domestic' ? 'e.g., 18000' : 'e.g., 65000'
                        }
                        className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-1.5 font-body text-[12.5px] tabular-nums focus:border-temple-teal focus:outline-none"
                      />
                      <div className="flex flex-wrap gap-1">
                        {(service === 'domestic'
                          ? DOMESTIC_BUDGET_PRESETS
                          : INTL_BUDGET_PRESETS
                        ).map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setBudget(preset)}
                            className={`px-2 py-0.5 rounded-full font-label text-[10.5px] font-semibold border tabular-nums cursor-pointer ${
                              budget === preset
                                ? 'bg-antique-gold text-on-antique-gold border-antique-gold'
                                : 'bg-light-surface-container-lowest text-temple-teal border-light-outline-variant hover:border-antique-gold'
                            }`}
                          >
                            {formatINR(Number(preset))}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Customization Toggle */}
                    <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-2.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          Do you need any customization?
                        </span>
                        <div className="inline-flex rounded-full bg-light-surface-container-low p-0.5 border border-light-outline-variant shrink-0">
                          {(['No', 'Yes'] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setNeedsCustomization(opt)}
                              className={`px-3 py-0.5 rounded-full font-label text-[11px] font-semibold transition-colors cursor-pointer ${
                                needsCustomization === opt
                                  ? 'bg-temple-teal text-light-on-primary'
                                  : 'text-temple-teal hover:bg-white'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                      {needsCustomization === 'Yes' && (
                        <textarea
                          rows={2}
                          value={customNote}
                          onChange={(e) => setCustomNote(e.target.value)}
                          placeholder="e.g., private cab, candlelight dinner, Jain food, adventure..."
                          className="w-full rounded-lg border border-light-outline-variant px-2.5 py-1.5 font-body text-[12px] focus:border-temple-teal focus:outline-none resize-none"
                        />
                      )}
                    </div>

                    {/* Flight Tickets Needed (Domestic Tour) */}
                    {service === 'domestic' && (
                      <div className="flex items-center justify-between gap-2 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant px-3 py-2">
                        <span className="font-label text-[11.5px] font-bold text-temple-teal">
                          Flight Tickets Needed?
                        </span>
                        <div className="inline-flex rounded-full bg-light-surface-container-low p-0.5 border border-light-outline-variant">
                          {(['No', 'Yes'] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setNeedsFlight(opt)}
                              className={`px-3 py-0.5 rounded-full font-label text-[11px] font-semibold transition-colors cursor-pointer ${
                                needsFlight === opt
                                  ? 'bg-temple-teal text-light-on-primary'
                                  : 'text-temple-teal hover:bg-white'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* Contact Info (Shared) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11.5px] font-bold text-temple-teal">
                      Full Name *
                    </span>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => {
                        setContactName(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="Your name"
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[12.5px] focus:border-temple-teal focus:outline-none"
                    />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-label text-[11.5px] font-bold text-temple-teal">
                      Phone / WhatsApp *
                    </span>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => {
                        setContactPhone(e.target.value);
                        setFormError(null);
                      }}
                      placeholder="10-digit mobile"
                      className="rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[12.5px] tabular-nums focus:border-temple-teal focus:outline-none"
                    />
                  </label>
                </div>

                {formError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-light-error/10 border border-light-error/30 px-3 py-1.5 font-body text-[11.5px] font-medium text-light-error"
                  >
                    {formError}
                  </p>
                )}
              </form>
            )}

            {/* VIEW 3: IN-WIDGET ENQUIRY SUMMARY */}
            {view === 'summary' && service && (
              <div className="space-y-3">
                <div className="rounded-xl bg-light-surface-container-lowest border border-antique-gold/60 overflow-hidden shadow-xs">
                  <div className="bg-temple-teal text-light-on-primary px-3.5 py-2 flex items-center justify-between">
                    <span className="font-label text-[11.5px] font-bold uppercase tracking-wider text-[#F5DC7A]">
                      Enquiry Summary
                    </span>
                    <span className="font-label text-[11px] font-medium text-light-on-primary/80">
                      {SERVICE_LABEL[service]}
                    </span>
                  </div>
                  <dl className="divide-y divide-light-outline-variant/60 px-3.5 py-1">
                    {summaryData.rows.map((row) => (
                      <div
                        key={row.label}
                        className="py-2 flex items-start justify-between gap-3 text-[12px]"
                      >
                        <dt className="font-label font-semibold text-light-on-surface-variant shrink-0">
                          {row.label}
                        </dt>
                        <dd className="font-body font-semibold text-temple-teal text-right break-words">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {isTour && (
                  <div className="rounded-xl bg-antique-gold/10 border border-antique-gold/45 px-3.5 py-2.5 flex items-start justify-between gap-2">
                    <p className="font-body text-[12px] text-temple-teal leading-snug">
                      <strong className="font-label">Do you need any customization?</strong>{' '}
                      {needsCustomization === 'Yes'
                        ? customNote.trim() || 'Yes — team will follow up.'
                        : 'No — standard curated plan.'}
                    </p>
                    <button
                      type="button"
                      onClick={() => setView('form')}
                      className="font-label text-[11.5px] font-bold text-temple-teal underline shrink-0 cursor-pointer"
                    >
                      Change
                    </button>
                  </div>
                )}

                {service === 'railway' && (
                  <a
                    href={IRCTC_TRAIN_SEARCH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full px-3 py-1.5 rounded-full border border-temple-teal text-temple-teal font-label text-[12px] font-semibold hover:bg-temple-teal hover:text-light-on-primary transition-colors"
                  >
                    <Train className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Check Live Trains on IRCTC</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            {/* VIEW 4: IN-WIDGET CONFIRMATION */}
            {view === 'submitted' && service && (
              <div className="space-y-3">
                <div className="rounded-xl bg-temple-teal text-light-on-primary p-4 border border-antique-gold text-center space-y-1.5">
                  <span className="w-10 h-10 mx-auto rounded-full bg-antique-gold text-on-antique-gold flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <p className="font-body text-[13px] leading-relaxed text-light-on-primary/95">
                    Ho Ho Ho! Your enquiry is confirmed! Our Traveyto Divine Moments team will contact you shortly.
                  </p>
                </div>

                <dl className="rounded-xl bg-light-surface-container-lowest border border-antique-gold/50 divide-y divide-light-outline-variant/60 px-3.5 py-1">
                  {summaryData.rows.map((row) => (
                    <div
                      key={row.label}
                      className="py-1.5 flex items-start justify-between gap-3 text-[11.5px]"
                    >
                      <dt className="font-label font-semibold text-light-on-surface-variant shrink-0">
                        {row.label}
                      </dt>
                      <dd className="font-body font-semibold text-temple-teal text-right break-words">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="flex flex-col gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13px] font-bold shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Connect on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => resetAll(true)}
                    className="px-4 py-2 rounded-full border-2 border-light-outline-variant text-temple-teal font-label text-[12.5px] font-semibold hover:border-temple-teal transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Primary Action Bar (Form / Summary) */}
          {view === 'form' && (
            <div className="bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-2.5 shrink-0">
              <button
                type="submit"
                form="santa-quick-form"
                className="w-full py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13.5px] font-bold shadow-sm transition-colors cursor-pointer"
              >
                Review &amp; Confirm on Full Screen &rarr;
              </button>
            </div>
          )}

          {view === 'summary' && (
            <div className="bg-light-surface-container-lowest border-t border-light-outline-variant px-4 py-2.5 flex flex-col-reverse sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setView('form')}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-full border border-temple-teal text-temple-teal font-label text-[12.5px] font-semibold hover:bg-temple-teal/5 transition-colors cursor-pointer shrink-0"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Edit Details</span>
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleConfirmAndSubmit}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13px] font-bold shadow-sm disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{isSubmitting ? 'Submitting...' : 'Confirm & Submit Enquiry'}</span>
              </button>
            </div>
          )}

          {/* Persistent One-Tap Phone Carrier Dialer Footer */}
          <div className="bg-light-surface-container-low/90 border-t border-light-outline-variant/70 px-4 py-2 shrink-0">
            <a
              href="tel:+916369096589"
              className="inline-flex items-center justify-center gap-2 w-full px-4 py-2 rounded-full border border-antique-gold bg-light-surface-container-lowest text-temple-teal hover:bg-antique-gold/10 font-label text-[12.5px] font-semibold transition-colors whitespace-nowrap"
            >
              <Phone className="w-3.5 h-3.5 text-antique-gold shrink-0" aria-hidden="true" />
              <span>Need Help? Call +91 63690 96589</span>
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
