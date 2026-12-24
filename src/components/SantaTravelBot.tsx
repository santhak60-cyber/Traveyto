import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Compass,
  ExternalLink,
  Globe2,
  MessageCircle,
  Minus,
  Plane,
  Plus,
  RotateCcw,
  Send,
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
  formatReadableDate,
  getTodayIso,
} from '../utils/format';
import { saveEnquiryToFirestore } from '../lib/firestoreRepo';

const IRCTC_TRAIN_SEARCH_URL = 'https://www.irctc.co.in/nget/train-search';

type BotStep =
  | 'service'
  | 'tourDestinations'
  | 'flightFrom'
  | 'flightTo'
  | 'flightTripType'
  | 'railFrom'
  | 'railTo'
  | 'date'
  | 'returnDate'
  | 'travelers'
  | 'adults'
  | 'children'
  | 'contact'
  | 'summary'
  | 'submitted';

interface ChatMessage {
  id: string;
  sender: 'santa' | 'user';
  text: string;
}

interface SantaTravelBotProps {
  visible: boolean;
}

const SERVICE_LABEL: Record<WizardServiceType, string> = {
  domestic: 'Domestic Tour',
  international: 'International Tour',
  flight: 'Flight Ticket',
  railway: 'Railway Ticket',
};

const QUICK_DOMESTIC_SPOTS = DOMESTIC_REGIONS.flatMap((r) =>
  r.spots.slice(0, 2)
).slice(0, 12);

const QUICK_INTL_SPOTS = INTERNATIONAL_REGIONS.flatMap((r) =>
  r.spots.slice(0, 2)
).slice(0, 12);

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
      {/* Red cap body curving up & flopping playfully right */}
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

      {/* Warm face peeking sideways from the left edge */}
      <path
        d="M0 46H44C47 54 48 64 46 76C44 88 38 96 28 100H0V46Z"
        fill="#FBD3B6"
      />

      {/* Fluffy white cap brim */}
      <path
        d="M-2 41C10 38 26 37 44 40C50 41 53 45 52 50C51 54 46 56 40 55C26 53 10 53 -2 55V41Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.2"
      />

      {/* White eyebrow */}
      <path
        d="M21 60C25 57.5 31 57.5 35 60.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Twinkling blinking eyes */}
      <g className="festive-santa-blink" style={{ transformOrigin: '29px 68px' }}>
        <ellipse cx="29" cy="68" rx="3.4" ry="3.8" fill="#1F2937" />
        <circle cx="30.2" cy="66.5" r="1.2" fill="#FFFFFF" />
        <circle cx="27.8" cy="69.2" r="0.55" fill="#FFFFFF" opacity="0.8" />
      </g>
      <g className="festive-santa-blink" style={{ transformOrigin: '13px 68px' }}>
        <ellipse cx="13" cy="68" rx="2.9" ry="3.4" fill="#1F2937" />
        <circle cx="14" cy="66.7" r="1" fill="#FFFFFF" />
      </g>

      {/* Soft rosy cheeks */}
      <ellipse cx="10" cy="77" rx="5" ry="3.2" fill="#F28B82" opacity="0.55" />
      <ellipse cx="36" cy="78" rx="6.2" ry="3.8" fill="#F28B82" opacity="0.6" />

      {/* Cute round nose */}
      <circle cx="22.5" cy="75.5" r="4.8" fill="#F09A7B" />
      <circle cx="24" cy="74" r="1.4" fill="#FDE8D7" opacity="0.85" />

      {/* Fluffy white beard */}
      <path
        d="M-2 82C4 80 12 80 20 84C28 80 41 81 47 88C53 96 49 109 40 113C36 121 25 124 16 121C9 125 2 124 -2 120V82Z"
        fill="#FFFFFF"
        stroke="#E2E8F0"
        strokeWidth="1.2"
      />

      {/* Curled white mustache */}
      <path
        d="M4 83C10 80 18 81 22 85C26 81 35 80 42 84C44 87 42 91 37 91C31 91 26 89 22 86.5C18 89 12 91 6 91C2 90 1 86 4 83Z"
        fill="#FFFFFF"
        stroke="#DDE3EA"
        strokeWidth="1"
      />

      {/* Happy smile */}
      <path
        d="M17 91.5C20 94.5 25 94.5 28 91.5"
        stroke="#C92A2A"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Red mittens gripping the left viewport edge */}
      <g>
        <rect
          x="-2"
          y="26"
          width="7"
          height="14"
          rx="2"
          fill="#FFFFFF"
          stroke="#E2E8F0"
          strokeWidth="1"
        />
        <path
          d="M3 25C10 24 16 28 16 33C16 38 11 41 4 40V25Z"
          fill="#C92A2A"
        />
        <ellipse cx="9" cy="27" rx="3.2" ry="4" fill="#B91C1C" />
      </g>
      <g>
        <rect
          x="-2"
          y="108"
          width="7"
          height="14"
          rx="2"
          fill="#FFFFFF"
          stroke="#E2E8F0"
          strokeWidth="1"
        />
        <path
          d="M3 107C11 106 17 110 17 115C17 120 11 123 4 122V107Z"
          fill="#C92A2A"
        />
        <ellipse cx="9.5" cy="109" rx="3.4" ry="4" fill="#B91C1C" />
      </g>
    </svg>
  );
}

