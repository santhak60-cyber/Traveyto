import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Calendar,
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe2,
  MapPin,
  MessageCircle,
  Minus,
  Pencil,
  Plane,
  Plus,
  RotateCcw,
  Sparkles,
  Train,
  Users,
  Utensils,
  X,
} from 'lucide-react';
import {
  DOMESTIC_REGIONS,
  getBudgetEstimate,
  INTERNATIONAL_REGIONS,
  matchRegionGuide,
  POPULAR_AIRPORTS,
  POPULAR_STATIONS,
  WizardServiceType,
} from '../data/tripWizardData';
import {
  BRAND_CONTACT,
  buildWhatsAppUrl,
  capitalizeDestination,
  formatINR,
  formatReadableDate,
  getTodayIso,
} from '../utils/format';
import { saveEnquiryToFirestore } from '../lib/firestoreRepo';
import { TraveytoLogo } from './TraveytoLogo';
import { TripWizardPrefill } from '../types';

type StepId =
  | 'destination'
  | 'budget'
  | 'travelDate'
  | 'people'
  | 'tourAdults'
  | 'tourChildren'
  | 'mealPlan'
  | 'hotelCategory'
  | 'nights'
  | 'customization'
  | 'flightNeeded'
  | 'flightFrom'
  | 'flightTo'
  | 'flightTripType'
  | 'flightDate'
  | 'flightReturnDate'
  | 'flightName'
  | 'flightTotal'
  | 'flightAdults'
  | 'flightChildren'
  | 'railFrom'
  | 'railTo'
  | 'railDate'
  | 'railTotal'
  | 'railAdults'
  | 'railChildren';

type MealPlan =
  | '3-time meal (Breakfast, Lunch & Dinner)'
  | '2-time meal (Breakfast & Dinner)';

type HotelCategory = '3 Star' | '4 Star' | '5 Star';
type TripType = 'Round Trip' | 'One Way';

interface ServiceOption {
  id: WizardServiceType;
  title: string;
  subtitle: string;
  badge: string;
  icon: typeof Compass;
}

const SERVICE_OPTIONS: ServiceOption[] = [
  {
    id: 'domestic',
    title: 'Domestic Tour',
    subtitle: 'Hills, beaches, heritage & divine yatras across India.',
    badge: 'Popular in India',
    icon: Compass,
  },
  {
    id: 'international',
    title: 'International Tour',
    subtitle: 'Bali, Dubai, Thailand, Maldives, Singapore & Europe.',
    badge: 'Curated Escapes',
    icon: Globe2,
  },
  {
    id: 'flight',
    title: 'Flight Ticket',
    subtitle: 'Best domestic & international fares — one way or round trip.',
    badge: 'Instant Fare Quote',
    icon: Plane,
  },
  {
    id: 'railway',
    title: 'Railway Ticket',
    subtitle: 'Smooth Indian Railways booking assistance for your journey.',
    badge: 'All India Trains',
    icon: Train,
  },
];

const NIGHT_PRESETS = [2, 3, 4, 5, 6, 7];
const IRCTC_TRAIN_SEARCH_URL = 'https://www.irctc.co.in/nget/train-search';

interface TripPlannerWizardProps {
  prefill?: TripWizardPrefill | null;
}

