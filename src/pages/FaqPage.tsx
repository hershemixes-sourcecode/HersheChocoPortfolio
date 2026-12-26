import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { FaqSection } from '../sections/FaqSection';
import { FooterSection } from '../sections/FooterSection';
import './Subpage.css';

export function FaqPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-main" id="top">
      <a className="skip-link" href="#faq">
        Skip to frequently asked questions
      </a>
      <SiteHeader activePath="/faq" />

      <FaqSection headingAs="h1" />
      <FooterSection />
    </main>
  );
}
