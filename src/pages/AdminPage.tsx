import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  LogOut,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  FirestoreBookingRecord,
  FirestoreEnquiryRecord,
  FirestoreNewsletterRecord,
  LeadStatus,
  PageRoute,
} from '../types';
import { useAuth } from '../context/AuthContext';
import {
  deleteBooking,
  deleteEnquiry,
  deleteNewsletter,
  listBookings,
  listEnquiries,
  listNewsletter,
  updateBookingStatus,
  updateEnquiryStatus,
} from '../lib/firestoreRepo';
import { isQuotaError } from '../lib/firebase';
import { formatINR } from '../utils/format';

interface AdminPageProps {
  onNavigate: (route: PageRoute) => void;
}

type AdminTab = 'bookings' | 'enquiries' | 'newsletter';

interface PendingDelete {
  kind: AdminTab;
  id: string;
  label: string;
}

const STATUS_OPTIONS: { value: LeadStatus; label: string }[] = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Contacted' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'archived', label: 'Archived' },
];

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, rows: unknown[][]): void {
  const csv = rows.map((r) => r.map(escapeCsvCell).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      className="w-5 h-5 shrink-0"
      aria-hidden="true"
    >
      <path
        fill="#EA4335"
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill="#FBBC05"
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  );
}

export function AdminPage({ onNavigate }: AdminPageProps) {
  const {
    user,
    authReady,
    isAdmin,
    checkingAdmin,
    authError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const [tab, setTab] = useState<AdminTab>('bookings');
  const [bookings, setBookings] = useState<FirestoreBookingRecord[]>([]);
  const [enquiries, setEnquiries] = useState<FirestoreEnquiryRecord[]>([]);
  const [newsletter, setNewsletter] = useState<FirestoreNewsletterRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadAll = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const [b, e, n] = await Promise.all([
        listBookings(),
        listEnquiries(),
        listNewsletter(),
      ]);
      setBookings(b);
      setEnquiries(e);
      setNewsletter(n);
    } catch (err) {
      setErrorMsg(
        isQuotaError(err)
          ? 'Daily Firestore read quota exceeded. Quota resets at midnight Pacific.'
          : 'Unable to load records from Firestore. Verify your admin permissions and refresh.'
      );
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAll();
    }
  }, [authReady, isAdmin, loadAll]);

  useEffect(() => {
    if (!pendingDelete) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPendingDelete(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pendingDelete]);

  const handleStatusChange = async (
    kind: 'bookings' | 'enquiries',
    id: string,
    status: LeadStatus
  ) => {
    setUpdatingId(id);
    setErrorMsg(null);
    try {
      if (kind === 'bookings') {
        await updateBookingStatus(id, status);
        setBookings((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
      } else {
        await updateEnquiryStatus(id, status);
        setEnquiries((prev) =>
          prev.map((item) => (item.id === id ? { ...item, status } : item))
        );
      }
    } catch (err) {
      setErrorMsg(
        isQuotaError(err)
          ? 'Daily write quota exceeded. Try again tomorrow.'
          : 'Failed to update status. Please refresh and retry.'
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete || deleting) return;
    setDeleting(true);
    setErrorMsg(null);
    try {
      if (pendingDelete.kind === 'bookings') {
        await deleteBooking(pendingDelete.id);
        setBookings((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      } else if (pendingDelete.kind === 'enquiries') {
        await deleteEnquiry(pendingDelete.id);
        setEnquiries((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      } else {
        await deleteNewsletter(pendingDelete.id);
        setNewsletter((prev) => prev.filter((x) => x.id !== pendingDelete.id));
      }
      setPendingDelete(null);
    } catch {
      setErrorMsg('Could not delete record. Please try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleExportCsv = () => {
    if (tab === 'bookings') {
      downloadCsv('traveyto-bookings.csv', [
        [
          'Reference',
          'Package',
          'Tier',
          'Departure',
          'Boarding City',
          'Travelers',
          'Est. Total (INR)',
          'Name',
          'Phone',
          'Email',
          'City',
          'Preferences',
          'Add-Ons',
          'Notes',
          'Status',
          'Submitted',
        ],
        ...bookings.map((b) => [
          b.ref,
          b.packageTitle,
          b.stayTier,
          b.departureDate,
          b.boardingCity,
          b.travelersText,
          b.estimatedTotal,
          b.travelerName,
          b.phone,
          b.email,
          b.city,
          b.preferences.join('; '),
          b.addons.join('; '),
          b.notes,
          b.status,
          b.createdAt,
        ]),
      ]);
    } else if (tab === 'enquiries') {
      downloadCsv('traveyto-enquiries.csv', [
        [
          'Source',
          'Destination',
          'Vacation Type',
          'Travel Date',
          'Travelers',
          'Hotel Tier',
          'Budget Range',
          'Name',
          'Phone',
          'Email',
          'City',
          'Status',
          'Submitted',
        ],
        ...enquiries.map((e) => [
          e.source,
          e.destination,
          e.vacationType,
          e.travelDate,
          e.travelers,
          e.hotelTier,
          e.estimatedBudget,
          e.name,
          e.phone,
          e.email,
          e.city,
          e.status,
          e.createdAt,
        ]),
      ]);
    } else {
      downloadCsv('traveyto-newsletter.csv', [
        ['Email', 'Subscribed'],
        ...newsletter.map((n) => [n.email, n.createdAt]),
      ]);
    }
  };

  if (!authReady || checkingAdmin) {
    return (
      <section className="py-20 px-4 max-w-lg mx-auto text-center">
        <p className="font-body text-[15px] text-light-on-surface-variant">
          Checking Google sign-in status...
        </p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="py-16 px-4 max-w-lg mx-auto">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 text-center flex flex-col items-center gap-5 shadow-sm">
          <h1 className="font-display text-[30px] font-bold text-light-primary">
            Traveyto.com Admin Portal
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
            Sign in with your authorized Google account to view booking requests, trip enquiries, and newsletter subscribers stored in Firebase Firestore.
          </p>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="inline-flex items-center justify-center gap-3 px-6 py-3 rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-[14px] font-semibold hover:bg-light-surface-container-low transition-colors shadow-xs cursor-pointer"
          >
            <GoogleIcon />
            <span>Sign in with Google</span>
          </button>
          {authError && (
            <p role="alert" className="font-body text-[13px] text-light-error">
              {authError}
            </p>
          )}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-label text-[13px] font-semibold text-light-primary hover:underline cursor-pointer"
          >
            Back to Traveyto.com Home
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="py-16 px-4 max-w-lg mx-auto">
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-8 text-center flex flex-col items-center gap-4 shadow-sm">
          <span className="w-12 h-12 rounded-full bg-light-secondary-container text-light-secondary flex items-center justify-center">
            <ShieldAlert className="w-6 h-6" aria-hidden="true" />
          </span>
          <h1 className="font-headline text-[24px] font-bold text-light-on-surface">
            Admin Access Required
          </h1>
          <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
            Signed in as <strong>{user.email}</strong>. This account does not have permission to view private customer bookings and enquiries.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="px-5 py-2.5 rounded-full border border-light-outline-variant font-label text-[14px] font-semibold text-light-on-surface cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className="bg-light-surface">
      {/* Header Band */}
      <section className="bg-light-surface-container-low border-b border-light-outline-variant py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <p className="font-label text-[12px] font-semibold text-light-secondary">
              Google Firebase Firestore · Signed in as {user.email}
            </p>
            <h1 className="font-display text-[30px] md:text-[38px] font-bold text-light-primary mt-1">
              Bookings &amp; Leads Dashboard
            </h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => void loadAll()}
              disabled={loading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:opacity-95 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-light-outline-variant bg-light-surface-container-lowest font-label text-[13px] font-semibold text-light-on-surface hover:bg-light-surface-container cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
        {/* KPI Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Booking Requests
            </span>
            <p className="font-headline text-[30px] font-bold text-light-primary tabular-nums mt-1">
              {bookings.length}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Trip Enquiries
            </span>
            <p className="font-headline text-[30px] font-bold text-light-primary tabular-nums mt-1">
              {enquiries.length}
            </p>
          </div>
          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5">
            <span className="font-label text-[12px] font-semibold text-light-on-surface-variant">
              Newsletter Subscribers
            </span>
            <p className="font-headline text-[30px] font-bold text-light-primary tabular-nums mt-1">
              {newsletter.length}
            </p>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="rounded-lg bg-light-error/10 border border-light-error/30 px-4 py-3 font-body text-[13px] text-light-error"
          >
            {errorMsg}
          </div>
        )}

        {/* Tab Bar */}
        <div
          role="tablist"
          aria-label="Database collections"
          className="flex flex-wrap items-center gap-2 border-b border-light-outline-variant pb-4"
        >
          {(
            [
              { id: 'bookings', label: `Bookings (${bookings.length})` },
              { id: 'enquiries', label: `Trip Enquiries (${enquiries.length})` },
              { id: 'newsletter', label: `Newsletter (${newsletter.length})` },
            ] as const
          ).map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`px-4 py-2 rounded-full font-label text-[13px] font-semibold tabular-nums transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Table Content */}
        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl overflow-hidden">
          {loading ? (
            <p className="p-8 text-center font-body text-[14px] text-light-on-surface-variant">
              Loading records from Firestore...
            </p>
          ) : tab === 'bookings' ? (
            bookings.length === 0 ? (
              <p className="p-8 text-center font-body text-[14px] text-light-on-surface-variant">
                No booking requests stored yet. Submit a test request on the Booking page to see it appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-body text-[13px]">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-[12px] text-light-on-surface-variant">
                    <tr>
                      <th className="py-3 px-4">Ref</th>
                      <th className="py-3 px-4">Traveler</th>
                      <th className="py-3 px-4">Package &amp; Dates</th>
                      <th className="py-3 px-4">Est. Base</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr
                        key={b.id}
                        className="border-b border-light-outline-variant/60 last:border-b-0 align-top"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-label font-semibold text-light-primary tabular-nums block">
                            {b.ref}
                          </span>
                          <span className="text-[11px] text-light-on-surface-variant">
                            {b.createdAt}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-label font-semibold text-light-on-surface block">
                            {b.travelerName}
                          </span>
                          <span className="text-[12px] text-light-on-surface-variant block tabular-nums">
                            {b.phone}
                          </span>
                          <span className="text-[12px] text-light-on-surface-variant block">
                            {b.email}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-label font-semibold text-light-on-surface block">
                            {b.packageTitle}
                          </span>
                          <span className="text-[12px] text-light-on-surface-variant block tabular-nums">
                            {b.departureDate} · {b.boardingCity} · {b.travelersText}
                          </span>
                          {(b.addons.length > 0 || b.notes) && (
                            <span className="text-[11px] text-light-secondary block mt-0.5 max-w-xs">
                              {[b.addons.join(', '), b.notes].filter(Boolean).join(' — ')}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-label font-semibold text-light-primary tabular-nums whitespace-nowrap">
                          {formatINR(b.estimatedTotal)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Status for booking ${b.ref}`}
                            disabled={updatingId === b.id}
                            value={b.status}
                            onChange={(e) =>
                              void handleStatusChange(
                                'bookings',
                                b.id,
                                e.target.value as LeadStatus
                              )
                            }
                            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-label text-[12px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <a
                              href={b.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`Message ${b.travelerName} on WhatsApp`}
                              className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-whatsapp hover:underline"
                            >
                              <MessageCircle className="w-4 h-4" aria-hidden="true" />
                              <span>Chat</span>
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  kind: 'bookings',
                                  id: b.id,
                                  label: `booking ${b.ref} (${b.travelerName})`,
                                })
                              }
                              aria-label={`Delete booking ${b.ref}`}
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
            )
          ) : tab === 'enquiries' ? (
            enquiries.length === 0 ? (
              <p className="p-8 text-center font-body text-[14px] text-light-on-surface-variant">
                No trip enquiries stored yet.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse font-body text-[13px]">
                  <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-[12px] text-light-on-surface-variant">
                    <tr>
                      <th className="py-3 px-4">Source</th>
                      <th className="py-3 px-4">Traveler</th>
                      <th className="py-3 px-4">Trip Details</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {enquiries.map((e) => (
                      <tr
                        key={e.id}
                        className="border-b border-light-outline-variant/60 last:border-b-0 align-top"
                      >
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <span className="font-label text-[12px] font-semibold text-light-secondary block">
                            {e.source === 'custom-wizard'
                              ? 'Custom Wizard'
                              : 'Home Enquiry'}
                          </span>
                          <span className="text-[11px] text-light-on-surface-variant">
                            {e.createdAt}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-label font-semibold text-light-on-surface block">
                            {e.name || 'Traveler'}
                          </span>
                          {e.phone && (
                            <span className="text-[12px] text-light-on-surface-variant block tabular-nums">
                              {e.phone}
                            </span>
                          )}
                          {e.email && (
                            <span className="text-[12px] text-light-on-surface-variant block">
                              {e.email}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span className="font-label font-semibold text-light-on-surface block">
                            {e.destination}
                          </span>
                          <span className="text-[12px] text-light-on-surface-variant block tabular-nums">
                            {e.vacationType} · {e.travelers} pax · {e.travelDate || 'Flexible'}
                          </span>
                          {(e.hotelTier || e.estimatedBudget) && (
                            <span className="text-[11px] text-light-primary block mt-0.5 tabular-nums">
                              {[e.hotelTier, e.estimatedBudget]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <select
                            aria-label={`Status for enquiry ${e.destination}`}
                            disabled={updatingId === e.id}
                            value={e.status}
                            onChange={(ev) =>
                              void handleStatusChange(
                                'enquiries',
                                e.id,
                                ev.target.value as LeadStatus
                              )
                            }
                            className="rounded-md border border-light-outline-variant bg-light-surface-container-lowest px-2.5 py-1.5 font-label text-[12px] font-semibold text-light-on-surface focus:border-light-primary focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="py-3.5 px-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3">
                            <a
                              href={e.whatsappUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-label text-[12px] font-semibold text-whatsapp hover:underline"
                            >
                              <MessageCircle className="w-4 h-4" aria-hidden="true" />
                              <span>Chat</span>
                            </a>
                            <button
                              type="button"
                              onClick={() =>
                                setPendingDelete({
                                  kind: 'enquiries',
                                  id: e.id,
                                  label: `enquiry for ${e.destination}`,
                                })
                              }
                              aria-label={`Delete enquiry for ${e.destination}`}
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
            )
          ) : newsletter.length === 0 ? (
            <p className="p-8 text-center font-body text-[14px] text-light-on-surface-variant">
              No newsletter subscribers yet.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-body text-[13px]">
                <thead className="bg-light-surface-container-low border-b border-light-outline-variant font-label text-[12px] text-light-on-surface-variant">
                  <tr>
                    <th className="py-3 px-4">Email</th>
                    <th className="py-3 px-4">Subscribed</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {newsletter.map((n) => (
                    <tr
                      key={n.id}
                      className="border-b border-light-outline-variant/60 last:border-b-0"
                    >
                      <td className="py-3.5 px-4 font-label font-semibold text-light-on-surface">
                        <span className="inline-flex items-center gap-2">
                          <Mail className="w-4 h-4 text-light-secondary" aria-hidden="true" />
                          {n.email}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-light-on-surface-variant tabular-nums whitespace-nowrap">
                        {n.createdAt}
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              kind: 'newsletter',
                              id: n.id,
                              label: `subscriber ${n.email}`,
                            })
                          }
                          aria-label={`Remove subscriber ${n.email}`}
                          className="text-light-on-surface-variant hover:text-light-error cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Delete Confirmation Modal */}
      {pendingDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div
            onClick={() => setPendingDelete(null)}
            className="fixed inset-0 bg-light-scrim/55 backdrop-blur-xs animate-fade-in"
          />
          <div className="relative z-10 w-full max-w-md rounded-xl bg-light-surface-container-lowest border border-light-outline-variant p-6 shadow-2xl flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <h2
                id="delete-modal-title"
                className="font-headline text-[20px] font-semibold text-light-on-surface"
              >
                Delete Record?
              </h2>
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                aria-label="Cancel deletion"
                className="w-8 h-8 rounded-full bg-light-surface-container-low flex items-center justify-center text-light-on-surface cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
            <p className="font-body text-[14px] text-light-on-surface-variant leading-relaxed">
              Are you sure you want to permanently remove {pendingDelete.label} from Firestore? This cannot be undone.
            </p>
            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-4 py-2 rounded-full border border-light-outline-variant font-label text-[13px] font-semibold text-light-on-surface cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() => void handleConfirmDelete()}
                className="px-4 py-2 rounded-full bg-light-error text-light-on-error font-label text-[13px] font-semibold disabled:opacity-60 cursor-pointer"
              >
                {deleting ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
