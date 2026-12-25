import { useCallback, useEffect, useState } from 'react';
import {
  BookingPrefill,
  CatalogCategory,
  PageRoute,
  TourPackage,
  TripWizardPrefill,
} from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { ItineraryDrawer } from './components/ItineraryDrawer';
import {
  FestiveBanner,
  FestiveOverlays,
  isFestiveSeasonActive,
} from './components/FestiveDecorations';
import { HomePage } from './pages/HomePage';
import { CatalogPage } from './pages/CatalogPage';
import { HolidaysPage } from './pages/HolidaysPage';
import { BookingPage } from './pages/BookingPage';
import { AdminPage } from './pages/AdminPage';

function routeFromHash(): PageRoute {
  const hash = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  if (hash === 'catalog' || hash === 'packages') return 'catalog';
  if (hash === 'holidays' || hash === 'reels') return 'holidays';
  if (hash === 'booking' || hash === 'checkout') return 'booking';
  if (hash === 'admin') return 'admin';
  return 'home';
}

export default function App() {
  const [route, setRoute] = useState<PageRoute>(routeFromHash);
  const [festiveActive] = useState<boolean>(() => isFestiveSeasonActive());
  const [catalogCategory, setCatalogCategory] =
    useState<CatalogCategory>('all');
  const [bookingPrefill, setBookingPrefill] =
    useState<BookingPrefill | null>(null);
  const [wizardPrefill, setWizardPrefill] =
    useState<TripWizardPrefill | null>(null);
  const [drawerPkg, setDrawerPkg] = useState<TourPackage | null>(null);
  const [drawerCtx, setDrawerCtx] = useState<{
    departureCity?: string;
    travelMonth?: string;
  }>({});

  useEffect(() => {
    const onHashChange = () => setRoute(routeFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleNavigate = useCallback(
    (
      nextRoute: PageRoute,
      sectionId?: string,
      filterCategory?: CatalogCategory
    ) => {
      if (filterCategory) {
        setCatalogCategory(filterCategory);
      } else if (nextRoute === 'catalog' && route !== 'catalog') {
        setCatalogCategory('all');
      }

      setRoute(nextRoute);
      window.location.hash = nextRoute === 'home' ? '' : `#/${nextRoute}`;

      if (sectionId) {
        setTimeout(() => {
          document
            .getElementById(sectionId)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 60);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [route]
  );

  const handleOpenItinerary = useCallback(
    (
      pkg: TourPackage,
      ctx?: { departureCity: string; travelMonth: string }
    ) => {
      setDrawerCtx(ctx || {});
      setDrawerPkg(pkg);
    },
    []
  );

  const handleBookPackage = useCallback((prefill: BookingPrefill) => {
    setBookingPrefill(prefill);
    setRoute('booking');
    window.location.hash = '#/booking';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSantaHandoff = useCallback((prefill: TripWizardPrefill) => {
    setWizardPrefill(prefill);
    setRoute('home');
    if (window.location.hash) {
      window.location.hash = '';
    }
    window.setTimeout(() => {
      document
        .getElementById('plan-trip-wizard')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      {festiveActive && <FestiveBanner />}
      <Header
        currentRoute={route}
        onNavigate={handleNavigate}
        festiveActive={festiveActive}
      />

      <main id="top" className="flex-1">
        {route === 'home' && (
          <HomePage
            onNavigate={handleNavigate}
            onOpenItinerary={handleOpenItinerary}
            onBookPackage={handleBookPackage}
            wizardPrefill={wizardPrefill}
          />
        )}
        {route === 'catalog' && (
          <CatalogPage
            initialCategory={catalogCategory}
            onNavigate={handleNavigate}
            onOpenItinerary={handleOpenItinerary}
            onBookPackage={handleBookPackage}
          />
        )}
        {route === 'holidays' && (
          <HolidaysPage onOpenItinerary={handleOpenItinerary} />
        )}
        {route === 'booking' && (
          <BookingPage prefill={bookingPrefill} onNavigate={handleNavigate} />
        )}
        {route === 'admin' && <AdminPage onNavigate={handleNavigate} />}
      </main>

      <Footer onNavigate={handleNavigate} />
      {festiveActive && (
        <FestiveOverlays onOpenFullSummary={handleSantaHandoff} />
      )}
      <FloatingWhatsApp />

      <ItineraryDrawer
        pkg={drawerPkg}
        departureCity={drawerCtx.departureCity}
        travelMonth={drawerCtx.travelMonth}
        onClose={() => setDrawerPkg(null)}
        onCustomizeBooking={handleBookPackage}
      />
    </div>
  );
}
