import { lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { Navbar } from './components/Navbar';
import { ScrollProgress } from './components/ScrollProgress';
import { ToastProvider } from './components/Toasts';
import { Hero } from './sections/Hero';
import { loadScroll } from './lib/scroll';
import { useHydrated } from './hooks/useHydrated';

const Cursor = lazy(() => import('./components/Cursor').then((m) => ({ default: m.Cursor })));

// Below-the-fold sections are separate chunks. The prerendered HTML is shown right away and each
// section hydrates on its own when its code arrives, so no single long task blocks the phone.
const Sign = lazy(() => import('./sections/Sign').then((m) => ({ default: m.Sign })));
const BeanToCup = lazy(() =>
  import('./sections/BeanToCup').then((m) => ({ default: m.BeanToCup })),
);
const MenuSection = lazy(() => import('./sections/Menu').then((m) => ({ default: m.MenuSection })));
const BuildYourDrink = lazy(() =>
  import('./sections/BuildYourDrink').then((m) => ({ default: m.BuildYourDrink })),
);
const OrderAtTable = lazy(() =>
  import('./sections/OrderAtTable').then((m) => ({ default: m.OrderAtTable })),
);
const Gallery = lazy(() => import('./sections/Gallery').then((m) => ({ default: m.Gallery })));
const Reviews = lazy(() => import('./sections/Reviews').then((m) => ({ default: m.Reviews })));
const Visit = lazy(() => import('./sections/Visit').then((m) => ({ default: m.Visit })));
const Footer = lazy(() => import('./sections/Footer').then((m) => ({ default: m.Footer })));

export function App() {
  const { t } = useTranslation();
  const mounted = useHydrated();

  useEffect(() => {
    // Start smooth scroll once the page is interactive.
    const start = () => void loadScroll();
    if ('requestIdleCallback' in window) window.requestIdleCallback(start, { timeout: 1500 });
    else setTimeout(start, 300);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <a href="#main" className="skip-link">
          {t('nav.skip')}
        </a>
        <ScrollProgress />
        <Navbar />
        <main id="main">
          <Hero />
          <Suspense fallback={null}>
            <Sign />
          </Suspense>
          <Suspense fallback={null}>
            <BeanToCup />
          </Suspense>
          <Suspense fallback={null}>
            <MenuSection />
          </Suspense>
          <Suspense fallback={null}>
            <BuildYourDrink />
          </Suspense>
          <Suspense fallback={null}>
            <OrderAtTable />
          </Suspense>
          <Suspense fallback={null}>
            <Gallery />
          </Suspense>
          <Suspense fallback={null}>
            <Reviews />
          </Suspense>
          <Suspense fallback={null}>
            <Visit />
          </Suspense>
        </main>
        <Suspense fallback={null}>
          <Footer />
        </Suspense>
        {mounted && (
          <Suspense fallback={null}>
            <Cursor />
          </Suspense>
        )}
      </ToastProvider>
    </MotionConfig>
  );
}
