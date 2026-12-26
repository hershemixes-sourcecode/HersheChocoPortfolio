import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { BrandHeroSection } from './sections/BrandHeroSection';
import { AboutSection } from './sections/AboutSection';
import { MixcloudPlayerSection } from './sections/MixcloudPlayerSection';
import { FooterSection } from './sections/FooterSection';
import { BookingPage } from './pages/BookingPage';
import { AboutPage } from './pages/AboutPage';
import { MusicMixesPage } from './pages/MusicMixesPage';
import { ServicesPage } from './pages/ServicesPage';
import { GalleryPage } from './pages/GalleryPage';
import { FaqPage } from './pages/FaqPage';
import { ShopPage } from './pages/ShopPage';
import { SiteHeader } from './components/SiteHeader';

const AdminPortalPage = lazy(() => import('./pages/AdminPortalPage'));
const HERO_VIDEO_PREFETCH_URL = '/videos/contact-hero-hershe.mp4?v=3';
let bookingVideoPrefetched = false;

function prefetchBookingVideo() {
  if (bookingVideoPrefetched || typeof document === 'undefined') return;
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (conn?.saveData || conn?.effectiveType === '2g') return;
  bookingVideoPrefetched = true;
  const link = document.createElement('link');
  link.rel = 'prefetch';
  link.as = 'video';
  link.href = HERO_VIDEO_PREFETCH_URL;
  document.head.appendChild(link);
}
const SECRET_ADMIN_PATH = '/studio-hershe-9x4k';
const KNOWN_PATHS = new Set([
  '/',
  '/about',
  '/music',
  '/services',
  '/gallery',
  '/faq',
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
  const isAboutRoute = pathname === '/about';
  const isMusicRoute = pathname === '/music';
  const isServicesRoute = pathname === '/services';
  const isGalleryRoute = pathname === '/gallery';
  const isFaqRoute = pathname === '/faq';
  const isShopRoute = pathname === '/shop';
  const isAdminRoute = pathname === SECRET_ADMIN_PATH;
  const isNotFoundRoute = !KNOWN_PATHS.has(pathname);
  const isSubpage =
    isBookingRoute ||
    isAboutRoute ||
    isMusicRoute ||
    isServicesRoute ||
    isGalleryRoute ||
    isFaqRoute ||
    isShopRoute ||
    isNotFoundRoute;

  useEffect(() => {
    if (isAdminRoute) {
      document.title = 'Studio Vault | Hershe Choco Media Admin';
    } else if (isNotFoundRoute) {
      document.title = 'Page Not Found | Hershe Choco';
    } else if (isBookingRoute) {
      document.title = 'Book Hershe Choco | Hong Kong · Open Format DJ Bookings';
    } else if (isAboutRoute) {
      document.title = 'About | Hershe Choco — Hong Kong Open Format DJ';
    } else if (isMusicRoute) {
      document.title = 'Music & Mixes | Hershe Choco — Hong Kong Open Format DJ';
    } else if (isServicesRoute) {
      document.title = 'DJ Services & Testimonials | Hershe Choco';
    } else if (isGalleryRoute) {
      document.title = 'Gallery | Hershe Choco — Moments From the Booth';
    } else if (isFaqRoute) {
      document.title = 'FAQ | Hershe Choco — Booking & Event Questions';
    } else if (isShopRoute) {
      document.title = 'Shop — Coming Soon | Hershe Choco';
    } else {
      document.title = 'Hershe Choco | Open Format DJ Portfolio, Hong Kong';
    }

    const canonicalHref = `https://hersheofficial.com${pathname === '/' ? '/' : pathname}`;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl && !isAdminRoute && !isNotFoundRoute) {
      canonicalEl.href = canonicalHref;
    }
    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl && !isAdminRoute && !isNotFoundRoute) {
      ogUrlEl.content = canonicalHref;
    }
    let robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (isAdminRoute || isNotFoundRoute) {
      if (!robotsMeta) {
        robotsMeta = document.createElement('meta');
        robotsMeta.name = 'robots';
        document.head.appendChild(robotsMeta);
      }
      robotsMeta.content = 'noindex, nofollow';
    } else if (robotsMeta) {
      robotsMeta.remove();
    }
  }, [
    isAboutRoute,
    isAdminRoute,
    isBookingRoute,
    isFaqRoute,
    isGalleryRoute,
    isMusicRoute,
    isNotFoundRoute,
    isServicesRoute,
    isShopRoute,
    pathname,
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

      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest('a');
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

    const handlePrefetchPointer = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return;
      const anchor = event.target.closest('a[href^="/booking"]');
      if (anchor) prefetchBookingVideo();
    };

    window.addEventListener('popstate', handlePopState);
    document.addEventListener('click', handleInternalClick);
    document.addEventListener('pointerenter', handlePrefetchPointer, true);
    document.addEventListener('pointerdown', handlePrefetchPointer, true);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      document.removeEventListener('click', handleInternalClick);
      document.removeEventListener('pointerenter', handlePrefetchPointer, true);
      document.removeEventListener('pointerdown', handlePrefetchPointer, true);
    };
  }, [pathname]);

  // Warm the Booking hero video during browser idle time so /booking opens instantaneously
  useEffect(() => {
    if (isAdminRoute || isBookingRoute || isNotFoundRoute) return;
    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (win.requestIdleCallback) {
      const id = win.requestIdleCallback(prefetchBookingVideo, { timeout: 2500 });
      return () => win.cancelIdleCallback?.(id);
    }
    const timer = window.setTimeout(prefetchBookingVideo, 1800);
    return () => window.clearTimeout(timer);
  }, [isAdminRoute, isBookingRoute, isNotFoundRoute]);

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

  if (isAboutRoute) {
    return <AboutPage />;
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

  if (isFaqRoute) {
    return <FaqPage />;
  }

  if (isShopRoute) {
    return <ShopPage />;
  }

  if (isNotFoundRoute) {
    return (
      <main className="sp-main" id="top">
        <a className="skip-link" href="#not-found">
          Skip to content
        </a>
        <SiteHeader activePath={null} />
        <section
          id="not-found"
          className="sp-shop"
          aria-labelledby="not-found-title"
        >
          <div className="sp-shop-card">
            <span className="sp-shop-badge">404</span>
            <h1 className="sp-shop-title" id="not-found-title">
              Page Not
              <br />
              Found
            </h1>
            <p className="sp-shop-sub">
              The page you requested does not exist on hersheofficial.com.
            </p>
            <div className="sp-shop-actions">
              <a className="sp-jump-link sp-jump-link--primary" href="/">
                Back to Home
              </a>
              <a className="sp-jump-link" href="/booking#inquiry">
                Book Hershe
              </a>
            </div>
          </div>
        </section>
        <FooterSection />
      </main>
    );
  }

  return (
    <main ref={mainRef} id="top">
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <BrandHeroSection />
      <AboutSection />
      <MixcloudPlayerSection />
      <FooterSection />
    </main>
  );
}

export default App;
