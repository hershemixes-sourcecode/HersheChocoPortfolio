import { useEffect } from 'react';
import { SiteHeader } from '../components/SiteHeader';
import { AboutSection } from '../sections/AboutSection';
import { FooterSection } from '../sections/FooterSection';
import './Subpage.css';

export function AboutPage() {
  useEffect(() => {
    document.documentElement.classList.add('is-subpage');
    return () => {
      document.documentElement.classList.remove('is-subpage');
    };
  }, []);

  return (
    <main className="sp-main" id="top">
      <a className="skip-link" href="#about">
        Skip to about
      </a>
      <SiteHeader activePath="/about" />

      <AboutSection headingAs="h1" />
      <FooterSection />
    </main>
  );
}
