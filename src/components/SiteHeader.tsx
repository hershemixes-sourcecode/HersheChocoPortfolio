import { useEffect, useState } from 'react';
import { SITE_NAV_ITEMS, type SiteRoutePath } from '../data/navigation';
import './SiteHeader.css';

interface SiteHeaderProps {
  activePath: SiteRoutePath | null;
}

export function SiteHeader({ activePath }: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header className="sh-topbar">
      <a className="sh-wordmark" href="/" aria-label="DJ PORTFOLIO Home">
        <img
          className="sh-nav-mark"
          src="/images/hershe-logo.png"
          alt="Hershe Choco logo"
          width={36}
          height={36}
        />
        <span>DJ PORTFOLIO</span>
      </a>

      <nav className="sh-desktop-nav" aria-label="Primary site navigation">
        {SITE_NAV_ITEMS.filter((item) => item.route !== '/booking').map(
          (item) => {
            const isCurrent = Boolean(item.route && item.route === activePath);
            return (
              <a
                key={item.label}
                href={item.href}
                className={isCurrent ? 'is-current' : undefined}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {item.label}
              </a>
            );
          },
        )}
      </nav>

      <div className="sh-controls">
        <a
          className={`sh-nav-book ${activePath === '/booking' ? 'is-current' : ''}`}
          href={activePath === '/booking' ? '#inquiry' : '/booking'}
          aria-current={activePath === '/booking' ? 'page' : undefined}
        >
          Book
        </a>

        <button
          type="button"
          className="sh-menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="subpage-mobile-nav"
          aria-label={
            menuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span>{menuOpen ? 'Close' : 'Menu'}</span>
          <svg
            className="sh-menu-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {menuOpen ? (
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

      {menuOpen && (
        <nav
          id="subpage-mobile-nav"
          className="sh-mobile-drawer"
          aria-label="Mobile site navigation"
        >
          <ul className="sh-mobile-list">
            {SITE_NAV_ITEMS.map((item) => {
              const isCurrent = Boolean(item.route && item.route === activePath);
              return (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className={isCurrent ? 'is-current' : undefined}
                    aria-current={isCurrent ? 'page' : undefined}
                    onClick={() => setMenuOpen(false)}
                  >
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
