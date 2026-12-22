import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  FirestoreBookingRecord,
  FirestoreEnquiryRecord,
  FirestoreNewsletterRecord,
  LeadStatus,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const REF_RE = /^TRV-\d{4}-\d{4}$/;
const ID_RE = /^[a-zA-Z0-9_-]+$/;

function clampStr(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

function clampStringList(values: string[], maxItems = 10): string[] {
  return values
    .map((v) => clampStr(v, 100))
    .filter((v) => v.length > 0)
    .slice(0, maxItems);
}

function sanitizeWhatsAppUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed.startsWith('https://wa.me/')) {
    return 'https://wa.me/916369096589';
  }
  return trimmed.slice(0, 2000);
}

function formatTimestamp(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  return 'Just now';
}

export interface CreateBookingInput {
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
}

export async function saveBookingToFirestore(
  input: CreateBookingInput
): Promise<string> {
  const email = clampStr(input.email, 120);
  if (!EMAIL_RE.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  const ref = clampStr(input.ref, 20);
  if (!REF_RE.test(ref)) {
    throw new Error('Invalid booking reference format.');
  }
  const packageId = ID_RE.test(input.packageId)
    ? clampStr(input.packageId, 64)
    : 'custom-tour';

  const payload = {
    ref,
    packageId,
    packageTitle: clampStr(input.packageTitle, 140) || 'Tour Package',
    duration: clampStr(input.duration, 32) || 'Custom',
    stayTier: clampStr(input.stayTier, 64) || 'Standard',
    departureDate: clampStr(input.departureDate, 32) || 'Flexible Dates',
    boardingCity: clampStr(input.boardingCity, 80) || 'Nagpur',
    travelersText: clampStr(input.travelersText, 100) || '1 Adult',
    estimatedTotal: Math.max(0, Math.min(50000000, Math.round(input.estimatedTotal))),
    travelerName: clampStr(input.travelerName, 100),
    phone: clampStr(input.phone, 25),
    email,
    city: clampStr(input.city, 100),
    preferences: clampStringList(input.preferences, 10),
    addons: clampStringList(input.addons, 10),
    notes: clampStr(input.notes, 1000),
    whatsappUrl: sanitizeWhatsAppUrl(input.whatsappUrl),
    status: 'new' as const,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'bookings'), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'bookings');
  }
}

export interface CreateEnquiryInput {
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
}

export async function saveEnquiryToFirestore(
  input: CreateEnquiryInput
): Promise<string> {
  const payload = {
    source: input.source,
    name: clampStr(input.name, 100),
    city: clampStr(input.city, 100),
    email: clampStr(input.email, 120),
    phone: clampStr(input.phone, 25),
    destination: clampStr(input.destination, 140) || 'Custom Destination',
    vacationType: clampStr(input.vacationType, 80) || 'Family Trip',
    travelDate: clampStr(input.travelDate, 32),
    travelers: Math.max(1, Math.min(200, Math.round(input.travelers || 1))),
    hotelTier: clampStr(input.hotelTier, 64),
    estimatedBudget: clampStr(input.estimatedBudget, 80),
    whatsappUrl: sanitizeWhatsAppUrl(input.whatsappUrl),
    status: 'new' as const,
    createdAt: serverTimestamp(),
  };

  try {
    const docRef = await addDoc(collection(db, 'enquiries'), payload);
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'enquiries');
  }
}

export async function saveNewsletterToFirestore(
  rawEmail: string
): Promise<string> {
  const email = clampStr(rawEmail, 120).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    throw new Error('Please enter a valid email address.');
  }
  try {
    const docRef = await addDoc(collection(db, 'newsletter'), {
      email,
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'newsletter');
  }
}

export async function listBookings(): Promise<FirestoreBookingRecord[]> {
  try {
    const q = query(
      collection(db, 'bookings'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ref: String(data.ref ?? ''),
        packageId: String(data.packageId ?? ''),
        packageTitle: String(data.packageTitle ?? ''),
        duration: String(data.duration ?? ''),
        stayTier: String(data.stayTier ?? ''),
        departureDate: String(data.departureDate ?? ''),
        boardingCity: String(data.boardingCity ?? ''),
        travelersText: String(data.travelersText ?? ''),
        estimatedTotal: Number(data.estimatedTotal ?? 0),
        travelerName: String(data.travelerName ?? ''),
        phone: String(data.phone ?? ''),
        email: String(data.email ?? ''),
        city: String(data.city ?? ''),
        preferences: Array.isArray(data.preferences)
          ? data.preferences.map(String)
          : [],
        addons: Array.isArray(data.addons) ? data.addons.map(String) : [],
        notes: String(data.notes ?? ''),
        whatsappUrl: String(data.whatsappUrl ?? ''),
        status: (data.status as LeadStatus) || 'new',
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'bookings');
  }
}

export async function listEnquiries(): Promise<FirestoreEnquiryRecord[]> {
  try {
    const q = query(
      collection(db, 'enquiries'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        source:
          data.source === 'custom-wizard' ? 'custom-wizard' : 'home-enquiry',
        name: String(data.name ?? ''),
        city: String(data.city ?? ''),
        email: String(data.email ?? ''),
        phone: String(data.phone ?? ''),
        destination: String(data.destination ?? ''),
        vacationType: String(data.vacationType ?? ''),
        travelDate: String(data.travelDate ?? ''),
        travelers: Number(data.travelers ?? 1),
        hotelTier: String(data.hotelTier ?? ''),
        estimatedBudget: String(data.estimatedBudget ?? ''),
        whatsappUrl: String(data.whatsappUrl ?? ''),
        status: (data.status as LeadStatus) || 'new',
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'enquiries');
  }
}

export async function listNewsletter(): Promise<FirestoreNewsletterRecord[]> {
  try {
    const q = query(
      collection(db, 'newsletter'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        email: String(data.email ?? ''),
        createdAt: formatTimestamp(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'newsletter');
  }
}

export async function updateBookingStatus(
  id: string,
  status: LeadStatus
): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await updateDoc(doc(db, 'bookings', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateEnquiryStatus(
  id: string,
  status: LeadStatus
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteBooking(id: string): Promise<void> {
  const path = `bookings/${id}`;
  try {
    await deleteDoc(doc(db, 'bookings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteEnquiry(id: string): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'enquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteNewsletter(id: string): Promise<void> {
  const path = `newsletter/${id}`;
  try {
    await deleteDoc(doc(db, 'newsletter', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
