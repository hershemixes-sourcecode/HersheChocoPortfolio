import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { ServicesProcessSection } from '../sections/ServicesProcessSection';
import { TestimonialsSection } from '../sections/TestimonialsSection';
import { FooterSection } from '../sections/FooterSection';
import './Subpage.css';

export function ServicesPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-main" id="top">
      <a className="skip-link" href="#services">
        Skip to DJ services
      </a>
      <SiteHeader activePath="/services" />

      <section className="sp-hero" aria-labelledby="services-page-title">
        <div className="sp-hero-inner">
          <p className="sp-kicker">Hershe Choco · Tailored Event Sets</p>
          <h1 className="sp-title" id="services-page-title">
            DJ Services
          </h1>
          <p className="sp-lead">
            Open-format club nights, corporate galas, hotels, private events,
            and client testimonials — built to keep every room moving.
          </p>
          <nav className="sp-jumps" aria-label="Jump to services section">
            <a className="sp-jump-link" href="#services">
              Services
            </a>
            <a className="sp-jump-link" href="#testimonials">
              Testimonials
            </a>
            <a className="sp-jump-link sp-jump-link--primary" href="/booking#inquiry">
              Book Hershe
            </a>
          </nav>
        </div>
      </section>

      <ServicesProcessSection />
      <TestimonialsSection />
      <FooterSection />
    </main>
  );
}