export function TripPlannerWizard({ prefill }: TripPlannerWizardProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const defaultTravelIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }, []);

  const [service, setService] = useState<WizardServiceType | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [direction, setDirection] = useState<'forward' | 'back'>('forward');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Flow A: Domestic / International Tour
  const [selectedRegion, setSelectedRegion] = useState('');
  const [destination, setDestination] = useState('');
  const [selectedDestinations, setSelectedDestinations] = useState<string[]>([]);
  const [budgetPerPerson, setBudgetPerPerson] = useState('');
  const [tourDate, setTourDate] = useState(defaultTravelIso);
  const [tourPeople, setTourPeople] = useState(2);
  const [tourAdults, setTourAdults] = useState(2);
  const [tourChildren, setTourChildren] = useState(0);
  const [mealPlan, setMealPlan] = useState<MealPlan>(
    '2-time meal (Breakfast & Dinner)'
  );
  const [hotelCategory, setHotelCategory] = useState<HotelCategory>('4 Star');
  const [nights, setNights] = useState(3);
  const [needsCustomization, setNeedsCustomization] = useState<'Yes' | 'No'>('No');
  const [customization, setCustomization] = useState('');
  const [requireFlights, setRequireFlights] = useState<'Yes' | 'No'>('No');
  const [visaRequired, setVisaRequired] = useState<'Yes' | 'No'>('No');

  // Shared contact details (populated when handed off from Santa Assistant)
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [fromSantaPrefill, setFromSantaPrefill] = useState(false);

  // Flow B: Flight Ticket
  const [flightFrom, setFlightFrom] = useState('');
  const [flightTo, setFlightTo] = useState('');
  const [flightTripType, setFlightTripType] = useState<TripType>('Round Trip');
  const [flightDate, setFlightDate] = useState(defaultTravelIso);
  const [flightReturnDate, setFlightReturnDate] = useState('');
  const [flightName, setFlightName] = useState('');
  const [flightTotal, setFlightTotal] = useState(1);
  const [flightAdults, setFlightAdults] = useState(1);
  const [flightChildren, setFlightChildren] = useState(0);

  // Flow C: Railway Ticket
  const [railFrom, setRailFrom] = useState('');
  const [railTo, setRailTo] = useState('');
  const [railDate, setRailDate] = useState(defaultTravelIso);
  const [railTotal, setRailTotal] = useState(1);
  const [railAdults, setRailAdults] = useState(1);
  const [railChildren, setRailChildren] = useState(0);

  // Hydrate every field 1:1 when handed off from Santa Travel Assistant
  useEffect(() => {
    if (!prefill) return;

    const cleanDests = prefill.destinations
      .map((d) => capitalizeDestination(d))
      .filter(Boolean);
    const total = Math.max(1, Math.min(30, prefill.totalTravelers || 1));
    const adults =
      total === 1 ? 1 : Math.max(1, Math.min(total, prefill.adults || 1));
    const children = total === 1 ? 0 : Math.max(0, total - adults);

    setService(prefill.service);
    setDirection('forward');
    setErrorMsg(null);
    setSubmitError(null);
    setSubmitted(false);
    setFromSantaPrefill(true);

    setContactName(prefill.contactName.trim());
    setContactPhone(prefill.contactPhone.trim());

    if (
      prefill.service === 'domestic' ||
      prefill.service === 'international'
    ) {
      setSelectedRegion('');
      setDestination('');
      setSelectedDestinations(cleanDests);
      setBudgetPerPerson(prefill.budgetPerPerson);
      setTourDate(prefill.travelDate || defaultTravelIso);
      setTourPeople(total);
      setTourAdults(adults);
      setTourChildren(children);
      setMealPlan(prefill.mealPlan);
      setHotelCategory(prefill.hotelCategory);
      setNights(Math.max(1, prefill.nights || 3));
      setNeedsCustomization(prefill.needsCustomization);
      setCustomization(
        prefill.needsCustomization === 'Yes' ? prefill.customization : ''
      );
      setRequireFlights(
        prefill.service === 'domestic' ? prefill.requireFlights : 'No'
      );
      setVisaRequired(
        prefill.service === 'international' ? prefill.visaRequired : 'No'
      );
    } else if (prefill.service === 'flight') {
      setFlightFrom(prefill.fromPoint);
      setFlightTo(prefill.toPoint);
      setFlightTripType(prefill.tripType);
      setFlightDate(prefill.travelDate || defaultTravelIso);
      setFlightReturnDate(
        prefill.tripType === 'Round Trip' ? prefill.returnDate : ''
      );
      setFlightName(prefill.contactName.trim());
      setFlightTotal(total);
      setFlightAdults(adults);
      setFlightChildren(children);
    } else {
      setRailFrom(prefill.fromPoint);
      setRailTo(prefill.toPoint);
      setRailDate(prefill.travelDate || defaultTravelIso);
      setRailTotal(total);
      setRailAdults(adults);
      setRailChildren(children);
    }

    setStepIndex(0);
    setShowSummary(true);
  }, [prefill, defaultTravelIso]);

  // Compute active step list dynamically based on strict business rules
  const steps = useMemo<StepId[]>(() => {
    if (!service) return [];
    if (service === 'domestic' || service === 'international') {
      const list: StepId[] = ['destination', 'budget', 'travelDate', 'people'];
      if (tourPeople >= 2) list.push('tourAdults', 'tourChildren');
      list.push(
        'mealPlan',
        'hotelCategory',
        'nights',
        'customization',
        'flightNeeded'
      );
      return list;
    }
    if (service === 'flight') {
      const list: StepId[] = [
        'flightFrom',
        'flightTo',
        'flightTripType',
        'flightDate',
      ];
      if (flightTripType === 'Round Trip') list.push('flightReturnDate');
      list.push('flightName', 'flightTotal');
      if (flightTotal >= 2) list.push('flightAdults', 'flightChildren');
      return list;
    }
    const list: StepId[] = ['railFrom', 'railTo', 'railDate', 'railTotal'];
    if (railTotal >= 2) list.push('railAdults', 'railChildren');
    return list;
  }, [service, tourPeople, flightTripType, flightTotal, railTotal]);

  const currentStepId =
    !showSummary && steps.length > 0 ? steps[stepIndex] : null;
  const totalSteps = steps.length;
  const progressPercent = showSummary
    ? 100
    : service && totalSteps > 0
      ? Math.round(((stepIndex + 1) / totalSteps) * 100)
      : 0;

  const tourService: 'domestic' | 'international' =
    service === 'international' ? 'international' : 'domestic';

  const regionList =
    tourService === 'domestic' ? DOMESTIC_REGIONS : INTERNATIONAL_REGIONS;

  const matchedRegion = useMemo(() => {
    if (selectedRegion) {
      return matchRegionGuide(selectedRegion, tourService);
    }
    return matchRegionGuide(destination, tourService);
  }, [selectedRegion, destination, tourService]);

  const budgetEstimate = useMemo(
    () =>
      getBudgetEstimate(
        selectedDestinations[0] || destination,
        selectedRegion,
        tourService
      ),
    [selectedDestinations, destination, selectedRegion, tourService]
  );

  const toggleDestination = (raw: string) => {
    const clean = capitalizeDestination(raw);
    if (!clean) return;
    setSelectedDestinations((prev) => {
      const exists = prev.some((d) => d.toLowerCase() === clean.toLowerCase());
      if (exists) {
        return prev.filter((d) => d.toLowerCase() !== clean.toLowerCase());
      }
      return [...prev, clean];
    });
    setErrorMsg(null);
  };

  const addCustomDestination = (raw: string) => {
    const parts = raw
      .split(',')
      .map((p) => capitalizeDestination(p))
      .filter(Boolean);
    if (parts.length === 0) return false;
    setSelectedDestinations((prev) => {
      const next = [...prev];
      for (const item of parts) {
        if (!next.some((d) => d.toLowerCase() === item.toLowerCase())) {
          next.push(item);
        }
      }
      return next;
    });
    setDestination('');
    setErrorMsg(null);
    return true;
  };

  const removeDestination = (target: string) => {
    setSelectedDestinations((prev) =>
      prev.filter((d) => d.toLowerCase() !== target.toLowerCase())
    );
  };

  const selectService = (next: WizardServiceType) => {
    setErrorMsg(null);
    setSubmitError(null);
    setSubmitted(false);
    setDirection('forward');
    if (next !== service) {
      setSelectedRegion('');
      setDestination('');
      setSelectedDestinations([]);
      setBudgetPerPerson('');
      setTourPeople(2);
      setTourAdults(2);
      setTourChildren(0);
    }
    setService(next);
    setStepIndex(0);
    setShowSummary(false);
  };

  const resetAll = () => {
    setService(null);
    setStepIndex(0);
    setShowSummary(false);
    setDirection('back');
    setErrorMsg(null);
    setSubmitError(null);
    setSubmitted(false);
    setSelectedRegion('');
    setDestination('');
    setSelectedDestinations([]);
    setBudgetPerPerson('');
    setTourPeople(2);
    setTourAdults(2);
    setTourChildren(0);
    setNeedsCustomization('No');
    setCustomization('');
    setVisaRequired('No');
    setContactName('');
    setContactPhone('');
    setFromSantaPrefill(false);
    setFlightFrom('');
    setFlightTo('');
    setFlightName('');
    setFlightReturnDate('');
    setFlightTotal(1);
    setFlightAdults(1);
    setFlightChildren(0);
    setRailFrom('');
    setRailTo('');
    setRailTotal(1);
    setRailAdults(1);
    setRailChildren(0);
  };

  const goBack = () => {
    setErrorMsg(null);
    setSubmitError(null);
    setSubmitted(false);
    setDirection('back');
    if (showSummary) {
      setShowSummary(false);
      setStepIndex(Math.max(0, steps.length - 1));
      return;
    }
    if (stepIndex === 0) {
      setService(null);
      return;
    }
    setStepIndex((i) => Math.max(0, i - 1));
  };

  const jumpToStep = (target: StepId) => {
    const idx = steps.indexOf(target);
    if (idx === -1) return;
    setErrorMsg(null);
    setSubmitError(null);
    setSubmitted(false);
    setDirection('back');
    setShowSummary(false);
    setStepIndex(idx);
  };

  const advance = (override?: { nextIsSummary?: boolean }) => {
    setErrorMsg(null);
    setDirection('forward');
    if (override?.nextIsSummary || stepIndex >= steps.length - 1) {
      setShowSummary(true);
      return;
    }
    setStepIndex((i) => i + 1);
  };

  const handleTourTotalChange = (raw: number) => {
    const val = Math.max(1, Math.min(100, Math.round(raw || 1)));
    setTourPeople(val);
    if (val === 1) {
      setTourAdults(1);
      setTourChildren(0);
    } else {
      const clampedAdults = Math.min(Math.max(1, tourAdults), val);
      setTourAdults(clampedAdults);
      setTourChildren(val - clampedAdults);
    }
  };

  const handleTourAdultsChange = (raw: number) => {
    const val = Math.max(1, Math.min(tourPeople, Math.round(raw || 1)));
    setTourAdults(val);
    setTourChildren(tourPeople - val);
  };

  const handleTourChildrenChange = (raw: number) => {
    const maxKids = Math.max(0, tourPeople - 1);
    const val = Math.max(0, Math.min(maxKids, Math.round(raw || 0)));
    setTourChildren(val);
    setTourAdults(tourPeople - val);
  };

  const handleFlightTotalChange = (raw: number) => {
    const val = Math.max(1, Math.min(30, Math.round(raw || 1)));
    setFlightTotal(val);
    if (val === 1) {
      setFlightAdults(1);
      setFlightChildren(0);
    } else {
      const clampedAdults = Math.min(Math.max(1, flightAdults), val);
      setFlightAdults(clampedAdults);
      setFlightChildren(val - clampedAdults);
    }
  };

  const handleFlightAdultsChange = (raw: number) => {
    const val = Math.max(1, Math.min(flightTotal, Math.round(raw || 1)));
    setFlightAdults(val);
    setFlightChildren(flightTotal - val);
  };

  const handleFlightChildrenChange = (raw: number) => {
    const maxKids = Math.max(0, flightTotal - 1);
    const val = Math.max(0, Math.min(maxKids, Math.round(raw || 0)));
    setFlightChildren(val);
    setFlightAdults(flightTotal - val);
  };

  const handleRailTotalChange = (raw: number) => {
    const val = Math.max(1, Math.min(30, Math.round(raw || 1)));
    setRailTotal(val);
    if (val === 1) {
      setRailAdults(1);
      setRailChildren(0);
    } else {
      const clampedAdults = Math.min(Math.max(1, railAdults), val);
      setRailAdults(clampedAdults);
      setRailChildren(val - clampedAdults);
    }
  };

  const handleRailAdultsChange = (raw: number) => {
    const val = Math.max(1, Math.min(railTotal, Math.round(raw || 1)));
    setRailAdults(val);
    setRailChildren(railTotal - val);
  };

  const handleRailChildrenChange = (raw: number) => {
    const maxKids = Math.max(0, railTotal - 1);
    const val = Math.max(0, Math.min(maxKids, Math.round(raw || 0)));
    setRailChildren(val);
    setRailAdults(railTotal - val);
  };

  const handleNext = () => {
    if (!currentStepId) return;

    switch (currentStepId) {
      case 'destination': {
        const pendingParts = destination
          .split(',')
          .map((p) => capitalizeDestination(p))
          .filter(Boolean);
        const merged = [...selectedDestinations];
        for (const item of pendingParts) {
          if (!merged.some((d) => d.toLowerCase() === item.toLowerCase())) {
            merged.push(item);
          }
        }
        if (merged.length === 0) {
          setErrorMsg(
            'Please select one or more tourist places or type a custom destination to continue.'
          );
          return;
        }
        if (pendingParts.length > 0) {
          setSelectedDestinations(merged);
          setDestination('');
        }
        break;
      }
      case 'budget': {
        const numeric = Number(String(budgetPerPerson).replace(/[^\d]/g, ''));
        if (!numeric || numeric < 1000) {
          setErrorMsg('Please enter an approximate budget per person (at least ₹1,000).');
          return;
        }
        setBudgetPerPerson(String(numeric));
        break;
      }
      case 'travelDate':
        if (!tourDate) {
          setErrorMsg('Please pick your preferred travel date.');
          return;
        }
        break;
      case 'people':
        if (tourPeople < 1) {
          setErrorMsg('Please enter at least 1 traveler.');
          return;
        }
        if (tourPeople === 1) {
          setTourAdults(1);
          setTourChildren(0);
        }
        break;
      case 'flightFrom':
        if (!flightFrom.trim()) {
          setErrorMsg('Please enter your departure city or airport.');
          return;
        }
        break;
      case 'flightTo':
        if (!flightTo.trim()) {
          setErrorMsg('Please enter your destination city or airport.');
          return;
        }
        break;
      case 'flightDate':
        if (!flightDate) {
          setErrorMsg('Please select your date of travel.');
          return;
        }
        if (flightReturnDate && flightReturnDate < flightDate) {
          setFlightReturnDate(flightDate);
        }
        break;
      case 'flightReturnDate':
        if (!flightReturnDate) {
          setErrorMsg('Please select your return date.');
          return;
        }
        if (flightReturnDate < flightDate) {
          setErrorMsg('Return date must be on or after your travel date.');
          return;
        }
        break;
      case 'flightName':
        if (!flightName.trim()) {
          setErrorMsg('Please enter your full name.');
          return;
        }
        break;
      case 'flightTotal':
        if (flightTotal === 1) {
          setFlightAdults(1);
          setFlightChildren(0);
          advance({ nextIsSummary: true });
          return;
        }
        break;
      case 'railFrom':
        if (!railFrom.trim()) {
          setErrorMsg('Please enter your boarding railway station.');
          return;
        }
        break;
      case 'railTo':
        if (!railTo.trim()) {
          setErrorMsg('Please enter your destination railway station.');
          return;
        }
        break;
      case 'railDate':
        if (!railDate) {
          setErrorMsg('Please select your date of travel.');
          return;
        }
        break;
      case 'railTotal':
        if (railTotal === 1) {
          setRailAdults(1);
          setRailChildren(0);
          advance({ nextIsSummary: true });
          return;
        }
        break;
      default:
        break;
    }

    advance();
  };

  // Summary rows + neatly formatted WhatsApp message
  const summaryData = useMemo(() => {
    type SummaryRow = { label: string; value: string; step: StepId | null };
    if (!service) {
      return { rows: [] as SummaryRow[], whatsappMessage: '' };
    }

    const resolvedName = (contactName || flightName).trim();
    const resolvedPhone = contactPhone.trim();

    if (service === 'domestic' || service === 'international') {
      const label =
        service === 'domestic' ? 'Domestic Tour' : 'International Tour';
      const displayDest = selectedDestinations.join(', ');
      const numericBudget = Number(String(budgetPerPerson).replace(/[^\d]/g, ''));
      const formattedBudget = numericBudget
        ? `${formatINR(numericBudget)} per person`
        : fromSantaPrefill
          ? 'Flexible / Best Quote'
          : `${formatINR(budgetEstimate.min)} – ${formatINR(budgetEstimate.max)} per person`;
      const peopleText =
        tourPeople === 1
          ? '1 Adult (Solo Traveler)'
          : `${tourPeople} Travelers (${tourAdults} ${tourAdults === 1 ? 'Adult' : 'Adults'}, ${tourChildren} ${tourChildren === 1 ? 'Child' : 'Children'})`;
      const stayText = `${nights} ${nights === 1 ? 'Night' : 'Nights'} / ${nights + 1} Days`;
      const customText =
        needsCustomization === 'Yes' || customization.trim()
          ? customization.trim()
            ? `Yes — ${customization.trim()}`
            : 'Yes (to be discussed)'
          : 'No';

      const rows: SummaryRow[] = [
        { label: 'Service Type', value: label, step: 'destination' },
        {
          label: selectedDestinations.length > 1 ? 'Destinations' : 'Destination',
          value: displayDest,
          step: 'destination',
        },
        { label: 'Travel Date', value: formatReadableDate(tourDate), step: 'travelDate' },
        { label: 'Duration', value: stayText, step: 'nights' },
      ];
      if (service === 'international') {
        rows.push({
          label: 'Visa Required',
          value: visaRequired,
          step: null,
        });
      }
      rows.push(
        { label: 'Travelers', value: peopleText, step: 'people' },
        { label: 'Hotel Category', value: hotelCategory, step: 'hotelCategory' },
        { label: 'Meal Plan', value: mealPlan, step: 'mealPlan' },
        { label: 'Approx. Budget', value: formattedBudget, step: 'budget' },
        { label: 'Customization', value: customText, step: 'customization' }
      );
      if (service === 'domestic') {
        rows.push({
          label: 'Flight Tickets Required?',
          value: requireFlights,
          step: 'flightNeeded',
        });
      }
      if (resolvedName) {
        rows.push({ label: 'Name', value: resolvedName, step: null });
      }
      if (resolvedPhone) {
        rows.push({ label: 'Phone / WhatsApp', value: resolvedPhone, step: null });
      }

      const whatsappMessage = [
        `Namaste Traveyto Divine Moments!`,
        `I would like to book / enquire about a *${label}*.`,
        '',
        `*Booking Summary:*`,
        ...rows.map((r) => `• ${r.label}: ${r.value}`),
        '',
        `Please share the best itinerary and quote. Thank you!`,
      ].join('\n');

      return { rows, whatsappMessage };
    }

    if (service === 'flight') {
      const travelersLabel =
        flightTotal === 1
          ? '1 Adult (Solo Traveler)'
          : `${flightTotal} Travelers (${flightAdults} ${flightAdults === 1 ? 'Adult' : 'Adults'}, ${flightChildren} ${flightChildren === 1 ? 'Child' : 'Children'})`;

      const rows: SummaryRow[] = [
        { label: 'Service Type', value: 'Flight Ticket', step: null },
        { label: 'From', value: flightFrom.trim(), step: 'flightFrom' },
        { label: 'To', value: flightTo.trim(), step: 'flightTo' },
        { label: 'Trip Type', value: flightTripType, step: 'flightTripType' },
        { label: 'Date of Travel', value: formatReadableDate(flightDate), step: 'flightDate' },
      ];
      if (flightTripType === 'Round Trip') {
        rows.push({
          label: 'Return Date',
          value: formatReadableDate(flightReturnDate),
          step: 'flightReturnDate',
        });
      }
      rows.push(
        { label: 'Travelers', value: travelersLabel, step: 'flightTotal' },
        { label: 'Full Name', value: resolvedName, step: 'flightName' }
      );
      if (resolvedPhone) {
        rows.push({ label: 'Phone / WhatsApp', value: resolvedPhone, step: null });
      }

      const whatsappMessage = [
        `Namaste Traveyto Divine Moments!`,
        `I would like to book a *Flight Ticket*.`,
        '',
        `*Flight Booking Summary:*`,
        ...rows.map((r) => `• ${r.label}: ${r.value}`),
        '',
        `Please share the best available flight options and fares.`,
      ].join('\n');

      return { rows, whatsappMessage };
    }

    // Railway
    const travelersLabel =
      railTotal === 1
        ? '1 Adult (Solo Traveler)'
        : `${railTotal} Travelers (${railAdults} ${railAdults === 1 ? 'Adult' : 'Adults'}, ${railChildren} ${railChildren === 1 ? 'Child' : 'Children'})`;

    const rows: SummaryRow[] = [
      { label: 'Service Type', value: 'Railway Ticket', step: null },
      { label: 'From Station', value: railFrom.trim(), step: 'railFrom' },
      { label: 'To Station', value: railTo.trim(), step: 'railTo' },
      { label: 'Date of Travel', value: formatReadableDate(railDate), step: 'railDate' },
      { label: 'Travelers', value: travelersLabel, step: 'railTotal' },
      {
        label: 'Availability',
        value: 'Train availability to be verified by team',
        step: 'railDate',
      },
    ];
    if (resolvedName) {
      rows.push({ label: 'Name', value: resolvedName, step: null });
    }
    if (resolvedPhone) {
      rows.push({ label: 'Phone / WhatsApp', value: resolvedPhone, step: null });
    }

    const whatsappMessage = [
      `Namaste Traveyto Divine Moments!`,
      `I would like to book a *Railway Ticket*.`,
      '',
      `*Railway Booking Summary:*`,
      ...rows.map((r) => `• ${r.label}: ${r.value}`),
      '',
      `Please share train availability and booking details.`,
    ].join('\n');

    return { rows, whatsappMessage };
  }, [
    service,
    selectedDestinations,
    budgetPerPerson,
    budgetEstimate,
    fromSantaPrefill,
    tourDate,
    tourPeople,
    tourAdults,
    tourChildren,
    mealPlan,
    hotelCategory,
    nights,
    needsCustomization,
    customization,
    requireFlights,
    visaRequired,
    contactName,
    contactPhone,
    flightFrom,
    flightTo,
    flightTripType,
    flightDate,
    flightReturnDate,
    flightName,
    flightTotal,
    flightAdults,
    flightChildren,
    railFrom,
    railTo,
    railDate,
    railTotal,
    railAdults,
    railChildren,
  ]);

  const whatsappUrl = useMemo(
    () => buildWhatsAppUrl(summaryData.whatsappMessage),
    [summaryData.whatsappMessage]
  );

  const handleSubmitEnquiry = async () => {
    if (!service || isSubmitting) return;
    setSubmitError(null);
    setIsSubmitting(true);

    const isTour = service === 'domestic' || service === 'international';
    const numericBudget = Number(String(budgetPerPerson).replace(/[^\d]/g, ''));
    const multiDest = selectedDestinations.join(', ');

    try {
      await saveEnquiryToFirestore({
        source: 'custom-wizard',
        name: (contactName || flightName).trim(),
        city:
          service === 'flight'
            ? flightFrom.trim()
            : service === 'railway'
              ? railFrom.trim()
              : '',
        email: '',
        phone: contactPhone.trim(),
        destination: isTour
          ? multiDest
          : service === 'flight'
            ? `${flightFrom.trim()} → ${flightTo.trim()}`
            : `${railFrom.trim()} → ${railTo.trim()}`,
        vacationType:
          service === 'domestic'
            ? 'Domestic Tour'
            : service === 'international'
              ? `International Tour${visaRequired === 'Yes' ? ' (Visa)' : ''}`
              : service === 'flight'
                ? `Flight Ticket (${flightTripType})`
                : 'Railway Ticket',
        travelDate: isTour
          ? tourDate
          : service === 'flight'
            ? flightDate
            : railDate,
        travelers: isTour
          ? tourPeople
          : service === 'flight'
            ? flightTotal
            : railTotal,
        hotelTier: isTour ? `${hotelCategory} · ${mealPlan.slice(0, 12)}` : '',
        estimatedBudget: isTour && numericBudget ? formatINR(numericBudget) : '',
        whatsappUrl,
      });
    } catch {
      // Enquiry confirmation still displays on-page cleanly; warn subtly if offline.
      setSubmitError(
        'Your enquiry is ready below, though online syncing had a temporary hiccup.'
      );
    } finally {
      setIsSubmitting(false);
      setSubmitted(true);
    }
  };

  const animClass =
    direction === 'forward' ? 'animate-step-forward' : 'animate-step-back';

  const serviceTitle =
    SERVICE_OPTIONS.find((o) => o.id === service)?.title ?? '';

  return (
    <section
      id="plan-trip-wizard"
      className="py-12 lg:py-16 bg-light-surface border-b border-light-outline-variant"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Card Shell */}
        <div className="rounded-2xl overflow-hidden shadow-xl border border-antique-gold/35 bg-light-surface-container-lowest">
          {/* Deep Teal Brand Header */}
          <div className="bg-temple-teal text-light-on-primary px-6 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b-2 border-antique-gold">
            <div className="flex items-center gap-4">
              <TraveytoLogo className="w-14 h-14 shrink-0" variant="inverted" />
              <div>
                <p className="font-label text-[11px] font-semibold uppercase tracking-[0.18em] text-antique-gold">
                  {BRAND_CONTACT.tagline}
                </p>
                <h2 className="font-headline text-[24px] sm:text-[28px] font-bold text-light-on-primary leading-tight">
                  Plan Your Trip &amp; Book Tickets
                </h2>
              </div>
            </div>

            {service && (
              <div className="flex items-center gap-2 self-start sm:self-center">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-on-primary/10 border border-antique-gold/45 font-label text-[12px] font-semibold text-light-on-primary">
                  {serviceTitle}
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-light-on-primary/80 hover:text-light-on-primary hover:bg-light-on-primary/10 font-label text-[12px] font-medium transition-colors cursor-pointer"
                  aria-label="Start over"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            )}
          </div>

          {/* Progress Bar (shown once a service is chosen) */}
          {service && (
            <div className="bg-light-surface-container-low px-6 sm:px-8 py-3.5 border-b border-light-outline-variant flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 font-label text-[13px] font-semibold text-temple-teal hover:text-antique-gold transition-colors cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>
                  {showSummary
                    ? 'Edit Last Step'
                    : stepIndex === 0
                      ? 'All Options'
                      : 'Back'}
                </span>
              </button>

              <div className="flex-1 max-w-xs h-2 rounded-full bg-light-outline-variant/60 overflow-hidden">
                <div
                  className="h-full rounded-full bg-antique-gold transition-all duration-300 ease-out"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <span className="font-label text-[12px] font-semibold text-light-on-surface-variant tabular-nums shrink-0">
                {showSummary ? 'Summary' : `Step ${stepIndex + 1} of ${totalSteps}`}
              </span>
            </div>
          )}

          {/* Dynamic Body */}
          <div className="p-6 sm:p-8 lg:p-10 min-h-[340px] flex flex-col justify-center">
            {/* Step 0: 4 Selectable Service Cards */}
            {!service && (
              <div key="service-select" className={`${animClass} flex flex-col gap-6`}>
                <div className="text-center max-w-xl mx-auto">
                  <h3 className="font-headline text-[22px] sm:text-[26px] font-bold text-temple-teal">
                    How can we help you travel today?
                  </h3>
                  <p className="font-body text-[14px] text-light-on-surface-variant mt-1.5">
                    Choose an option below and answer a few quick questions one step at a time to get an instant WhatsApp booking summary.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SERVICE_OPTIONS.map((opt) => {
                    const Icon = opt.icon;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => selectService(opt.id)}
                        className="group relative text-left rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-5 flex items-start gap-4 hover:border-antique-gold hover:bg-light-surface-container-low/60 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-antique-gold transition-all duration-200 cursor-pointer"
                      >
                        <span className="w-12 h-12 rounded-xl bg-temple-teal text-light-on-primary flex items-center justify-center shrink-0 group-hover:bg-antique-gold transition-colors">
                          <Icon className="w-6 h-6" aria-hidden="true" />
                        </span>
                        <div className="flex-1 min-w-0">
                          <span className="inline-block font-label text-[11px] font-semibold uppercase tracking-wider text-antique-gold">
                            {opt.badge}
                          </span>
                          <h4 className="font-headline text-[19px] font-bold text-temple-teal mt-0.5 leading-snug">
                            {opt.title}
                          </h4>
                          <p className="font-body text-[13px] text-light-on-surface-variant mt-1 leading-relaxed">
                            {opt.subtitle}
                          </p>
                        </div>
                        <ArrowRight
                          className="w-5 h-5 text-light-outline group-hover:text-antique-gold group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* FLOW A: DESTINATION */}
            {currentStepId === 'destination' && (
              <div key="destination" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    {tourService === 'domestic'
                      ? 'Domestic Tour · Destination'
                      : 'International Tour · Destination'}
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Where would you like to travel?
                  </h3>
                  <p className="font-body text-[14px] text-light-on-surface-variant mt-1">
                    Choose one or more top tourist places from any{' '}
                    {tourService === 'domestic'
                      ? 'State / Union Territory'
                      : 'country'}
                    , or add your own custom destinations.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface">
                      {tourService === 'domestic'
                        ? 'Search / Add Custom Destination'
                        : 'Search / Add Custom Country or City'}
                    </span>
                    <div className="flex items-stretch gap-2">
                      <div className="relative flex-1">
                        <MapPin
                          className="w-4 h-4 text-antique-gold absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          type="text"
                          value={destination}
                          onChange={(e) => {
                            const nextVal = e.target.value;
                            setDestination(nextVal);
                            setErrorMsg(null);
                            const match = matchRegionGuide(nextVal, tourService);
                            if (match) setSelectedRegion(match.name);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              if (destination.trim()) {
                                addCustomDestination(destination);
                              } else {
                                handleNext();
                              }
                            }
                          }}
                          placeholder={
                            tourService === 'domestic'
                              ? 'e.g., Himachal Pradesh, Manali...'
                              : 'e.g., Bali, Australia, Dubai...'
                          }
                          className="w-full rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest pl-10 pr-3.5 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => addCustomDestination(destination)}
                        disabled={!destination.trim()}
                        className="inline-flex items-center gap-1 px-4 rounded-lg bg-temple-teal text-light-on-primary font-label text-[13px] font-semibold hover:bg-antique-gold disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Add</span>
                      </button>
                    </div>
                  </label>

                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-[12px] font-semibold text-light-on-surface">
                      Browse top places by{' '}
                      {tourService === 'domestic' ? 'State / UT' : 'Country'}
                    </span>
                    <select
                      value={selectedRegion}
                      onChange={(e) => {
                        setSelectedRegion(e.target.value);
                        setErrorMsg(null);
                      }}
                      className="w-full rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                    >
                      <option value="">
                        {tourService === 'domestic'
                          ? '-- Choose State / UT --'
                          : '-- Choose Country --'}
                      </option>
                      {regionList.map((r) => (
                        <option key={r.name} value={r.name}>
                          {r.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {/* Selected Destinations Chip Strip */}
                {selectedDestinations.length > 0 && (
                  <div className="rounded-xl bg-temple-teal/5 border border-temple-teal/20 p-3.5 flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-label text-[12px] font-semibold text-temple-teal">
                        Selected destinations ({selectedDestinations.length}):
                      </span>
                      <button
                        type="button"
                        onClick={() => setSelectedDestinations([])}
                        className="font-label text-[11.5px] font-semibold text-light-on-surface-variant hover:text-temple-teal underline cursor-pointer"
                      >
                        Clear all
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedDestinations.map((place) => (
                        <span
                          key={place}
                          className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-full bg-antique-gold text-on-antique-gold font-label text-[12.5px] font-semibold shadow-sm"
                        >
                          <span>{place}</span>
                          <button
                            type="button"
                            onClick={() => removeDestination(place)}
                            aria-label={`Remove ${place}`}
                            className="w-4 h-4 rounded-full hover:bg-black/15 flex items-center justify-center cursor-pointer"
                          >
                            <X className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Region Pills */}
                <div className="flex flex-col gap-2">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
                    Browse popular{' '}
                    {tourService === 'domestic' ? 'States / UTs' : 'countries'}:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {regionList.slice(0, 9).map((r) => {
                      const active = selectedRegion === r.name;
                      return (
                        <button
                          key={r.name}
                          type="button"
                          onClick={() => {
                            setSelectedRegion(r.name);
                            setErrorMsg(null);
                          }}
                          className={`px-3.5 py-1.5 rounded-full font-label text-[12.5px] font-semibold border transition-colors cursor-pointer ${
                            active
                              ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                              : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                          }`}
                        >
                          {r.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contextual Top Tourist Places Multi-Select Pills */}
                {matchedRegion && (
                  <div className="rounded-xl bg-light-surface-container-low border border-antique-gold/50 p-4 flex flex-col gap-2.5 animate-fade-in">
                    <div className="flex items-center gap-2 text-temple-teal">
                      <Sparkles className="w-4 h-4 text-antique-gold" aria-hidden="true" />
                      <span className="font-label text-[13px] font-semibold">
                        Top tourist places in {matchedRegion.name} — select one or more:
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {matchedRegion.spots.map((spot) => {
                        const picked = selectedDestinations.some(
                          (d) => d.toLowerCase() === spot.toLowerCase()
                        );
                        return (
                          <button
                            key={spot}
                            type="button"
                            aria-pressed={picked}
                            onClick={() => toggleDestination(spot)}
                            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full font-label text-[12.5px] font-semibold border transition-all cursor-pointer ${
                              picked
                                ? 'bg-antique-gold text-on-antique-gold border-antique-gold shadow-sm'
                                : 'bg-light-surface-container-lowest text-temple-teal border-antique-gold/40 hover:border-antique-gold hover:bg-antique-gold/10'
                            }`}
                          >
                            <span
                              className={`w-4 h-4 rounded flex items-center justify-center border transition-colors ${
                                picked
                                  ? 'bg-light-on-primary border-light-on-primary text-antique-gold'
                                  : 'border-antique-gold/60 bg-transparent'
                              }`}
                            >
                              {picked && (
                                <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                              )}
                            </span>
                            <span>{spot}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: BUDGET */}
            {currentStepId === 'budget' && (
              <div key="budget" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Budget · Per Person
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    What is your minimum / approximate budget per person?
                  </h3>
                </div>

                {/* Realistic Estimate Range Card */}
                <div className="rounded-xl bg-temple-teal text-light-on-primary p-5 border border-antique-gold/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-label text-[11px] font-semibold uppercase tracking-wider text-antique-gold">
                      Estimated Budget Range for{' '}
                      {selectedDestinations.join(', ') || 'your trip'}
                    </p>
                    <p className="font-headline text-[26px] font-bold mt-0.5 tabular-nums">
                      {formatINR(budgetEstimate.min)} –{' '}
                      {formatINR(budgetEstimate.max)}{' '}
                      <span className="font-body text-[14px] font-normal text-light-on-primary/80">
                        / person
                      </span>
                    </p>
                    <p className="font-body text-[12.5px] text-light-on-primary/80 mt-1">
                      {budgetEstimate.note}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {budgetEstimate.presets.map((amt) => {
                    const active = String(amt) === budgetPerPerson;
                    return (
                      <button
                        key={amt}
                        type="button"
                        onClick={() => {
                          setBudgetPerPerson(String(amt));
                          setErrorMsg(null);
                        }}
                        className={`px-4 py-2 rounded-full font-label text-[13px] font-semibold border tabular-nums transition-colors cursor-pointer ${
                          active
                            ? 'bg-antique-gold text-on-antique-gold border-antique-gold'
                            : 'bg-light-surface-container-low text-temple-teal border-light-outline-variant hover:border-antique-gold'
                        }`}
                      >
                        Approx. {formatINR(amt)}
                      </button>
                    );
                  })}
                </div>

                <label className="flex flex-col gap-1.5 max-w-sm">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface">
                    Or enter your budget per person (₹)
                  </span>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={budgetPerPerson}
                    onChange={(e) => {
                      setBudgetPerPerson(e.target.value);
                      setErrorMsg(null);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleNext();
                    }}
                    placeholder={`e.g., ${budgetEstimate.min}`}
                    className="w-full rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[16px] text-light-on-surface tabular-nums focus:border-temple-teal focus:outline-none"
                  />
                </label>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: TRAVEL DATE */}
            {currentStepId === 'travelDate' && (
              <div key="travelDate" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Schedule · Travel Date
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    When are you planning to travel?
                  </h3>
                </div>

                <label className="flex flex-col gap-1.5 max-w-xs">
                  <span className="font-label text-[12px] font-semibold text-light-on-surface flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-antique-gold" aria-hidden="true" />
                    Preferred Departure Date
                  </span>
                  <input
                    type="date"
                    min={todayIso}
                    value={tourDate}
                    onChange={(e) => {
                      setTourDate(e.target.value);
                      setErrorMsg(null);
                    }}
                    className="w-full rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface tabular-nums focus:border-temple-teal focus:outline-none"
                  />
                </label>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: NO. OF PEOPLE */}
            {currentStepId === 'people' && (
              <div key="people" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Group Size · Travelers
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    How many people are travelling?
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                    <button
                      type="button"
                      onClick={() => handleTourTotalChange(tourPeople - 1)}
                      aria-label="Decrease travelers"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={tourPeople}
                      onChange={(e) => handleTourTotalChange(Number(e.target.value))}
                      className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums focus:outline-none"
                      aria-label="Number of people"
                    />
                    <button
                      type="button"
                      onClick={() => handleTourTotalChange(tourPeople + 1)}
                      aria-label="Increase travelers"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 4, 6, 10].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleTourTotalChange(num)}
                        className={`px-3.5 py-2 rounded-full font-label text-[13px] font-semibold border cursor-pointer tabular-nums ${
                          tourPeople === num
                            ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                            : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                        }`}
                      >
                        {num === 1 ? '1 (Solo)' : num}
                      </button>
                    ))}
                  </div>
                </div>

                {tourPeople === 1 ? (
                  <p className="inline-flex items-center gap-2 self-start px-4 py-2 rounded-full bg-antique-gold/15 border border-antique-gold/45 font-label text-[13px] font-semibold text-temple-teal">
                    <Users className="w-4 h-4 text-antique-gold" aria-hidden="true" />
                    <span>Recorded as 1 Adult (Solo Traveler) — Adults &amp; Children split skipped.</span>
                  </p>
                ) : (
                  <p className="font-body text-[13.5px] text-light-on-surface-variant">
                    Next, you will specify the <strong>No. of Adults</strong> and{' '}
                    <strong>No. of Children</strong>.
                  </p>
                )}

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: TOUR ADULTS (ONLY IF 2+) */}
            {currentStepId === 'tourAdults' && (
              <div key="tourAdults" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Group Size · Adults (Total: {tourPeople})
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    No. of Adults?
                  </h3>
                </div>

                <div className="inline-flex items-center self-start rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                  <button
                    type="button"
                    onClick={() => handleTourAdultsChange(tourAdults - 1)}
                    aria-label="Decrease adults"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums">
                    {tourAdults}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTourAdultsChange(tourAdults + 1)}
                    aria-label="Increase adults"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Auto-remaining children: <strong>{tourChildren}</strong>
                </p>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: TOUR CHILDREN (ONLY IF 2+) */}
            {currentStepId === 'tourChildren' && (
              <div key="tourChildren" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Group Size · Children (Total: {tourPeople})
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    No. of Children?
                  </h3>
                </div>

                <div className="inline-flex items-center self-start rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                  <button
                    type="button"
                    onClick={() => handleTourChildrenChange(tourChildren - 1)}
                    aria-label="Decrease children"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums">
                    {tourChildren}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleTourChildrenChange(tourChildren + 1)}
                    aria-label="Increase children"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Total split: <strong>{tourAdults}</strong>{' '}
                  {tourAdults === 1 ? 'Adult' : 'Adults'} +{' '}
                  <strong>{tourChildren}</strong>{' '}
                  {tourChildren === 1 ? 'Child' : 'Children'} ={' '}
                  <strong>{tourPeople}</strong>
                </p>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: MEAL PLAN */}
            {currentStepId === 'mealPlan' && (
              <div key="mealPlan" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Dining · Meal Plan
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Which meal plan would you prefer?
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(
                    [
                      {
                        value: '3-time meal (Breakfast, Lunch & Dinner)' as MealPlan,
                        title: '3-time meal',
                        desc: 'Breakfast, Lunch & Dinner',
                      },
                      {
                        value: '2-time meal (Breakfast & Dinner)' as MealPlan,
                        title: '2-time meal',
                        desc: 'Breakfast & Dinner',
                      },
                    ]
                  ).map((opt) => {
                    const active = mealPlan === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setMealPlan(opt.value);
                          advance();
                        }}
                        className={`text-left rounded-xl border-2 p-5 flex items-start gap-4 transition-all cursor-pointer ${
                          active
                            ? 'border-antique-gold bg-antique-gold/10 shadow-sm'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-antique-gold'
                        }`}
                      >
                        <span className="w-11 h-11 rounded-lg bg-temple-teal text-light-on-primary flex items-center justify-center shrink-0">
                          <Utensils className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <span className="block font-headline text-[19px] font-bold text-temple-teal">
                            {opt.title}
                          </span>
                          <span className="block font-body text-[13.5px] text-light-on-surface-variant mt-0.5">
                            {opt.desc}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: HOTEL CATEGORY */}
            {currentStepId === 'hotelCategory' && (
              <div key="hotelCategory" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Accommodation · Stay Class
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Select your preferred hotel category
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(
                    [
                      { value: '3 Star' as HotelCategory, note: 'Clean, comfortable verified stays' },
                      { value: '4 Star' as HotelCategory, note: 'Premium comfort & great locations' },
                      { value: '5 Star' as HotelCategory, note: 'Luxury resorts & signature hospitality' },
                    ]
                  ).map((opt) => {
                    const active = hotelCategory === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setHotelCategory(opt.value);
                          advance();
                        }}
                        className={`text-left rounded-xl border-2 p-5 flex flex-col gap-2 transition-all cursor-pointer ${
                          active
                            ? 'border-antique-gold bg-antique-gold/10 shadow-sm'
                            : 'border-light-outline-variant bg-light-surface-container-lowest hover:border-antique-gold'
                        }`}
                      >
                        <BedDouble className="w-6 h-6 text-antique-gold" aria-hidden="true" />
                        <span className="font-headline text-[20px] font-bold text-temple-teal">
                          {opt.value}
                        </span>
                        <span className="font-body text-[12.5px] text-light-on-surface-variant">
                          {opt.note}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: NO. OF NIGHTS */}
            {currentStepId === 'nights' && (
              <div key="nights" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Duration · Nights &amp; Days
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    How many nights would you like to stay?
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                    <button
                      type="button"
                      onClick={() => setNights((n) => Math.max(1, n - 1))}
                      aria-label="Decrease nights"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <span className="px-5 font-headline text-[20px] font-bold text-temple-teal tabular-nums whitespace-nowrap">
                      {nights} {nights === 1 ? 'Night' : 'Nights'} / {nights + 1} Days
                    </span>
                    <button
                      type="button"
                      onClick={() => setNights((n) => Math.min(20, n + 1))}
                      aria-label="Increase nights"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center hover:bg-light-surface-container cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {NIGHT_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setNights(n)}
                      className={`px-3.5 py-2 rounded-full font-label text-[12.5px] font-semibold border cursor-pointer tabular-nums ${
                        nights === n
                          ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                      }`}
                    >
                      {n} Nights / {n + 1} Days
                    </button>
                  ))}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW A: CUSTOMIZATION */}
            {currentStepId === 'customization' && (
              <div key="customization" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Personal Touch · Optional
                  </p>
                  <h3 className="font-headline text-[22px] sm:text-[26px] font-bold text-temple-teal mt-1 leading-snug">
                    Would you like any customization for your trip (e.g., private cab, candlelight dinner, specific sightseeing, adventure activities), or should we proceed to the next step?
                  </h3>
                </div>

                <textarea
                  rows={4}
                  value={customization}
                  onChange={(e) => setCustomization(e.target.value)}
                  placeholder="Share any special requests — honeymoon decor, pure veg / Jain food, wheelchair assistance, rafting, photography, etc."
                  className="w-full rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-4 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none resize-none"
                />

                <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCustomization('');
                      advance();
                    }}
                    className="px-5 py-2.5 rounded-full border-2 border-light-outline-variant text-temple-teal font-label text-[14px] font-semibold hover:border-temple-teal transition-colors cursor-pointer"
                  >
                    Skip / Proceed
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[14px] font-semibold transition-colors cursor-pointer"
                  >
                    <span>Next Step</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* FLOW A: FLIGHT TICKETS */}
            {currentStepId === 'flightNeeded' && (
              <div key="flightNeeded" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Add-On · Air Travel
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Do you also require flight tickets?
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                  {(['Yes', 'No'] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() => {
                        setRequireFlights(choice);
                        advance({ nextIsSummary: true });
                      }}
                      className={`rounded-xl border-2 px-6 py-5 font-headline text-[20px] font-bold flex items-center justify-center gap-2.5 transition-all cursor-pointer ${
                        requireFlights === choice
                          ? 'border-antique-gold bg-antique-gold/10 text-temple-teal'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-temple-teal hover:border-antique-gold'
                      }`}
                    >
                      <Plane className="w-5 h-5 text-antique-gold" aria-hidden="true" />
                      <span>{choice}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* FLOW B: FLIGHT FROM */}
            {currentStepId === 'flightFrom' && (
              <div key="flightFrom" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Departure
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    From (Departure City / Airport)?
                  </h3>
                </div>

                <input
                  type="text"
                  value={flightFrom}
                  onChange={(e) => {
                    setFlightFrom(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNext();
                  }}
                  placeholder="e.g., Nagpur (NAG), Mumbai (BOM), New Delhi (DEL)"
                  className="w-full max-w-lg rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  {POPULAR_AIRPORTS.slice(0, 10).map((ap) => (
                    <button
                      key={ap}
                      type="button"
                      onClick={() => {
                        setFlightFrom(ap);
                        setErrorMsg(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-full font-label text-[12.5px] font-semibold border cursor-pointer ${
                        flightFrom === ap
                          ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                      }`}
                    >
                      {ap}
                    </button>
                  ))}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW B: FLIGHT TO */}
            {currentStepId === 'flightTo' && (
              <div key="flightTo" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Destination
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    To (Destination City / Airport)?
                  </h3>
                </div>

                <input
                  type="text"
                  value={flightTo}
                  onChange={(e) => {
                    setFlightTo(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNext();
                  }}
                  placeholder="e.g., Goa (GOI), Dubai (DXB), Singapore (SIN)"
                  className="w-full max-w-lg rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  {POPULAR_AIRPORTS.map((ap) => (
                    <button
                      key={ap}
                      type="button"
                      onClick={() => {
                        setFlightTo(ap);
                        setErrorMsg(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-full font-label text-[12.5px] font-semibold border cursor-pointer ${
                        flightTo === ap
                          ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                      }`}
                    >
                      {ap}
                    </button>
                  ))}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW B: TRIP TYPE */}
            {currentStepId === 'flightTripType' && (
              <div key="flightTripType" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Trip Type
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Is this a Round Trip or One Way flight?
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-lg">
                  {(['Round Trip', 'One Way'] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setFlightTripType(type);
                        if (type === 'One Way') setFlightReturnDate('');
                        advance();
                      }}
                      className={`rounded-xl border-2 px-6 py-5 font-headline text-[20px] font-bold transition-all cursor-pointer ${
                        flightTripType === type
                          ? 'border-antique-gold bg-antique-gold/10 text-temple-teal'
                          : 'border-light-outline-variant bg-light-surface-container-lowest text-temple-teal hover:border-antique-gold'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* FLOW B: FLIGHT DATE */}
            {currentStepId === 'flightDate' && (
              <div key="flightDate" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Departure Date
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Select your Date of Travel
                  </h3>
                </div>

                <input
                  type="date"
                  min={todayIso}
                  value={flightDate}
                  onChange={(e) => {
                    setFlightDate(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full max-w-xs rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface tabular-nums focus:border-temple-teal focus:outline-none"
                />

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW B: FLIGHT RETURN DATE (ONLY IF ROUND TRIP) */}
            {currentStepId === 'flightReturnDate' && (
              <div key="flightReturnDate" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Return Date
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Select your Return Date
                  </h3>
                </div>

                <input
                  type="date"
                  min={flightDate || todayIso}
                  value={flightReturnDate}
                  onChange={(e) => {
                    setFlightReturnDate(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full max-w-xs rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface tabular-nums focus:border-temple-teal focus:outline-none"
                />

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW B: FULL NAME */}
            {currentStepId === 'flightName' && (
              <div key="flightName" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Passenger Details
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    What is your Full Name?
                  </h3>
                </div>

                <input
                  type="text"
                  value={flightName}
                  onChange={(e) => {
                    setFlightName(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNext();
                  }}
                  placeholder="Enter name as on Govt. ID / Passport"
                  className="w-full max-w-md rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                />

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW B: FLIGHT TOTAL TRAVELERS */}
            {currentStepId === 'flightTotal' && (
              <div key="flightTotal" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Travelers
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Total No. of Travelers?
                  </h3>
                  <p className="font-body text-[13.5px] text-light-on-surface-variant mt-1">
                    {flightTotal === 1
                      ? 'Solo traveler selected — we will record 1 Adult and jump straight to your Booking Summary.'
                      : 'Next, you can specify the Adults and Children split.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                    <button
                      type="button"
                      onClick={() => handleFlightTotalChange(flightTotal - 1)}
                      aria-label="Decrease travelers"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={flightTotal}
                      onChange={(e) => handleFlightTotalChange(Number(e.target.value))}
                      className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleFlightTotalChange(flightTotal + 1)}
                      aria-label="Increase travelers"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleFlightTotalChange(num)}
                        className={`px-3.5 py-2 rounded-full font-label text-[13px] font-semibold border cursor-pointer tabular-nums ${
                          flightTotal === num
                            ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                            : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                        }`}
                      >
                        {num === 1 ? '1 (Solo)' : num}
                      </button>
                    ))}
                  </div>
                </div>

                <StepFooter
                  errorMsg={errorMsg}
                  onNext={handleNext}
                  nextLabel={
                    flightTotal === 1 ? 'View Booking Summary' : 'Next Step'
                  }
                />
              </div>
            )}

            {/* FLOW B: FLIGHT ADULTS */}
            {currentStepId === 'flightAdults' && (
              <div key="flightAdults" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Adults (Total: {flightTotal})
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    No. of Adults?
                  </h3>
                </div>

                <div className="inline-flex items-center self-start rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                  <button
                    type="button"
                    onClick={() => handleFlightAdultsChange(flightAdults - 1)}
                    aria-label="Decrease adults"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums">
                    {flightAdults}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleFlightAdultsChange(flightAdults + 1)}
                    aria-label="Increase adults"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Auto-remaining children: <strong>{flightChildren}</strong>
                </p>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW B: FLIGHT CHILDREN */}
            {currentStepId === 'flightChildren' && (
              <div key="flightChildren" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Flight Ticket · Children (Total: {flightTotal})
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    No. of Children?
                  </h3>
                </div>

                <div className="inline-flex items-center self-start rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                  <button
                    type="button"
                    onClick={() => handleFlightChildrenChange(flightChildren - 1)}
                    aria-label="Decrease children"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums">
                    {flightChildren}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleFlightChildrenChange(flightChildren + 1)}
                    aria-label="Increase children"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Total split: <strong>{flightAdults}</strong>{' '}
                  {flightAdults === 1 ? 'Adult' : 'Adults'} +{' '}
                  <strong>{flightChildren}</strong>{' '}
                  {flightChildren === 1 ? 'Child' : 'Children'} ={' '}
                  <strong>{flightTotal}</strong>
                </p>

                <StepFooter
                  errorMsg={errorMsg}
                  onNext={handleNext}
                  nextLabel="View Booking Summary"
                />
              </div>
            )}

            {/* FLOW C: RAIL FROM */}
            {currentStepId === 'railFrom' && (
              <div key="railFrom" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Railway Ticket · Boarding Station
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    From Station?
                  </h3>
                </div>

                <input
                  type="text"
                  value={railFrom}
                  onChange={(e) => {
                    setRailFrom(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNext();
                  }}
                  placeholder="e.g., Nagpur Jn (NGP), Mumbai CSMT, New Delhi (NDLS)"
                  className="w-full max-w-lg rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  {POPULAR_STATIONS.slice(0, 10).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setRailFrom(st);
                        setErrorMsg(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-full font-label text-[12.5px] font-semibold border cursor-pointer ${
                        railFrom === st
                          ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW C: RAIL TO */}
            {currentStepId === 'railTo' && (
              <div key="railTo" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Railway Ticket · Destination Station
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    To Station?
                  </h3>
                </div>

                <input
                  type="text"
                  value={railTo}
                  onChange={(e) => {
                    setRailTo(e.target.value);
                    setErrorMsg(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleNext();
                  }}
                  placeholder="e.g., Varanasi Jn (BSB), Ayodhya Cantt (AYC), Jaipur Jn"
                  className="w-full max-w-lg rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface focus:border-temple-teal focus:outline-none"
                />

                <div className="flex flex-wrap gap-2">
                  {POPULAR_STATIONS.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => {
                        setRailTo(st);
                        setErrorMsg(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-full font-label text-[12.5px] font-semibold border cursor-pointer ${
                        railTo === st
                          ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                          : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW C: RAIL DATE */}
            {currentStepId === 'railDate' && (
              <div key="railDate" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Railway Ticket · Travel Date
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Select your Date of Travel
                  </h3>
                </div>

                <input
                  type="date"
                  min={todayIso}
                  value={railDate}
                  onChange={(e) => {
                    setRailDate(e.target.value);
                    setErrorMsg(null);
                  }}
                  className="w-full max-w-xs rounded-lg border-2 border-light-outline-variant bg-light-surface-container-lowest px-4 py-3 font-body text-[15px] text-light-on-surface tabular-nums focus:border-temple-teal focus:outline-none"
                />

                <div className="rounded-xl bg-light-surface-container-low border border-antique-gold/45 p-4 flex flex-col gap-3 max-w-xl">
                  <p className="font-body text-[13.5px] text-light-on-surface-variant leading-relaxed">
                    Live train availability and seat confirmation for your selected route &amp; date will be verified by our Traveyto Divine Moments team.
                  </p>
                  <a
                    href={IRCTC_TRAIN_SEARCH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 self-start px-4 py-2 rounded-full border-2 border-temple-teal text-temple-teal hover:bg-temple-teal hover:text-light-on-primary font-label text-[13px] font-semibold transition-colors whitespace-nowrap"
                  >
                    <Train className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Check Live Trains on IRCTC</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW C: RAIL TOTAL TRAVELERS */}
            {currentStepId === 'railTotal' && (
              <div key="railTotal" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Railway Ticket · Travelers
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    Total No. of Travelers?
                  </h3>
                  <p className="font-body text-[13.5px] text-light-on-surface-variant mt-1">
                    {railTotal === 1
                      ? 'Solo traveler selected — we will record 1 Adult and jump straight to your Booking Summary.'
                      : 'Next, you can specify the Adults and Children split.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                    <button
                      type="button"
                      onClick={() => handleRailTotalChange(railTotal - 1)}
                      aria-label="Decrease travelers"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      value={railTotal}
                      onChange={(e) => handleRailTotalChange(Number(e.target.value))}
                      className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleRailTotalChange(railTotal + 1)}
                      aria-label="Increase travelers"
                      className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {[1, 2, 3, 4, 6].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => handleRailTotalChange(num)}
                        className={`px-3.5 py-2 rounded-full font-label text-[13px] font-semibold border cursor-pointer tabular-nums ${
                          railTotal === num
                            ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                            : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant hover:border-antique-gold'
                        }`}
                      >
                        {num === 1 ? '1 (Solo)' : num}
                      </button>
                    ))}
                  </div>
                </div>

                <StepFooter
                  errorMsg={errorMsg}
                  onNext={handleNext}
                  nextLabel={
                    railTotal === 1 ? 'View Booking Summary' : 'Next Step'
                  }
                />
              </div>
            )}

            {/* FLOW C: RAIL ADULTS */}
            {currentStepId === 'railAdults' && (
              <div key="railAdults" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Railway Ticket · Adults (Total: {railTotal})
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    No. of Adults?
                  </h3>
                </div>

                <div className="inline-flex items-center self-start rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                  <button
                    type="button"
                    onClick={() => handleRailAdultsChange(railAdults - 1)}
                    aria-label="Decrease adults"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums">
                    {railAdults}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRailAdultsChange(railAdults + 1)}
                    aria-label="Increase adults"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Auto-remaining children: <strong>{railChildren}</strong>
                </p>

                <StepFooter errorMsg={errorMsg} onNext={handleNext} />
              </div>
            )}

            {/* FLOW C: RAIL CHILDREN */}
            {currentStepId === 'railChildren' && (
              <div key="railChildren" className={`${animClass} flex flex-col gap-5`}>
                <div>
                  <p className="font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                    Railway Ticket · Children (Total: {railTotal})
                  </p>
                  <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                    No. of Children?
                  </h3>
                </div>

                <div className="inline-flex items-center self-start rounded-xl border-2 border-light-outline-variant bg-light-surface-container-lowest p-1.5">
                  <button
                    type="button"
                    onClick={() => handleRailChildrenChange(railChildren - 1)}
                    aria-label="Decrease children"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="w-16 text-center font-headline text-[24px] font-bold text-temple-teal tabular-nums">
                    {railChildren}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRailChildrenChange(railChildren + 1)}
                    aria-label="Increase children"
                    className="w-10 h-10 rounded-lg bg-light-surface-container-low text-temple-teal flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="font-body text-[13px] text-light-on-surface-variant">
                  Total split: <strong>{railAdults}</strong>{' '}
                  {railAdults === 1 ? 'Adult' : 'Adults'} +{' '}
                  <strong>{railChildren}</strong>{' '}
                  {railChildren === 1 ? 'Child' : 'Children'} ={' '}
                  <strong>{railTotal}</strong>
                </p>

                <StepFooter
                  errorMsg={errorMsg}
                  onNext={handleNext}
                  nextLabel="View Booking Summary"
                />
              </div>
            )}

            {/* FINAL STEP: BOOKING SUMMARY & ON-PAGE SUBMIT */}
            {showSummary && service && !submitted && (
              <div key="summary" className={`${animClass} flex flex-col gap-6`}>
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold uppercase tracking-wider text-antique-gold">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Review &amp; Submit</span>
                    </p>
                    <h3 className="font-headline text-[24px] sm:text-[28px] font-bold text-temple-teal mt-1">
                      Your Booking Summary
                    </h3>
                  </div>

                  <button
                    type="button"
                    onClick={goBack}
                    className="inline-flex items-center gap-1.5 self-start px-4 py-2 rounded-full border-2 border-light-outline-variant text-temple-teal font-label text-[13px] font-semibold hover:border-temple-teal cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </button>
                </div>

                <dl className="divide-y divide-light-outline-variant rounded-xl border border-antique-gold/45 bg-light-surface-container-low/60 overflow-hidden">
                  {summaryData.rows.map((row) => (
                    <div
                      key={row.label}
                      className="px-4 sm:px-5 py-3.5 flex items-start justify-between gap-4"
                    >
                      <dt className="font-label text-[12.5px] font-semibold text-light-on-surface-variant shrink-0">
                        {row.label}
                      </dt>
                      <dd className="flex items-center gap-2.5 text-right">
                        {row.label === 'Visa Required' ? (
                          <div className="inline-flex rounded-full bg-light-surface-container-lowest p-0.5 border border-light-outline-variant">
                            {(['No', 'Yes'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setVisaRequired(opt)}
                                className={`px-3 py-0.5 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                                  visaRequired === opt
                                    ? 'bg-temple-teal text-light-on-primary'
                                    : 'text-temple-teal hover:bg-light-surface-container'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        ) : (
                          <>
                            <span className="font-body text-[14px] font-semibold text-temple-teal">
                              {row.value}
                            </span>
                            {row.step !== null && (
                              <button
                                type="button"
                                onClick={() => jumpToStep(row.step!)}
                                aria-label={`Edit ${row.label}`}
                                className="text-antique-gold hover:text-temple-teal transition-colors cursor-pointer shrink-0"
                              >
                                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            )}
                          </>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>

                {(service === 'domestic' || service === 'international') && (
                  <div className="rounded-xl bg-antique-gold/10 border border-antique-gold/45 p-4 flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <span className="font-label text-[13.5px] font-bold text-temple-teal">
                        Need to tweak your customization note?
                      </span>
                      <div className="inline-flex self-start sm:self-auto rounded-full bg-light-surface-container-lowest p-0.5 border border-antique-gold/60 shrink-0">
                        {(['No', 'Yes'] as const).map((opt) => {
                          const isCustomActive =
                            needsCustomization === 'Yes' ||
                            customization.trim().length > 0;
                          const selected =
                            opt === 'Yes' ? isCustomActive : !isCustomActive;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                setNeedsCustomization(opt);
                                if (opt === 'No') setCustomization('');
                              }}
                              className={`px-3.5 py-1 rounded-full font-label text-[12px] font-semibold transition-colors cursor-pointer ${
                                selected
                                  ? 'bg-temple-teal text-light-on-primary'
                                  : 'text-temple-teal hover:bg-light-surface-container'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    {(needsCustomization === 'Yes' ||
                      customization.trim().length > 0) && (
                      <textarea
                        rows={2}
                        value={customization}
                        onChange={(e) => {
                          setCustomization(e.target.value);
                          if (e.target.value.trim()) {
                            setNeedsCustomization('Yes');
                          }
                        }}
                        placeholder="e.g., private cab, candlelight dinner, Jain food, adventure activities..."
                        className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-body text-[13.5px] text-light-on-surface focus:border-temple-teal focus:outline-none resize-none"
                      />
                    )}
                  </div>
                )}

                {service === 'railway' && (
                  <div className="rounded-xl bg-light-surface-container-low border border-antique-gold/45 px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <p className="font-body text-[13px] text-light-on-surface-variant">
                      Want to check live train options for your route before submitting?
                    </p>
                    <a
                      href={IRCTC_TRAIN_SEARCH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 self-start sm:self-center px-4 py-2 rounded-full border-2 border-temple-teal text-temple-teal hover:bg-temple-teal hover:text-light-on-primary font-label text-[13px] font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <Train className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Check Live Trains on IRCTC</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={resetAll}
                    className="px-5 py-3.5 rounded-full border-2 border-light-outline-variant text-temple-teal font-label text-[14px] font-semibold hover:border-temple-teal transition-colors cursor-pointer"
                  >
                    Start Another Booking
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmitEnquiry}
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[15px] font-bold shadow-md disabled:opacity-60 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>
                      {isSubmitting
                        ? 'Submitting...'
                        : 'Confirm & Submit Enquiry'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* POST-SUBMIT CONFIRMATION & OPTIONAL WHATSAPP PROMPT */}
            {showSummary && service && submitted && (
              <div
                key="submitted-confirmation"
                role="status"
                className={`${animClass} flex flex-col gap-6`}
              >
                <div className="rounded-xl bg-temple-teal text-light-on-primary p-6 border-2 border-antique-gold flex flex-col items-center text-center gap-2.5">
                  <span className="w-12 h-12 rounded-full bg-antique-gold text-on-antique-gold flex items-center justify-center shadow-sm">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </span>
                  <h3 className="font-headline text-[24px] sm:text-[26px] font-bold text-light-on-primary">
                    Enquiry Submitted
                  </h3>
                  <p className="font-body text-[14.5px] text-light-on-primary/90 max-w-lg leading-relaxed">
                    Thank you! Your enquiry has been submitted successfully. Our Traveyto Divine Moments team will reach out to you shortly.
                  </p>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="rounded-lg bg-light-error/10 border border-light-error/30 px-4 py-2.5 font-body text-[13px] text-light-error text-center"
                  >
                    {submitError}
                  </p>
                )}

                <dl className="divide-y divide-light-outline-variant rounded-xl border border-antique-gold/45 bg-light-surface-container-low/60 overflow-hidden">
                  {summaryData.rows.map((row) => (
                    <div
                      key={row.label}
                      className="px-4 sm:px-5 py-3 flex items-start justify-between gap-4"
                    >
                      <dt className="font-label text-[12.5px] font-semibold text-light-on-surface-variant shrink-0">
                        {row.label}
                      </dt>
                      <dd className="font-body text-[14px] font-semibold text-temple-teal text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="rounded-xl bg-light-surface-container-lowest border-2 border-antique-gold/50 p-5 sm:p-6 flex flex-col items-center text-center gap-4">
                  <p className="font-headline text-[19px] sm:text-[21px] font-bold text-temple-teal">
                    Would you like to connect with us on WhatsApp as well?
                  </p>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[14px] font-bold shadow-sm transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Yes, Connect on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      onClick={resetAll}
                      className="px-6 py-3 rounded-full border-2 border-light-outline-variant text-temple-teal font-label text-[14px] font-semibold hover:border-temple-teal transition-colors cursor-pointer whitespace-nowrap"
                    >
                      No, Thanks
                    </button>
                  </div>
                  {service === 'railway' && (
                    <a
                      href={IRCTC_TRAIN_SEARCH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border-2 border-temple-teal text-temple-teal hover:bg-temple-teal hover:text-light-on-primary font-label text-[13px] font-semibold transition-colors whitespace-nowrap"
                    >
                      <Train className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Check Live Trains on IRCTC</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

interface StepFooterProps {
  errorMsg: string | null;
  onNext: () => void;
  nextLabel?: string;
}

function StepFooter({
  errorMsg,
  onNext,
  nextLabel = 'Next Step',
}: StepFooterProps) {
  return (
    <div className="pt-2 flex flex-col gap-3">
      {errorMsg && (
        <p
          role="alert"
          className="font-body text-[13px] font-medium text-light-error"
        >
          {errorMsg}
        </p>
      )}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNext}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[14px] font-semibold shadow-sm transition-colors cursor-pointer"
        >
          <span>{nextLabel}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
