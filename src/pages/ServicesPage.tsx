import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { ServicesProcessSection } from '../sections/ServicesProcessSection';
import { TestimonialsSection } from '../sections/TestimonialsSection';
import { FaqSection } from '../sections/FaqSection';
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

      <ServicesProcessSection headingAs="h1" />
      <TestimonialsSection />
      <FaqSection />
      <FooterSection />
    </main>
  );
}
