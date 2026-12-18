import type { CSSProperties } from 'react';
import './FooterSection.css';
import { SOCIAL_PROFILES } from '../data/socials';
import { SocialIcon } from '../components/SocialIcons';

const NAV_LINKS = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/#about' },
  { label: 'Work', href: '/#work' },
  { label: 'Live Sets', href: '/#sets' },
  { label: 'YouTube', href: '/#youtube' },
  { label: 'Tracks', href: '/#tracks' },
  { label: 'Gallery', href: '/#gallery' },
  { label: 'DJ Services', href: '/#services' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Contact', href: '/booking' },
] as const;

const SOCIAL_LINKS = SOCIAL_PROFILES.filter((p) => p.id !== 'email');

// Base amplitude envelope modeled on the mirrored waveform reference (0.08..1.0)
const WAVE_ENVELOPE = [
  0.14, 0.24, 0.36, 0.48, 0.32, 0.2, 0.26, 0.42, 0.64, 0.94, 0.72, 0.44, 0.28,
  0.22, 0.26, 0.34, 0.38, 0.26, 0.18, 0.24, 0.34, 0.42, 0.36, 0.22, 0.14, 0.12,
  0.12, 0.12, 0.12, 0.14, 0.14, 0.14, 0.18, 0.26, 0.34, 0.4, 0.34, 0.22,
] as const;

export function FooterSection() {
  return (
    <footer
      id="footer"
      className="rejouice-footer"
      aria-label="Site footer and DJ booking contact"
    >
      <div className="rf-inner">
        <div className="rf-top-grid">
          <div className="rf-intro">
            <p className="rf-tagline">
              Where emotions turn into sound. Open format sets, made for your
              room.
            </p>

            <a className="rf-cta" href="/booking#inquiry">
              Book Hershe
            </a>

            <div className="rf-wave-wrap" aria-hidden="true">
              <div className="rf-wave-row rf-wave-row--top">
                {WAVE_ENVELOPE.map((amp, idx) => (
                  <span
                    key={`top-${idx}`}
                    className="rf-wave-bar"
                    style={
                      {
                        '--amp': amp,
                        '--dur': `${1.45 + ((idx * 0.23) % 0.85)}s`,
                        '--delay': `${-(idx * 0.11).toFixed(2)}s`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
              <div className="rf-wave-row rf-wave-row--reflect">
                {WAVE_ENVELOPE.map((amp, idx) => (
                  <span
                    key={`ref-${idx}`}
                    className="rf-wave-bar rf-wave-bar--reflect"
                    style={
                      {
                        '--amp': amp,
                        '--dur': `${1.45 + ((idx * 0.23) % 0.85)}s`,
                        '--delay': `${-(idx * 0.11).toFixed(2)}s`,
                      } as CSSProperties
                    }
                  />
                ))}
              </div>
            </div>
          </div>

          <nav className="rf-nav-col" aria-label="Footer navigation">
            <ul className="rf-list">
              {NAV_LINKS.map((link) => (
                <li key={link.label}>
                  <a className="rf-link" href={link.href}>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="rf-social-col">
            <ul className="rf-list rf-social-list" aria-label="Social media">
              {SOCIAL_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    className="rf-link rf-link--ext rf-link--social"
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={link.ariaLabel}
                  >
                    <SocialIcon id={link.id} className="rf-social-svg" />
                    <span>{link.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rf-mid-grid">
          <div className="rf-locations" aria-hidden="true" />

          <div className="rf-email-col">
            <a className="rf-link" href="mailto:hershemixes@gmail.com">
              hershemixes@gmail.com
            </a>
          </div>

          <div className="rf-legal-col">
            <p className="rf-legal">©2026 Hershe Choco</p>
          </div>
        </div>

        <div className="rf-wordmark-wrap">
          <svg
            className="rf-wordmark"
            viewBox="0 0 1094 162"
            fill="none"
            role="img"
            aria-label="djhershe"
          >
            {/* d */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M 106 2 L 131 2 L 131 155 L 107 155 L 107 137 C 97 151 81 159 60 159 C 22 159 0 129 0 84 C 0 39 22 9 60 9 C 80 9 96 17 106 31 Z M 66 32 C 40 32 25 52 25 84 C 25 116 40 136 66 136 C 91 136 106 116 106 84 C 106 52 91 32 66 32 Z"
              fill="currentColor"
            />
            {/* j (dotless geometric sweep) */}
            <path
              d="M 205 5 L 230 5 L 230 94 C 230 138 203 158 161 158 L 153 158 L 153 133 L 162 133 C 191 133 205 121 205 92 Z"
              fill="currentColor"
            />
            {/* h */}
            <path
              d="M 262 2 L 287 2 L 287 36 C 297 19 314 9 337 9 C 371 9 391 31 391 70 L 391 155 L 366 155 L 366 72 C 366 47 353 33 329 33 C 304 33 287 50 287 77 L 287 155 L 262 155 Z"
              fill="currentColor"
            />
            {/* e */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M 484 7 C 527 7 554 37 554 81 L 554 91 L 439 91 C 442 118 459 136 487 136 C 507 136 520 128 527 113 L 551 122 C 541 146 518 159 486 159 C 441 159 413 128 413 83 C 413 38 441 7 484 7 Z M 484 29 C 459 29 443 44 439 69 L 528 69 C 526 44 509 29 484 29 Z"
              fill="currentColor"
            />
            {/* r (rejouice geometric arch) */}
            <path
              d="M 578 10 L 603 10 L 603 34 C 613 17 629 8 651 8 L 659 8 L 659 33 L 649 33 C 621 33 603 51 603 82 L 603 155 L 578 155 Z"
              fill="currentColor"
            />
            {/* s */}
            <path
              d="M 728 7 C 759 7 779 21 784 44 L 760 50 C 756 36 745 28 727 28 C 708 28 697 37 697 49 C 697 61 709 67 732 72 L 746 75 C 774 81 790 95 790 117 C 790 142 767 159 731 159 C 695 159 672 143 667 116 L 692 110 C 696 127 710 137 731 137 C 752 137 764 128 764 116 C 764 104 753 98 732 94 L 718 91 C 689 85 673 71 673 49 C 673 24 695 7 728 7 Z"
              fill="currentColor"
            />
            {/* h */}
            <path
              d="M 812 2 L 837 2 L 837 36 C 847 19 864 9 887 9 C 921 9 941 31 941 70 L 941 155 L 916 155 L 916 72 C 916 47 903 33 879 33 C 854 33 837 50 837 77 L 837 155 L 812 155 Z"
              fill="currentColor"
            />
            {/* e */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M 1030 7 C 1070 7 1094 37 1094 81 L 1094 91 L 987 91 C 990 118 1006 136 1032 136 C 1051 136 1063 128 1070 113 L 1092 122 C 1083 146 1061 159 1031 159 C 989 159 963 128 963 83 C 963 38 989 7 1030 7 Z M 1030 29 C 1007 29 991 44 987 69 L 1070 69 C 1068 44 1052 29 1030 29 Z"
              fill="currentColor"
            />
          </svg>
        </div>
      </div>
    </footer>
  );
}