/** Small circular Santa avatar used inside the chat widget header. */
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

export function SantaTravelBot({ visible }: SantaTravelBotProps) {
  const todayIso = useMemo(() => getTodayIso(), []);
  const msgSeqRef = useRef(1);
  const scrollEndRef = useRef<HTMLDivElement>(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [step, setStep] = useState<BotStep>('service');
  const [service, setService] = useState<WizardServiceType | null>(null);

  // Collected booking details
  const [destinations, setDestinations] = useState<string[]>([]);
  const [destInput, setDestInput] = useState('');
  const [fromPoint, setFromPoint] = useState('');
  const [toPoint, setToPoint] = useState('');
  const [tripType, setTripType] = useState<'One Way' | 'Round Trip'>('One Way');
  const [travelDate, setTravelDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [totalTravelers, setTotalTravelers] = useState(1);
  const [adults, setAdults] = useState(1);
  const [children, setChildren] = useState(0);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');

  const [inputError, setInputError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-0',
      sender: 'santa',
      text: "Ho Ho Ho! Merry Christmas & Happy New Year! ❄️✨ I'm Santa, your festive travel assistant at Traveyto Divine Moments. How can I help you plan your journey today?",
    },
  ]);

  const appendMsg = (sender: 'santa' | 'user', text: string) => {
    const id = `m-${msgSeqRef.current++}`;
    setMessages((prev) => [...prev, { id, sender, text }]);
  };

  useEffect(() => {
    if (chatOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages, step, chatOpen]);

  useEffect(() => {
    if (!chatOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setChatOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chatOpen]);

  const resetChat = (closeAfter = false) => {
    setStep('service');
    setService(null);
    setDestinations([]);
    setDestInput('');
    setFromPoint('');
    setToPoint('');
    setTripType('One Way');
    setTravelDate('');
    setReturnDate('');
    setTotalTravelers(1);
    setAdults(1);
    setChildren(0);
    setContactName('');
    setContactPhone('');
    setInputError(null);
    setIsSubmitting(false);
    setMessages([
      {
        id: `welcome-${msgSeqRef.current++}`,
        sender: 'santa',
        text: "Ho Ho Ho! Merry Christmas & Happy New Year! ❄️✨ I'm Santa, your festive travel assistant at Traveyto Divine Moments. How can I help you plan your journey today?",
      },
    ]);
    if (closeAfter) {
      setChatOpen(false);
    }
  };

  const openChat = () => {
    setChatOpen(true);
    setBubbleDismissed(true);
  };

  const handleChooseService = (next: WizardServiceType) => {
    setService(next);
    setInputError(null);
    setDestinations([]);
    setDestInput('');
    setFromPoint('');
    setToPoint('');
    setTravelDate('');
    setReturnDate('');
    setTotalTravelers(1);
    setAdults(1);
    setChildren(0);

    appendMsg('user', SERVICE_LABEL[next]);

    if (next === 'domestic' || next === 'international') {
      appendMsg(
        'santa',
        `Wonderful choice! Which ${next === 'domestic' ? 'Indian destination(s)' : 'international destination(s)'} are on your wish list? You can pick multiple places or type your own.`
      );
      setStep('tourDestinations');
    } else if (next === 'flight') {
      appendMsg('santa', 'Exciting! From which city or airport will you be flying?');
      setStep('flightFrom');
    } else {
      appendMsg('santa', 'All aboard! From which railway station would you like to board?');
      setStep('railFrom');
    }
  };

  const toggleDest = (raw: string) => {
    const clean = capitalizeDestination(raw);
    if (!clean) return;
    setInputError(null);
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
    setInputError(null);
  };

  const confirmDestinations = () => {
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
      setInputError('Please pick or add at least one destination.');
      return;
    }
    setDestinations(merged);
    setDestInput('');
    setInputError(null);
    appendMsg('user', merged.join(', '));
    appendMsg('santa', 'Great picks! When are you planning to travel?');
    setStep('date');
  };

  const confirmFrom = (mode: 'flight' | 'railway') => {
    const val = fromPoint.trim();
    if (!val) {
      setInputError(
        mode === 'flight'
          ? 'Please enter your departure city/airport.'
          : 'Please enter your boarding station.'
      );
      return;
    }
    setInputError(null);
    appendMsg('user', val);
    if (mode === 'flight') {
      appendMsg('santa', 'Got it! Where are you flying to?');
      setStep('flightTo');
    } else {
      appendMsg('santa', 'Lovely! Which destination railway station are you traveling to?');
      setStep('railTo');
    }
  };

  const confirmTo = (mode: 'flight' | 'railway') => {
    const val = toPoint.trim();
    if (!val) {
      setInputError(
        mode === 'flight'
          ? 'Please enter your destination city/airport.'
          : 'Please enter your destination station.'
      );
      return;
    }
    setInputError(null);
    appendMsg('user', val);
    if (mode === 'flight') {
      appendMsg('santa', 'Would you like a One Way or Round Trip flight?');
      setStep('flightTripType');
    } else {
      appendMsg(
        'santa',
        'Please pick your preferred Travel Date. Our team will verify live train availability and seat confirmation for your route.'
      );
      setStep('date');
    }
  };

  const chooseTripType = (nextType: 'One Way' | 'Round Trip') => {
    setTripType(nextType);
    if (nextType === 'One Way') setReturnDate('');
    setInputError(null);
    appendMsg('user', nextType);
    appendMsg('santa', 'When would you like to depart?');
    setStep('date');
  };

  const confirmDate = () => {
    if (!travelDate) {
      setInputError('Please select a travel date.');
      return;
    }
    setInputError(null);
    appendMsg('user', formatReadableDate(travelDate));
    if (service === 'flight' && tripType === 'Round Trip') {
      appendMsg('santa', 'And what is your preferred return date?');
      setStep('returnDate');
    } else {
      appendMsg('santa', 'How many travelers in total?');
      setStep('travelers');
    }
  };

  const confirmReturnDate = () => {
    if (!returnDate) {
      setInputError('Please select your return date.');
      return;
    }
    if (returnDate < travelDate) {
      setInputError('Return date must be on or after your travel date.');
      return;
    }
    setInputError(null);
    appendMsg('user', formatReadableDate(returnDate));
    appendMsg('santa', 'How many travelers in total?');
    setStep('travelers');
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

  const confirmTravelers = () => {
    setInputError(null);
    if (totalTravelers === 1) {
      setAdults(1);
      setChildren(0);
      appendMsg('user', '1 Traveler (1 Adult — Solo)');
      appendMsg(
        'santa',
        'Almost done! Please share your Full Name and Phone number so our team can reach you with the best festive offer.'
      );
      setStep('contact');
    } else {
      appendMsg('user', `${totalTravelers} Travelers`);
      appendMsg(
        'santa',
        `Out of ${totalTravelers} travelers, how many are Adults?`
      );
      setStep('adults');
    }
  };

  const confirmAdults = () => {
    setInputError(null);
    appendMsg('user', `${adults} ${adults === 1 ? 'Adult' : 'Adults'}`);
    appendMsg(
      'santa',
      `And how many Children? (Auto-remaining: ${children})`
    );
    setStep('children');
  };

  const confirmChildren = () => {
    setInputError(null);
    appendMsg(
      'user',
      `${children} ${children === 1 ? 'Child' : 'Children'} (${adults} ${adults === 1 ? 'Adult' : 'Adults'}, ${children} ${children === 1 ? 'Child' : 'Children'})`
    );
    appendMsg(
      'santa',
      'Wonderful! Lastly, please share your Full Name and Phone number so our team can send your customized quote.'
    );
    setStep('contact');
  };

  const confirmContact = () => {
    const name = contactName.trim();
    const digits = contactPhone.replace(/[^\d]/g, '');
    if (!name) {
      setInputError('Please enter your name.');
      return;
    }
    if (digits.length < 10) {
      setInputError('Please enter a valid 10-digit phone number.');
      return;
    }
    setInputError(null);
    appendMsg('user', `${name} · ${contactPhone.trim()}`);
    appendMsg(
      'santa',
      "Ho Ho Ho! Here is your festive enquiry summary. Please review and click Submit Enquiry below!"
    );
    setStep('summary');
  };

  const summaryInfo = useMemo(() => {
    if (!service) return { rows: [] as { label: string; value: string }[], waMessage: '' };
    const travelersText =
      totalTravelers === 1
        ? '1 Adult (Solo Traveler)'
        : `${totalTravelers} Travelers (${adults} ${adults === 1 ? 'Adult' : 'Adults'}, ${children} ${children === 1 ? 'Child' : 'Children'})`;

    if (service === 'domestic' || service === 'international') {
      const destText = destinations.join(', ');
      const rows = [
        { label: 'Service', value: SERVICE_LABEL[service] },
        { label: destinations.length > 1 ? 'Destinations' : 'Destination', value: destText },
        { label: 'Travel Date', value: formatReadableDate(travelDate) },
        { label: 'Travelers', value: travelersText },
        { label: 'Name', value: contactName.trim() },
        { label: 'Phone', value: contactPhone.trim() },
      ];
      const waMessage = [
        'Ho Ho Ho! Namaste Traveyto Divine Moments!',
        `Enquiry from *Santa Travel Assistant* (${SERVICE_LABEL[service]}):`,
        '',
        `• Destination(s): ${destText}`,
        `• Travel Date: ${formatReadableDate(travelDate)}`,
        `• Travelers: ${travelersText}`,
        `• Name: ${contactName.trim()}`,
        `• Phone: ${contactPhone.trim()}`,
        '',
        'Please share the best festive itinerary and quote!',
      ].join('\n');
      return { rows, waMessage };
    }

    if (service === 'flight') {
      const rows = [
        { label: 'Service', value: 'Flight Ticket' },
        { label: 'Route', value: `${fromPoint.trim()} → ${toPoint.trim()}` },
        { label: 'Trip Type', value: tripType },
        { label: 'Travel Date', value: formatReadableDate(travelDate) },
      ];
      if (tripType === 'Round Trip' && returnDate) {
        rows.push({ label: 'Return Date', value: formatReadableDate(returnDate) });
      }
      rows.push(
        { label: 'Travelers', value: travelersText },
        { label: 'Name', value: contactName.trim() },
        { label: 'Phone', value: contactPhone.trim() }
      );
      const waMessage = [
        'Ho Ho Ho! Namaste Traveyto Divine Moments!',
        'Enquiry from *Santa Travel Assistant* (Flight Ticket):',
        '',
        `• From: ${fromPoint.trim()}`,
        `• To: ${toPoint.trim()}`,
        `• Trip Type: ${tripType}`,
        `• Travel Date: ${formatReadableDate(travelDate)}`,
        tripType === 'Round Trip' && returnDate
          ? `• Return Date: ${formatReadableDate(returnDate)}`
          : null,
        `• Travelers: ${travelersText}`,
        `• Name: ${contactName.trim()}`,
        `• Phone: ${contactPhone.trim()}`,
      ]
        .filter((line): line is string => line !== null)
        .join('\n');
      return { rows, waMessage };
    }

    // Railway
    const rows = [
      { label: 'Service', value: 'Railway Ticket' },
      { label: 'Route', value: `${fromPoint.trim()} → ${toPoint.trim()}` },
      { label: 'Travel Date', value: formatReadableDate(travelDate) },
      { label: 'Travelers', value: travelersText },
      { label: 'Availability', value: 'Train availability to be verified by team' },
      { label: 'Name', value: contactName.trim() },
      { label: 'Phone', value: contactPhone.trim() },
    ];
    const waMessage = [
      'Ho Ho Ho! Namaste Traveyto Divine Moments!',
      'Enquiry from *Santa Travel Assistant* (Railway Ticket):',
      '',
      `• From Station: ${fromPoint.trim()}`,
      `• To Station: ${toPoint.trim()}`,
      `• Travel Date: ${formatReadableDate(travelDate)}`,
      `• Travelers: ${travelersText}`,
      '• Availability: Train availability to be verified by team',
      `• Name: ${contactName.trim()}`,
      `• Phone: ${contactPhone.trim()}`,
    ].join('\n');
    return { rows, waMessage };
  }, [
    service,
    destinations,
    fromPoint,
    toPoint,
    tripType,
    travelDate,
    returnDate,
    totalTravelers,
    adults,
    children,
    contactName,
    contactPhone,
  ]);

  const waHref = useMemo(
    () => buildWhatsAppUrl(summaryInfo.waMessage),
    [summaryInfo.waMessage]
  );

  const handleSubmitEnquiry = async () => {
    if (!service || isSubmitting) return;
    setIsSubmitting(true);
    setInputError(null);
    const isTour = service === 'domestic' || service === 'international';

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
            : `${SERVICE_LABEL[service]} · Santa Bot`,
        travelDate,
        travelers: totalTravelers,
        hotelTier: '',
        estimatedBudget: '',
        whatsappUrl: waHref,
      });
    } catch {
      // Keep UX smooth on-page even if offline sync encounters a temporary issue.
    } finally {
      setIsSubmitting(false);
      appendMsg(
        'santa',
        'Ho Ho Ho! Your enquiry has been submitted successfully! Our Traveyto Divine Moments team will reach out to you shortly.'
      );
      setStep('submitted');
    }
  };

  const quickSpots =
    service === 'international' ? QUICK_INTL_SPOTS : QUICK_DOMESTIC_SPOTS;

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-[45] pointer-events-none">
      {/* Peeking Santa Trigger + Dismissible Speech Bubble (shown while chat is closed) */}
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
              {/* Left speech tail */}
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

      {/* Compact Interactive Santa Chat Widget */}
      {chatOpen && (
        <section
          role="dialog"
          aria-modal="false"
          aria-label="Santa Travel Assistant"
          className="pointer-events-auto fixed left-3 right-3 bottom-3 sm:left-5 sm:right-auto sm:bottom-5 sm:w-[370px] max-h-[82vh] sm:max-h-[560px] flex flex-col rounded-2xl overflow-hidden bg-light-surface-container-lowest border-2 border-antique-gold shadow-2xl animate-fade-in"
        >
          {/* Header */}
          <div className="bg-temple-teal text-light-on-primary px-4 py-3 border-b-2 border-antique-gold flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <SantaAvatarBadge />
              <div className="min-w-0">
                <h2 className="font-headline text-[16px] font-bold leading-tight truncate text-light-on-primary">
                  Santa Travel Assistant
                </h2>
                <p className="font-label text-[11px] font-medium text-[#F5DC7A] truncate">
                  Traveyto Divine Moments
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => resetChat(false)}
                aria-label="Restart chat"
                title="Start over"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-primary/80 hover:text-light-on-primary hover:bg-white/10 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setChatOpen(false)}
                aria-label="Minimize Santa chat"
                className="w-8 h-8 rounded-full flex items-center justify-center text-light-on-primary/80 hover:text-light-on-primary hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Scrollable Conversation Area */}
          <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3 bg-light-surface">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 font-body text-[13px] leading-relaxed shadow-xs ${
                    msg.sender === 'user'
                      ? 'bg-temple-teal text-light-on-primary rounded-br-sm'
                      : 'bg-light-surface-container-lowest text-light-on-surface border border-antique-gold/35 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Summary Card inside chat */}
            {(step === 'summary' || step === 'submitted') && (
              <div className="rounded-xl bg-light-surface-container-lowest border border-antique-gold/60 overflow-hidden shadow-xs">
                <div className="bg-temple-teal/95 text-light-on-primary px-3.5 py-2 flex items-center justify-between">
                  <span className="font-label text-[11.5px] font-bold uppercase tracking-wider text-[#F5DC7A]">
                    Enquiry Summary
                  </span>
                  <span className="text-[12px]" aria-hidden="true">
                    🎄
                  </span>
                </div>
                <dl className="divide-y divide-light-outline-variant/60 px-3.5 py-1">
                  {summaryInfo.rows.map((row) => (
                    <div
                      key={row.label}
                      className="py-2 flex items-start justify-between gap-3 text-[12.5px]"
                    >
                      <dt className="font-label font-semibold text-light-on-surface-variant shrink-0">
                        {row.label}
                      </dt>
                      <dd className="font-body font-semibold text-temple-teal text-right">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Post-Submit Optional WhatsApp Prompt */}
            {step === 'submitted' && (
              <div className="rounded-xl bg-light-surface-container-lowest border-2 border-antique-gold/55 p-3.5 text-center space-y-2.5">
                <p className="font-label text-[13px] font-bold text-temple-teal">
                  Would you like to connect with us on WhatsApp as well?
                </p>
                <div className="flex flex-col gap-2">
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13px] font-bold shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Yes, Connect on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => resetChat(true)}
                    className="px-4 py-2 rounded-full border-2 border-light-outline-variant text-temple-teal font-label text-[12.5px] font-semibold hover:border-temple-teal transition-colors cursor-pointer"
                  >
                    No, Thanks
                  </button>
                </div>
                {service === 'railway' && (
                  <a
                    href={IRCTC_TRAIN_SEARCH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 text-[12px] font-label font-semibold text-temple-teal hover:text-antique-gold underline pt-0.5"
                  >
                    <span>Check Live Trains on IRCTC</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          {/* Interactive Step Composer / Controls */}
          {step !== 'submitted' && (
            <div className="bg-light-surface-container-lowest border-t border-light-outline-variant px-3.5 py-3 space-y-2.5 shrink-0">
              {inputError && (
                <p
                  role="alert"
                  className="font-body text-[11.5px] font-medium text-light-error"
                >
                  {inputError}
                </p>
              )}

              {/* STEP: Choose Service */}
              {step === 'service' && (
                <div className="grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'domestic', label: 'Domestic Tour', Icon: Compass },
                      { id: 'international', label: 'International Tour', Icon: Globe2 },
                      { id: 'flight', label: 'Flight Ticket', Icon: Plane },
                      { id: 'railway', label: 'Railway Ticket', Icon: Train },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleChooseService(id)}
                      className="inline-flex items-center gap-2 px-3 py-2.5 rounded-xl border border-antique-gold/55 bg-light-surface-container-low hover:bg-temple-teal hover:text-light-on-primary hover:border-temple-teal text-temple-teal font-label text-[12.5px] font-semibold transition-colors cursor-pointer text-left"
                    >
                      <Icon className="w-4 h-4 text-antique-gold shrink-0" aria-hidden="true" />
                      <span className="truncate">{label}</span>
                    </button>
                  ))}
                </div>
              )}

              {/* STEP: Tour Multi-Select Destinations */}
              {step === 'tourDestinations' && (
                <div className="space-y-2">
                  {destinations.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {destinations.map((place) => (
                        <span
                          key={place}
                          className="inline-flex items-center gap-1 pl-2.5 pr-1.5 py-0.5 rounded-full bg-antique-gold text-on-antique-gold font-label text-[11.5px] font-semibold"
                        >
                          <span>{place}</span>
                          <button
                            type="button"
                            onClick={() => toggleDest(place)}
                            aria-label={`Remove ${place}`}
                            className="hover:bg-black/15 rounded-full p-0.5 cursor-pointer"
                          >
                            <X className="w-2.5 h-2.5" aria-hidden="true" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap gap-1.5 max-h-[82px] overflow-y-auto">
                    {quickSpots.map((spot) => {
                      const picked = destinations.some(
                        (d) => d.toLowerCase() === spot.toLowerCase()
                      );
                      return (
                        <button
                          key={spot}
                          type="button"
                          onClick={() => toggleDest(spot)}
                          aria-pressed={picked}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-label text-[11.5px] font-semibold border transition-colors cursor-pointer ${
                            picked
                              ? 'bg-antique-gold text-on-antique-gold border-antique-gold'
                              : 'bg-light-surface-container-low text-temple-teal border-light-outline-variant hover:border-antique-gold'
                          }`}
                        >
                          {picked && <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />}
                          <span>{spot}</span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={destInput}
                      onChange={(e) => {
                        setDestInput(e.target.value);
                        setInputError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          if (destInput.trim()) addCustomDest();
                          else confirmDestinations();
                        }
                      }}
                      placeholder="Type custom place..."
                      className="flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] focus:border-temple-teal focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={addCustomDest}
                      disabled={!destInput.trim()}
                      className="px-2.5 py-2 rounded-lg bg-light-surface-container text-temple-teal font-label text-[12px] font-semibold disabled:opacity-40 cursor-pointer"
                    >
                      Add
                    </button>
                    <button
                      type="button"
                      onClick={confirmDestinations}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12px] font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: Flight From / Rail From */}
              {(step === 'flightFrom' || step === 'railFrom') && (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 max-h-[64px] overflow-y-auto">
                    {(step === 'flightFrom' ? POPULAR_AIRPORTS : POPULAR_STATIONS)
                      .slice(0, 6)
                      .map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setFromPoint(item);
                            setInputError(null);
                          }}
                          className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold border cursor-pointer ${
                            fromPoint === item
                              ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                              : 'bg-light-surface-container-low text-temple-teal border-light-outline-variant hover:border-antique-gold'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={fromPoint}
                      onChange={(e) => {
                        setFromPoint(e.target.value);
                        setInputError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          confirmFrom(step === 'flightFrom' ? 'flight' : 'railway');
                        }
                      }}
                      placeholder={
                        step === 'flightFrom'
                          ? 'From city / airport...'
                          : 'From railway station...'
                      }
                      className="flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] focus:border-temple-teal focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        confirmFrom(step === 'flightFrom' ? 'flight' : 'railway')
                      }
                      className="px-3.5 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: Flight To / Rail To */}
              {(step === 'flightTo' || step === 'railTo') && (
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 max-h-[64px] overflow-y-auto">
                    {(step === 'flightTo' ? POPULAR_AIRPORTS : POPULAR_STATIONS)
                      .slice(0, 6)
                      .map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            setToPoint(item);
                            setInputError(null);
                          }}
                          className={`px-2.5 py-1 rounded-full font-label text-[11px] font-semibold border cursor-pointer ${
                            toPoint === item
                              ? 'bg-temple-teal text-light-on-primary border-temple-teal'
                              : 'bg-light-surface-container-low text-temple-teal border-light-outline-variant hover:border-antique-gold'
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={toPoint}
                      onChange={(e) => {
                        setToPoint(e.target.value);
                        setInputError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          confirmTo(step === 'flightTo' ? 'flight' : 'railway');
                        }
                      }}
                      placeholder={
                        step === 'flightTo'
                          ? 'To city / airport...'
                          : 'To railway station...'
                      }
                      className="flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] focus:border-temple-teal focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        confirmTo(step === 'flightTo' ? 'flight' : 'railway')
                      }
                      className="px-3.5 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: Flight Trip Type */}
              {step === 'flightTripType' && (
                <div className="grid grid-cols-2 gap-2">
                  {(['One Way', 'Round Trip'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => chooseTripType(t)}
                      className="px-3 py-2.5 rounded-xl border border-antique-gold/60 bg-light-surface-container-low hover:bg-temple-teal hover:text-light-on-primary text-temple-teal font-label text-[13px] font-semibold transition-colors cursor-pointer"
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              {/* STEP: Travel Date */}
              {step === 'date' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="date"
                      min={todayIso}
                      value={travelDate}
                      onChange={(e) => {
                        setTravelDate(e.target.value);
                        setInputError(null);
                      }}
                      className="flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] tabular-nums focus:border-temple-teal focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={confirmDate}
                      className="px-4 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Next
                    </button>
                  </div>
                  {service === 'railway' && (
                    <a
                      href={IRCTC_TRAIN_SEARCH_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-temple-teal hover:text-antique-gold underline"
                    >
                      <Train className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Check Live Trains on IRCTC</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}

              {/* STEP: Return Date (Flight Round Trip) */}
              {step === 'returnDate' && (
                <div className="flex items-center gap-2">
                  <input
                    type="date"
                    min={travelDate || todayIso}
                    value={returnDate}
                    onChange={(e) => {
                      setReturnDate(e.target.value);
                      setInputError(null);
                    }}
                    className="flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] tabular-nums focus:border-temple-teal focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={confirmReturnDate}
                    className="px-4 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer whitespace-nowrap"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* STEP: Total Travelers */}
              {step === 'travelers' && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center rounded-lg border border-light-outline-variant bg-light-surface-container-low p-1">
                      <button
                        type="button"
                        onClick={() => handleTotalChange(totalTravelers - 1)}
                        aria-label="Decrease travelers"
                        className="w-8 h-8 rounded bg-light-surface-container-lowest text-temple-teal flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-10 text-center font-headline text-[17px] font-bold text-temple-teal tabular-nums">
                        {totalTravelers}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTotalChange(totalTravelers + 1)}
                        aria-label="Increase travelers"
                        className="w-8 h-8 rounded bg-light-surface-container-lowest text-temple-teal flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={confirmTravelers}
                      className="px-4 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer"
                    >
                      Continue
                    </button>
                  </div>
                  <p className="font-body text-[11.5px] text-light-on-surface-variant">
                    {totalTravelers === 1
                      ? 'Solo traveler — recorded as 1 Adult (split skipped).'
                      : 'Next: specify Adults and Children count.'}
                  </p>
                </div>
              )}

              {/* STEP: Adults */}
              {step === 'adults' && (
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-lg border border-light-outline-variant bg-light-surface-container-low p-1">
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.max(1, adults - 1);
                        setAdults(next);
                        setChildren(totalTravelers - next);
                      }}
                      aria-label="Decrease adults"
                      className="w-8 h-8 rounded bg-light-surface-container-lowest text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center font-headline text-[17px] font-bold text-temple-teal tabular-nums">
                      {adults}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.min(totalTravelers, adults + 1);
                        setAdults(next);
                        setChildren(totalTravelers - next);
                      }}
                      aria-label="Increase adults"
                      className="w-8 h-8 rounded bg-light-surface-container-lowest text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-body text-[11.5px] text-light-on-surface-variant">
                    Kids: {children}
                  </span>
                  <button
                    type="button"
                    onClick={confirmAdults}
                    className="px-4 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* STEP: Children */}
              {step === 'children' && (
                <div className="flex items-center justify-between gap-2">
                  <div className="inline-flex items-center rounded-lg border border-light-outline-variant bg-light-surface-container-low p-1">
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.max(0, children - 1);
                        setChildren(next);
                        setAdults(totalTravelers - next);
                      }}
                      aria-label="Decrease children"
                      className="w-8 h-8 rounded bg-light-surface-container-lowest text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <span className="w-10 text-center font-headline text-[17px] font-bold text-temple-teal tabular-nums">
                      {children}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const next = Math.min(Math.max(0, totalTravelers - 1), children + 1);
                        setChildren(next);
                        setAdults(totalTravelers - next);
                      }}
                      aria-label="Increase children"
                      className="w-8 h-8 rounded bg-light-surface-container-lowest text-temple-teal flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                  <span className="font-body text-[11.5px] text-light-on-surface-variant">
                    Adults: {adults}
                  </span>
                  <button
                    type="button"
                    onClick={confirmChildren}
                    className="px-4 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}

              {/* STEP: Name & Phone */}
              {step === 'contact' && (
                <div className="space-y-2">
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => {
                      setContactName(e.target.value);
                      setInputError(null);
                    }}
                    placeholder="Full Name"
                    className="w-full rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] focus:border-temple-teal focus:outline-none"
                  />
                  <div className="flex items-center gap-1.5">
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => {
                        setContactPhone(e.target.value);
                        setInputError(null);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') confirmContact();
                      }}
                      placeholder="Phone Number (10 digits)"
                      className="flex-1 rounded-lg border border-light-outline-variant px-3 py-2 font-body text-[13px] tabular-nums focus:border-temple-teal focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={confirmContact}
                      className="px-3.5 py-2 rounded-lg bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[12.5px] font-bold cursor-pointer whitespace-nowrap"
                    >
                      Review
                    </button>
                  </div>
                </div>
              )}

              {/* STEP: Summary -> Submit Enquiry */}
              {step === 'summary' && (
                <div className="space-y-2">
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
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleSubmitEnquiry}
                    className="inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-full bg-antique-gold hover:bg-antique-gold-hover text-on-antique-gold font-label text-[13.5px] font-bold shadow-sm disabled:opacity-60 cursor-pointer transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
