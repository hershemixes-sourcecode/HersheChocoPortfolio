import './HeroSection.css';

interface HeroSectionProps {
  portraitSrc?: string;
  portraitAlt?: string;
}

const NAV_ITEMS = [
  { label: 'SERVICES', href: '#services' },
  { label: 'PORTFOLIO', href: '#portfolio' },
  { label: 'INQUIRE', href: '#inquire' },
] as const;

const COOPER_PATH =
  'M 27 46 C 28 26, 29 3, 24 1 C 17 -1, 7 25, 3 56 C 0 77, 4 88, 13 87 C 23 86, 34 67, 40 52 ' +
  'C 43 46, 38 45, 37 52 C 36 58, 42 60, 46 54 C 48 50, 46 45, 42 46 C 44 50, 50 51, 54 49 ' +
  'C 57 45, 52 45, 51 52 C 50 58, 56 60, 60 54 C 62 50, 60 45, 56 46 C 58 50, 64 49, 69 40 ' +
  'L 61 103 L 68 54 ' +
  'C 72 43, 80 39, 82 45 C 84 51, 76 59, 69 57 C 74 56, 82 53, 89 48 ' +
  'C 94 44, 94 40, 90 41 C 86 42, 84 52, 88 57 C 92 61, 99 54, 105 44 ' +
  'C 109 39, 111 42, 108 49 C 106 55, 109 59, 112 58 C 115 57, 116 52, 118 48';

export function HeroSection({
  portraitSrc = '/images/hero-portrait.png',
  portraitAlt = 'DJ portrait in leather jacket with headphones',
}: HeroSectionProps) {
  return (
    <section className="hero-section" aria-label="Hero">
      <div className="hero-inner">
        <div className="hero-left">
          <nav className="hero-nav" aria-label="Primary navigation">
            <ul className="hero-nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <a className="hero-nav-link" href={item.href}>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hero-content">
            <div className="hero-lockup">
              <h1 className="hero-title" aria-label="Angel Cooper">
                <span className="hero-display-name" aria-hidden="true">
                  ANGEL
                </span>
                <svg
                  className="hero-script-svg"
                  viewBox="-4 -4 140 118"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d={COOPER_PATH}
                    stroke="var(--bg-cream)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d={COOPER_PATH}
                    stroke="var(--ink-dark)"
                    strokeWidth="2.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </h1>

              <p className="hero-subtitle">UGC PORTFOLIO</p>

              <a className="hero-pill-cta" href="#inquire">
                WORK WITH ME : - )
              </a>
            </div>

            <ul className="hero-socials" aria-label="Social links">
              <li>
                <a
                  className="hero-social-link"
                  href="#youtube"
                  aria-label="YouTube"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M21.6 7.8a2.7 2.7 0 0 0-1.9-1.9C18 5.45 12 5.45 12 5.45s-6 0-7.7.45A2.7 2.7 0 0 0 2.4 7.8 28 28 0 0 0 1.95 12a28 28 0 0 0 .45 4.2 2.7 2.7 0 0 0 1.9 1.9c1.7.45 7.7.45 7.7.45s6 0 7.7-.45a2.7 2.7 0 0 0 1.9-1.9A28 28 0 0 0 22.05 12a28 28 0 0 0-.45-4.2ZM10 14.75v-5.5L15 12l-5 2.75Z"
                    />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  className="hero-social-link"
                  href="#instagram"
                  aria-label="Instagram"
                >
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <rect
                      x="3.2"
                      y="3.2"
                      width="17.6"
                      height="17.6"
                      rx="4.8"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle
                      cx="12"
                      cy="12"
                      r="4"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <circle cx="17" cy="7" r="1.2" fill="currentColor" />
                  </svg>
                </a>
              </li>
              <li>
                <a className="hero-social-link" href="#x" aria-label="X">
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path
                      d="M4.2 3.75h4.3l4.15 5.95 5.15-5.95h1.95L13.5 10.95 20.1 20.25h-4.3l-4.5-6.4-5.6 6.4H3.75l6.65-7.65L4.2 3.75Zm2.45 1.3 9.75 13.9h1.45L8.1 5.05H6.65Z"
                      fill="currentColor"
                    />
                  </svg>
                </a>
              </li>
              <li>
                <a
                  className="hero-social-link"
                  href="#facebook"
                  aria-label="Facebook"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="currentColor"
                      d="M12 2.5a9.5 9.5 0 0 0-1.48 18.88v-6.66H7.98v-2.72h2.54v-2.07c0-2.51 1.49-3.9 3.78-3.9 1.1 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.72h-2.34v6.66A9.5 9.5 0 0 0 12 2.5Z"
                    />
                  </svg>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="hero-right">
          <img
            className="hero-portrait-img"
            src={portraitSrc}
            alt={portraitAlt}
            width={816}
            height={885}
            fetchPriority="high"
          />
        </div>
      </div>
    </section>
  );
}
