export const BRAND_CONTACT = {
  name: 'Traveyto.com',
  tagline: 'Make Moments Most Memorable',
  phoneDisplay: '+91 63690 96589',
  whatsappNumber: '916369096589',
  email: 'teamtraveyto@gmail.com',
  instagramHandle: '@traveyto',
  instagramUrl: 'https://www.instagram.com/traveyto',
  address: '17, Sant Mohan Baba Apartment, Gurudeo Nagar, Nagpur – 440024',
  addressFull:
    '17, Sant Mohan Baba Apartment, Gurudeo Nagar, Nagpur – 440024, Maharashtra, India.',
} as const;

export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function formatReadableDate(iso: string): string {
  if (!iso) return 'Flexible Dates';
  const date = new Date(iso + 'T00:00:00');
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_CONTACT.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function capitalizeDestination(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return cleaned
    .split(' ')
    .map((word) => {
      if (!word) return '';
      if (word.length <= 3 && word === word.toUpperCase() && /^[A-Z]+$/.test(word)) {
        return word;
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export function generateBookingRef(): string {
  const year = new Date().getFullYear();
  const num = Math.floor(1000 + Math.random() * 9000);
  return `TRV-${year}-${num}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const MONTH_INDEX: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

export function monthLabelToIsoDate(label?: string): string {
  if (!label) return '2027-01-15';
  const match = label.trim().match(/^([A-Za-z]{3,})\s+(\d{4})$/);
  if (!match) return '2027-01-15';
  const monthIdx = MONTH_INDEX[match[1].slice(0, 3).toLowerCase()];
  if (monthIdx === undefined) return '2027-01-15';
  const year = Number(match[2]);
  const iso = `${year}-${String(monthIdx + 1).padStart(2, '0')}-15`;
  return iso >= getTodayIso() ? iso : getTodayIso();
}
