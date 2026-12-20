import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { FooterSection } from '../sections/FooterSection';
import { SOCIAL_PROFILES } from '../data/socials';
import './Subpage.css';

const INSTAGRAM_URL =
  SOCIAL_PROFILES.find((p) => p.id === 'instagram')?.href ??
  'https://www.instagram.com/hershe_choco';

export function ShopPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-main" id="top">
      <a className="skip-link" href="#shop-status">
        Skip to shop status
      </a>
      <SiteHeader activePath="/shop" />

      <section
        id="shop-status"
        className="sp-shop"
        aria-labelledby="shop-page-title"
      >
        <div className="sp-shop-card">
          <span className="sp-shop-badge">
            <span className="sp-shop-dot" aria-hidden="true" />
            Launching Soon
          </span>
          <h1 className="sp-shop-title" id="shop-page-title">
            Shop
            <br />
            Coming Soon
          </h1>
          <p className="sp-shop-sub">
            The official Hershe Choco store is on the way. Merch, limited drops,
            and curated items will be live here soon.
          </p>
          <div className="sp-shop-actions">
            <a
              className="sp-jump-link sp-jump-link--primary"
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noreferrer"
            >
              Follow @hershe_choco
            </a>
            <a className="sp-jump-link" href="/">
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
