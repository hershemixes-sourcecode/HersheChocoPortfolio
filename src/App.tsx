import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BrandHeroSection } from './sections/BrandHeroSection';
import { AboutSection } from './sections/AboutSection';
import { WorkIncludesSection } from './sections/WorkIncludesSection';
import { ProductVideographySection } from './sections/ProductVideographySection';
import { YoutubeVideosSection } from './sections/YoutubeVideosSection';
import { MixcloudPlayerSection } from './sections/MixcloudPlayerSection';
import { ServicesProcessSection } from './sections/ServicesProcessSection';
import { TestimonialsSection } from './sections/TestimonialsSection';
import { FaqSection } from './sections/FaqSection';
import { GallerySection } from './sections/GallerySection';
import { FooterSection } from './sections/FooterSection';
import { BookingPage } from './pages/BookingPage';
import { MusicMixesPage } from './pages/MusicMixesPage';
import { ServicesPage } from './pages/ServicesPage';
import { GalleryPage } from './pages/GalleryPage';
import { ShopPage } from './pages/ShopPage';

const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage'));
const SECRET_ADMIN_PATH = '/studio-hershe-9x4k';
const KNOWN_PATHS = new Set([
  '/',
  '/music',
  '/services',
  '/gallery',
  '/booking',
  '/shop',
  SECRET_ADMIN_PATH,
]);

function normalizePathname(path: string): string {
  const trimmed = path.replace(/\/+$/, '');
  return trimmed === '' ? '/' : trimmed;
}

function scrollToCurrentHash() {
  const hash = window.location.hash;
  if (hash) {
    window.requestAnimationFrame(() => {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
      }
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

export function App() {
  const [pathname, setPathname] = useState<string>(() =>
    normalizePathname(window.location.pathname),
  );
  const mainRef = useRef<HTMLElement | null>(null);

  const isBookingRoute = pathname === '/booking';
  const isMusicRoute = pathname === '/music';
  const isServicesRoute = pathname === '/services';
  const isGalleryRoute = pathname === '/gallery';
  const isShopRoute = pathname === '/shop';
  const isAdminRoute = pathname === SECRET_ADMIN_PATH;
  const isSubpage =
    isBookingRoute ||
    isMusicRoute ||
    isServicesRoute ||
    isGalleryRoute ||
    isShopRoute;

  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Studio Vault | Hershe Choco Media Admin';
    } else if (isBookingRoute) {
      document.title = 'Book Hershe Choco | Hong Kong · Open Format DJ Bookings';
    } else if (isMusicRoute) {
      document.title = 'Music & Mixes | Hershe Choco — Hong Kong Open Format DJ';
    } else if (isServicesRoute) {
      document.title = 'DJ Services & Testimonials | Hershe Choco';
    } else if (isGalleryRoute) {
      document.title = 'Gallery | Hershe Choco — Moments From the Booth';
    } else if (isShopRoute) {
      document.title = 'Shop — Coming Soon | Hershe Choco';
    } else {
      document.title = 'Hershe Choco | Open Format DJ Portfolio, Hong Kong';
    }
  }, [
    isAdminRoute,
    isBookingRoute,
    isGalleryRoute,
    isMusicRoute,
    isServicesRoute,
    isShopRoute,
  ]);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(normalizePathname(window.location.pathname));
      scrollToCurrentHash();
    };

    const handleInternalClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a');
      if (!anchor) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref) return;
      if (
        anchor.target === '_blank' ||
        anchor.hasAttribute('download') ||
        rawHref.startsWith('mailto:') ||
        rawHref.startsWith('tel:')
      ) {
        return;
      }

      const url = new URL(anchor.href, window.location.origin);
      if (url.origin !== window.location.origin) return;

      const targetPath = normalizePathname(url.pathname);
      if (!KNOWN_PATHS.has(targetPath)) {
        return;
      }

      // Let native hash scrolling handle same-page hash navigation
      if (targetPath === pathname && url.hash) {
        return;
      }

      event.preventDefault();
      window.history.pushState(null, '', url.pathname + url.search + url.hash);
      setPathname(targetPath);
      scrollToCurrentHash();
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleInternalClick);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleInternalClick);
    };
  }, [pathname]);

  useEffect(() => {
    if (isSubpage || isAdminRoute) return;

    scrollToCurrentHash();

    const root = mainRef.current;
    if (!root) return;

    const sections = Array.from(
      root.querySelectorAll<HTMLElement>(':scope > section, :scope > footer'),
    );

    if (typeof IntersectionObserver === 'undefined') {
      sections.forEach((el) => {
        el.dataset.visible = 'true';
      });
      return;
    }

    root.dataset.animReady = 'true';

    // Keep hero visible on mount so LCP paints immediately without delay.
    if (sections[0]) {
      sections[0].dataset.visible = 'true';
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            el.dataset.visible = 'true';
            observer.unobserve(el);
          }
        }
      },
      { threshold: 0.06 },
    );

    sections.slice(1).forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isAdminRoute, isSubpage]);

  if (isAdminRoute) {
    return (
      <Suspense fallback={null}>
        <AdminPortalPage />
      </Suspense>
    );
  }

  if (isBookingRoute) {
    return <BookingPage />;
  }

  if (isMusicRoute) {
    return <MusicMixesPage />;
  }

  if (isServicesRoute) {
    return <ServicesPage />;
  }

  if (isGalleryRoute) {
    return <GalleryPage />;
  }

  if (isShopRoute) {
    return <ShopPage />;
  }

  return (
    <main ref={mainRef} id="top">
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <BrandHeroSection />
      <AboutSection />
      <WorkIncludesSection />
      <ProductVideographySection />
      <YoutubeVideosSection />
      <MixcloudPlayerSection />
      <GallerySection />
      <ServicesProcessSection />
      <TestimonialsSection />
      <FaqSection />
      <FooterSection />
    </main>
  );
}

export default App;
