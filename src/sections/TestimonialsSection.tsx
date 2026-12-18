import { useState } from 'react';
import './TestimonialsSection.css';

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
}

const TESTIMONIALS: TestimonialItem[] = [
  {
    id: 'zinger-lamlam',
    quote:
      'Thank you so much for making our Halloween party absolute magic! Your DJ set was incredible, the music choice and energy were spot on, and you totally rocked the crowd and kept the vibe buzzing all night long.',
    author: 'Lamlam',
    role: 'ZINGER · HALLOWEEN PARTY',
  },
  {
    id: 'disneyland-gala',
    quote:
      'Corporate ballroom gala and chill house dinner transitions built smoothly around our timeline, shifting effortlessly from cocktail elegance to full dancefloor energy.',
    author: 'Hong Kong Disneyland Hotel',
    role: 'CORPORATE BALLROOM DEBUT · HK',
  },
  {
    id: 'yume-sonic',
    quote:
      'Live room reading across deep house, tech house, UK garage, pop, K-pop, and R&B, balancing seamless genre blends with custom guest requests throughout the night.',
    author: 'Yume Bar & Sonic Kitchen',
    role: 'BAR & CLUB NIGHT SETS · HONG KONG',
  },
  {
    id: 'crushed-gweilo',
    quote:
      'Personalised lounge and house soundscapes crafted after an upfront vibe consultation, moving smoothly from intimate dinner grooves into high-energy late-night mixes.',
    author: 'Crushed Wine & Gweilo',
    role: 'OPEN FORMAT RESIDENCY · HONG KONG',
  },
  {
    id: 'share-experience',
    quote:
      'Had Hershe at your event? Share how the night went through our short feedback form so future hosts and venues can read about your celebration.',
    author: 'Event Hosts & Planners',
    role: 'SHARE YOUR EXPERIENCE · HONG KONG',
  },
];

const VISIBLE_COUNT = 4;

export function TestimonialsSection() {
  const [startIndex, setStartIndex] = useState(0);

  const visibleItems = Array.from({ length: VISIBLE_COUNT }, (_, offset) => {
    const index = (startIndex + offset) % TESTIMONIALS.length;
    return TESTIMONIALS[index];
  });

  const handlePrev = () => {
    setStartIndex(
      (prev) => (prev - 1 + TESTIMONIALS.length) % TESTIMONIALS.length,
    );
  };

  const handleNext = () => {
    setStartIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <section
      id="testimonials"
      className="ts-section"
      aria-labelledby="ts-heading"
    >
      <div className="ts-inner">
        <header className="ts-header">
          <div className="ts-title-group">
            <h2 id="ts-heading" className="ts-heading">
              TESTIMONIALS
            </h2>
          </div>

          <div className="ts-controls">
            <a
              className="ts-feedback-link"
              href="https://forms.gle/dumM9ad66rDAemMQ7"
              target="_blank"
              rel="noreferrer"
            >
              Provide Feedback
            </a>

            <div className="ts-nav-group" role="group" aria-label="Slide testimonials">
              <button
                type="button"
                className="ts-circle-btn"
                onClick={handlePrev}
                aria-label="Previous testimonial"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M14.5 6.5 9 12l5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              <button
                type="button"
                className="ts-circle-btn"
                onClick={handleNext}
                aria-label="Next testimonial"
              >
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path
                    d="M9.5 6.5 15 12l-5.5 5.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <div className="ts-grid">
          {visibleItems.map((item) => (
            <article key={item.id} className="ts-card">
              <div className="ts-card-top">
                <span className="ts-quote-mark" aria-hidden="true">
                  “
                </span>
                <p className="ts-quote-copy">{item.quote}</p>
              </div>

              <footer className="ts-card-meta">
                <p className="ts-author">{item.author}</p>
                <p className="ts-role">{item.role}</p>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
