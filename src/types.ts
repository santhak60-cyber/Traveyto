export type PageRoute = 'home' | 'catalog' | 'holidays' | 'booking' | 'admin';

export type LeadStatus = 'new' | 'contacted' | 'confirmed' | 'archived';

export type CatalogCategory =
  | 'all'
  | 'spiritual'
  | 'heritage'
  | 'college'
  | 'hills'
  | 'international';

export type HomeCategory = 'all' | 'himalayas' | 'spiritual' | 'coast' | 'group';

export type HolidayCategory =
  | 'all'
  | 'international'
  | 'honeymoon'
  | 'college'
  | 'corporate'
  | 'weekend'
  | 'spiritual'
  | 'family'
  | 'group';

export interface ItineraryDay {
  day: string;
  title: string;
  detail: string;
  time?: string;
  meals?: string[];
}

export interface StayTier {
  id: 'deluxe' | 'super-deluxe' | 'luxury' | 'premium';
  label: string;
  pricePerCouple: number;
  hotels: string;
  popular?: boolean;
}

export interface PackageHighlight {
  icon: 'bus' | 'hotel' | 'utensils' | 'plane' | 'car' | 'ship' | 'sparkles' | 'train' | 'mountain' | 'landmark';
  label: string;
}

export interface TourPackage {
  id: string;
  title: string;
  shortTitle: string;
  route: string;
  location: string;
  categoryLabel: string;
  badge?: string;
  durationLabel: string;
  durationDays: number;
  durationGroup: 'short' | 'medium';
  price: number;
  priceUnit: 'person' | 'couple';
  rating: string;
  reviews: number;
  image: string;
  imageAlt: string;
  gallery: string[];
  summary: string;
  bullets: string[];
  highlights: PackageHighlight[];
  catalogCategories: CatalogCategory[];
  homeCategories: HomeCategory[];
  holidayCategories: HolidayCategory[];
  searchKeywords: string;
  included: string[];
  excluded: string[];
  days: ItineraryDay[];
  notes?: string;
  unitType: 'couple' | 'person';
  unitLabel: string;
  unitSub: string;
  isFeaturedHome?: boolean;
  isInternational?: boolean;
  manaliTiers?: StayTier[];
}

export interface BookingPrefill {
  packageId?: string;
  tier?: string;
  guests?: number;
  departureCity?: string;
  travelMonth?: string;
}

export interface SavedBooking {
  ref: string;
  createdAt: string;
  packageId: string;
  packageTitle: string;
  duration: string;
  stayTier: string;
  departureDate: string;
  boardingCity: string;
  travelersText: string;
  travelerName: string;
  phone: string;
  email: string;
  city: string;
  preferences: string[];
  addons: string[];
  notes: string;
  whatsappUrl: string;
}

export interface FirestoreBookingRecord {
  id: string;
  ref: string;
  packageId: string;
  packageTitle: string;
  duration: string;
  stayTier: string;
  departureDate: string;
  boardingCity: string;
  travelersText: string;
  estimatedTotal: number;
  travelerName: string;
  phone: string;
  email: string;
  city: string;
  preferences: string[];
  addons: string[];
  notes: string;
  whatsappUrl: string;
  status: LeadStatus;
  createdAt: string;
}

export interface FirestoreEnquiryRecord {
  id: string;
  source: 'home-enquiry' | 'custom-wizard';
  name: string;
  city: string;
  email: string;
  phone: string;
  destination: string;
  vacationType: string;
  travelDate: string;
  travelers: number;
  hotelTier: string;
  estimatedBudget: string;
  whatsappUrl: string;
  status: LeadStatus;
  createdAt: string;
}

export interface FirestoreNewsletterRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface TripWizardPrefill {
  service: 'domestic' | 'international' | 'flight' | 'railway';
  destinations: string[];
  travelDate: string;
  returnDate: string;
  nights: number;
  visaRequired: 'Yes' | 'No';
  totalTravelers: number;
  adults: number;
  children: number;
  hotelCategory: '3 Star' | '4 Star' | '5 Star';
  mealPlan:
    | '3-time meal (Breakfast, Lunch & Dinner)'
    | '2-time meal (Breakfast & Dinner)';
  budgetPerPerson: string;
  needsCustomization: 'Yes' | 'No';
  customization: string;
  requireFlights: 'Yes' | 'No';
  tripType: 'One Way' | 'Round Trip';
  fromPoint: string;
  toPoint: string;
  contactName: string;
  contactPhone: string;
  nonce: number;
}

