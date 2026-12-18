import { useEffect, useState } from 'react';
import './BrandHeroSection.css';
import { SOCIAL_PROFILES } from '../data/socials';
import { SocialIcon } from '../components/SocialIcons';
import { useSiteMedia } from '../context/useSiteMedia';

interface BrandHeroSectionProps {
  modelSrc?: string;
  modelAlt?: string;
}

const HERO_TABS = [
  { label: 'ABOUT', href: '#about' },
  { label: 'WORK', href: '#work' },
  { label: 'SETS', href: '#sets' },
  { label: 'YOUTUBE', href: '#youtube' },
  { label: 'TRACKS', href: '#tracks' },
  { label: 'GALLERY', href: '#gallery' },
  { label: 'SERVICES', href: '#services' },
  { label: 'FAQ', href: '#faq' },
  { label: 'CONTACT', href: '/booking' },
] as const;

const BARCODE_BARS = [
  4, 2, 1, 3, 1, 4, 2, 1, 2, 4, 1, 2, 3, 1, 1, 3, 2, 4, 1, 2, 2, 1, 4, 1, 3, 2,
  1, 3, 4, 1, 2, 1, 2, 4,
] as const;

function CornerTarget({ className }: { className: string }) {
  return (
    <svg
      className={`oh-corner-target ${className}`}
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="18" cy="18" r="10.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="18" cy="18" r="5.5" stroke="currentColor" strokeWidth="1" />
      <line x1="18" y1="2" x2="18" y2="34" stroke="currentColor" strokeWidth="1" />
      <line x1="2" y1="18" x2="34" y2="18" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function BrandHeroSection({
  modelSrc,
  modelAlt,
}: BrandHeroSectionProps) {
  const { media } = useSiteMedia();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const resolvedModelSrc = modelSrc ?? media.hero.modelSrc;
  const resolvedModelAlt = modelAlt ?? media.hero.modelAlt;

  useEffect(() => {
    if (!mobileNavOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileNavOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileNavOpen]);

  return (
    <section className="brand-hero" aria-label="DJ Portfolio Hero">
      <div className="oh-vignette" aria-hidden="true" />

      {/* Bottom editorial corner registration reticles */}
      <CornerTarget className="oh-corner-target--bl" />
      <CornerTarget className="oh-corner-target--br" />

      {/* Side vertical margin labels */}
      <span className="oh-side-label oh-side-label--left" aria-hidden="true">
        DJ
      </span>
      <span className="oh-side-label oh-side-label--right" aria-hidden="true">
        CHOCO
      </span>

      <div className="brand-hero-inner">
        {/* Top Navbar */}
        <header className="brand-header">
          <a className="brand-nav-logo" href="#top" aria-label="DJ Hershe home">
            <img
              className="brand-nav-mark"
              src="/images/hershe-logo.png"
              alt="Hershe Choco logo"
              width={36}
              height={36}
            />
            <span>DJ PORTFOLIO</span>
          </a>

          <div className="brand-mobile-controls">
            <a className="brand-mobile-contact" href="/booking">
              CONTACT
            </a>
            <button
              type="button"
              className="brand-menu-toggle"
              aria-expanded={mobileNavOpen}
              aria-controls="primary-hero-nav"
              aria-label={
                mobileNavOpen ? 'Close navigation menu' : 'Open navigation menu'
              }
              onClick={() => setMobileNavOpen((prev) => !prev)}
            >
              <span>{mobileNavOpen ? 'CLOSE' : 'MENU'}</span>
              <svg
                className="brand-menu-icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {mobileNavOpen ? (
                  <>
                    <line x1="6" y1="6" x2="18" y2="18" />
                    <line x1="18" y1="6" x2="6" y2="18" />
                  </>
                ) : (
                  <>
                    <line x1="4" y1="7" x2="20" y2="7" />
                    <line x1="4" y1="12" x2="20" y2="12" />
                    <line x1="4" y1="17" x2="20" y2="17" />
                  </>
                )}
              </svg>
            </button>
          </div>

          <nav
            id="primary-hero-nav"
            className={`brand-nav ${mobileNavOpen ? 'is-open' : ''}`}
            aria-label="Primary section navigation"
          >
            <ul className="brand-nav-list">
              {HERO_TABS.map((tab) => (
                <li key={tab.href}>
                  <a
                    className="brand-nav-link"
                    href={tab.href}
                    onClick={() => setMobileNavOpen(false)}
                  >
                    {tab.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </header>

        {/* Top Poster Metadata Row */}
        <div className="oh-meta-top" aria-hidden="true">
          <div className="oh-copy-left">
            <p>©2026 HERSHE CHOCO. ALL RIGHTS RESERVED.</p>
            <p>OPEN FORMAT DJ &amp; VOCALIST · HONG KONG.</p>
          </div>

          <div className="oh-meta-right">
            <div className="oh-issue-text">
              <strong>HERSHE ISSUE · 01</strong>
              <span>HONG KONG / 2026</span>
            </div>

            <div className="oh-barcode-wrap">
              <svg
                className="oh-barcode-svg"
                viewBox="0 0 116 32"
                fill="currentColor"
              >
                {BARCODE_BARS.reduce<{ x: number; els: React.ReactNode[] }>(
                  (acc, w, idx) => {
                    if (idx % 2 === 0) {
                      acc.els.push(
                        <rect
                          key={idx}
                          x={acc.x}
                          y={0}
                          width={w}
                          height={30}
                        />,
                      );
                    }
                    acc.x += w + 1.2;
                    return acc;
                  },
                  { x: 0, els: [] },
                ).els}
              </svg>
              <span className="oh-barcode-num">0113 2026 0852</span>
            </div>
          </div>
        </div>

        {/* Center Main Stage: NO. 0007 + HER | Centered Subject | SHE */}
        <div className="oh-stage">
          <div className="oh-word-col oh-word-col--left">
            <div className="oh-serial-row" aria-hidden="true">
              <span className="oh-serial-label">
                NO. <strong>0001</strong>
              </span>
              <span className="oh-slash-stripes" />
            </div>

            <h1 className="oh-display-word" aria-label="HER SHE — Hershe Choco">
              HER
            </h1>
          </div>

          <div className="oh-subject-wrap">
            <img
              className="oh-subject-img"
              src={resolvedModelSrc}
              alt={resolvedModelAlt}
              width={833}
              height={815}
              fetchPriority="high"
            />
          </div>

          <div className="oh-word-col oh-word-col--right">
            <div className="oh-pixel-squares" aria-hidden="true">
              <span className="oh-sq oh-sq--solid" />
              <span className="oh-sq oh-sq--corner" />
              <span className="oh-sq oh-sq--solid" />
            </div>

            <span className="oh-display-word" aria-hidden="true">
              SHE
            </span>
          </div>
        </div>

        {/* Bottom Poster Editorial Blocks */}
        <div className="oh-bottom-grid">
          {/* Col 1: Wireframe globe + HERSHE MUSIC + cross grid */}
          <div className="oh-block oh-block--globe">
            <div className="oh-globe-head">
              <svg
                className="oh-globe-svg"
                viewBox="0 0 56 36"
                fill="none"
                aria-hidden="true"
              >
                <ellipse
                  cx="28"
                  cy="18"
                  rx="25"
                  ry="15.5"
                  stroke="currentColor"
                  strokeWidth="1.2"
                />
                <ellipse
                  cx="28"
                  cy="18"
                  rx="14"
                  ry="15.5"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <line
                  x1="28"
                  y1="2.5"
                  x2="28"
                  y2="33.5"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <line
                  x1="3"
                  y1="18"
                  x2="53"
                  y2="18"
                  stroke="currentColor"
                  strokeWidth="1.1"
                />
                <path
                  d="M6 10.5 Q28 14 50 10.5"
                  stroke="currentColor"
                  strokeWidth="1"
                />
                <path
                  d="M6 25.5 Q28 22 50 25.5"
                  stroke="currentColor"
                  strokeWidth="1"
                />
              </svg>
              <div className="oh-globe-title">
                <span>HERSHE</span>
                <span>MUSIC</span>
              </div>
            </div>

            <p className="oh-block-sub">
              OPEN FORMAT
              <br />
              SETS VOL.01
            </p>

            <div className="oh-plus-grid" aria-hidden="true">
              {Array.from({ length: 12 }).map((_, i) => (
                <span key={i}>+</span>
              ))}
            </div>
          </div>

          {/* Col 2: Social media accounts */}
          <div className="oh-block oh-block--num">
            <strong className="oh-hash-num">SOCIAL MEDIA</strong>
            <p className="oh-block-label">
              <strong>ACCOUNTS</strong>
              <span>IG @HERSHE.MUSIC · TG @HERSHE_CHOCO</span>
              <span>MIXCLOUD / HERSHEMUSIC</span>
            </p>
            <ul className="brand-socials" aria-label="Social media accounts">
              {SOCIAL_PROFILES.map((item) => (
                <li key={item.id}>
                  <a
                    className="brand-social-link"
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    aria-label={item.ariaLabel}
                    title={item.ariaLabel}
                  >
                    <SocialIcon id={item.id} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Target crosshair + Hong Kong coordinates */}
          <div className="oh-block oh-block--coords">
            <svg
              className="oh-mid-target"
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="32"
                cy="32"
                r="20"
                stroke="currentColor"
                strokeWidth="1.2"
              />
              <circle
                cx="32"
                cy="32"
                r="10"
                stroke="currentColor"
                strokeWidth="1"
              />
              <line
                x1="32"
                y1="4"
                x2="32"
                y2="60"
                stroke="currentColor"
                strokeWidth="1"
              />
              <line
                x1="4"
                y1="32"
                x2="60"
                y2="32"
                stroke="currentColor"
                strokeWidth="1"
              />
            </svg>
            <p className="oh-coords-text">
              22°19&apos;09.6&quot;N
              <br />
              114°10&apos;09.8&quot;E
            </p>
          </div>

          {/* Col 4: >> HERSHE + red star + editorial micro note + website */}
          <div className="oh-block oh-block--statement">
            <span className="oh-chevrons" aria-hidden="true">
              &gt;&gt;
            </span>
            <div className="oh-statement-title">
              <strong>HERSHE</strong>
              <svg
                className="oh-red-star"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 1 L14.4 9.6 L23 12 L14.4 14.4 L12 23 L9.6 14.4 L1 12 L9.6 9.6 Z" />
              </svg>
            </div>
            <p className="oh-micro-copy">
              HERSHE CHOCO PRESENTS OPEN FORMAT SETS FOR CLUB NIGHTS, GALAS AND
              BRAND EVENTS IN HONG KONG AND WORLDWIDE.
            </p>
            <a
              className="brand-website"
              href="https://hershechoco.com/"
              target="_blank"
              rel="noreferrer"
            >
              HERSHECHOCO.COM
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
