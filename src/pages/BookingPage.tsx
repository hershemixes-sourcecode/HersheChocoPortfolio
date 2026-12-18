import { useEffect, useRef, useState } from 'react';
import { SOCIAL_PROFILES } from '../data/socials';
import { SocialIcon } from '../components/SocialIcons';
import { FooterSection } from '../sections/FooterSection';
import { useSiteMedia } from '../context/useSiteMedia';
import './BookingPage.css';

interface BookingFormState {
  name: string;
  email: string;
  phone: string;
  eventDate: string;
  city: string;
  venue: string;
  budget: string;
  message: string;
  website: string;
}

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

const INITIAL_FORM: BookingFormState = {
  name: '',
  email: '',
  phone: '',
  eventDate: '',
  city: '',
  venue: '',
  budget: '',
  message: '',
  website: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LIVE_VIDEO_YOUTUBE_ID = 'FMSy4EOaUGw';
const HERO_STAGE_VIDEO = '/videos/contact-hero-hershe.mp4';
const HERO_STAGE_POSTER = '/images/contact-hero-hershe.jpg';

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
    >
      <rect x="8" y="8" width="12" height="13" rx="1.5" />
      <path d="M15.5 5.5v-2H3.5v13H6" />
    </svg>
  );
}

export function BookingPage() {
  const { media } = useSiteMedia();
  const liveYoutubeId = media.booking.youtubeVideoId || LIVE_VIDEO_YOUTUBE_ID;
  const liveVideoEmbed = `https://www.youtube.com/embed/${liveYoutubeId}?autoplay=1&rel=0`;
  const liveVideoPoster = `https://i.ytimg.com/vi/${liveYoutubeId}/sddefault.jpg`;
  const heroStageVideo = media.booking.heroVideoSrc || HERO_STAGE_VIDEO;
  const heroStagePoster = media.booking.heroPosterSrc || HERO_STAGE_POSTER;
  const [form, setForm] = useState<BookingFormState>(INITIAL_FORM);
  const [touched, setTouched] = useState<Record<keyof FieldErrors, boolean>>({
    name: false,
    email: false,
    message: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [isPlayingLive, setIsPlayingLive] = useState(false);

  const nameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);
  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    document.documentElement.classList.add('is-booking-page');
    const heroVideo = heroVideoRef.current;
    if (heroVideo) {
      heroVideo.muted = true;
      heroVideo.play().catch(() => {});
    }
    return () => {
      document.documentElement.classList.remove('is-booking-page');
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const flashCopied = (key: string) => {
    setCopiedKey(key);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiedKey(null);
    }, 2200);
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flashCopied(key);
    } catch {
      flashCopied(key);
    }
  };

  const getErrors = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!form.name.trim()) errs.name = 'Please enter your name.';
    if (!form.email.trim() || !EMAIL_REGEX.test(form.email.trim())) {
      errs.email = 'Enter an email address in the format you@example.com.';
    }
    if (!form.message.trim()) {
      errs.message = 'Please share your event vibe, timeline, or message.';
    }
    return errs;
  };

  const errors = getErrors();
  const showError = (field: keyof FieldErrors) =>
    Boolean(touched[field] && errors[field]);

  const formattedDraft = [
    `Name: ${form.name.trim()}`,
    `Email: ${form.email.trim()}`,
    `Phone / WhatsApp: ${form.phone.trim()}`,
    `Event date: ${form.eventDate.trim()}`,
    `City / country: ${form.city.trim()}`,
    `Venue or festival: ${form.venue.trim()}`,
    `Budget and currency: ${form.budget.trim()}`,
    '',
    `Message: ${form.message.trim()}`,
  ].join('\n');

  const mailtoHref = (() => {
    const subject = encodeURIComponent(
      `DJ HERSHE booking inquiry from ${form.name.trim() || 'Event Organizer'}`,
    );
    const body = encodeURIComponent(formattedDraft);
    return `mailto:hershemixes@gmail.com?subject=${subject}&body=${body}`;
  })();

  const updateField = (field: keyof BookingFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({ name: true, email: true, message: true });
    setSubmitError(null);

    const currentErrors = getErrors();
    if (currentErrors.name) {
      nameRef.current?.focus();
      return;
    }
    if (currentErrors.email) {
      emailRef.current?.focus();
      return;
    }
    if (currentErrors.message) {
      messageRef.current?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/send-booking', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await response.json().catch(() => null)) as {
        ok?: boolean;
        error?: string;
      } | null;

      if (!response.ok || !data?.ok) {
        setSubmitError(
          data?.error ||
            'Unable to send inquiry right now. Please try again or email hershemixes@gmail.com directly.',
        );
        return;
      }

      setSubmitted(true);
    } catch {
      setSubmitError(
        'Network error sending inquiry. Please try again or use Copy inquiry below.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setTouched({ name: false, email: false, message: false });
    setSubmitted(false);
    setSubmitError(null);
    window.setTimeout(() => {
      nameRef.current?.focus();
    }, 0);
  };

  const toggleLiveVideo = () => {
    setIsPlayingLive((prev) => !prev);
  };

  const contactSocials = SOCIAL_PROFILES.filter((p) => p.id !== 'email');

  return (
    <main className="bk-main" id="top">
      <a className="skip-link" href="#inquiry">
        Skip to booking inquiry
      </a>
      <header className="bk-topbar">
        <a className="bk-wordmark" href="/" aria-label="DJ PORTFOLIO Home">
          <img
            className="bk-nav-mark"
            src="/images/hershe-logo.png"
            alt="Hershe Choco logo"
            width={36}
            height={36}
          />
          <span>DJ PORTFOLIO</span>
        </a>

        <nav className="bk-desktop-nav" aria-label="Primary section navigation">
          <a href="/#about">About</a>
          <a href="/#work">Work</a>
          <a href="/#sets">Sets</a>
          <a href="/#youtube">YouTube</a>
          <a href="/#tracks">Tracks</a>
          <a href="/#gallery">Gallery</a>
          <a href="/#services">Services</a>
          <a href="/#faq">FAQ</a>
        </nav>

        <a className="bk-nav-book" href="#inquiry" aria-current="page">
          Contact
        </a>
      </header>

      {/* Top Dark Hero */}
      <section className="bk-top" aria-labelledby="bk-hero-title">
        <video
          ref={heroVideoRef}
          className="bk-top-img"
          src={heroStageVideo}
          poster={heroStagePoster}
          width={1280}
          height={720}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          onEnded={(e) => {
            e.currentTarget.currentTime = 0;
            void e.currentTarget.play().catch(() => {});
          }}
        />

        <div className="bk-intro">
          <div className="bk-kicker">
            <span>Hong Kong</span>
            <span>Worldwide</span>
          </div>

          <h1 id="bk-hero-title">
            Book <span>HERSHE</span>
          </h1>

          <p>
            For club nights, corporate galas, hotels and private events in Hong
            Kong and worldwide.
          </p>

          <div className="bk-actions">
            <a className="bk-btn bk-btn--primary" href="#inquiry">
              Booking inquiry
            </a>
            <a className="bk-btn bk-btn--ghost" href="/#tracks">
              Listen to mixes
            </a>
          </div>

          <div className="bk-detail-tools">
            <a href="mailto:hershemixes@gmail.com">hershemixes@gmail.com</a>
            <button
              className="bk-copy-control"
              type="button"
              onClick={() => copyText('page-link', window.location.href)}
            >
              <CopyIcon />
              <span aria-live="polite">
                {copiedKey === 'page-link' ? 'Copied link' : 'Copy link'}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Cream Paper Section: Contact Form + Event Details + Live Video */}
      <section
        className="bk-promoter bk-paper bk-inset"
        aria-labelledby="bk-contact-heading"
      >
        <div className="bk-rule">
          <span>Booking contact</span>
          <span>HERSHE CHOCO</span>
        </div>

        <div className="bk-promoter-grid">
          <div className="bk-inquiry" id="inquiry">
            <h2 id="bk-contact-heading">Contact Details</h2>
            <p>
              Share your contact info and event details to send your booking
              inquiry straight to hershemixes@gmail.com, or copy your details
              below.
            </p>

            {submitted ? (
              <div className="bk-success" role="status" aria-live="polite">
                <p className="bk-success-title">
                  Thank you, {form.name.trim()}. Your booking inquiry has been
                  sent.
                </p>
                <p className="bk-success-copy">
                  Your message has been delivered to{' '}
                  <strong>hershemixes@gmail.com</strong>. You can copy your
                  submitted details or start a new inquiry below.
                </p>

                <div className="bk-success-actions">
                  <a className="bk-btn bk-btn--primary" href={mailtoHref}>
                    Open email app
                  </a>
                  <button
                    type="button"
                    className="bk-secondary-btn"
                    onClick={() => copyText('inquiry', formattedDraft)}
                  >
                    {copiedKey === 'inquiry' ? 'Copied inquiry' : 'Copy inquiry'}
                  </button>
                  <button
                    type="button"
                    className="bk-secondary-btn"
                    onClick={handleReset}
                  >
                    New inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="bk-inputs">
                  <label className="bk-field bk-field--full">
                    <span className="bk-field-label">Your name (required)</span>
                    <input
                      ref={nameRef}
                      name="name"
                      type="text"
                      className="bk-input"
                      autoComplete="name"
                      required
                      value={form.name}
                      aria-invalid={showError('name') ? 'true' : 'false'}
                      aria-describedby={
                        showError('name') ? 'bk-name-error' : undefined
                      }
                      onChange={(e) => updateField('name', e.target.value)}
                      onBlur={() => handleBlur('name')}
                    />
                    {showError('name') && (
                      <span id="bk-name-error" className="bk-field-error">
                        {errors.name}
                      </span>
                    )}
                  </label>

                  <label className="bk-field">
                    <span className="bk-field-label">Email (required)</span>
                    <input
                      ref={emailRef}
                      name="email"
                      type="email"
                      className="bk-input"
                      autoComplete="email"
                      autoCorrect="off"
                      autoCapitalize="none"
                      spellCheck={false}
                      required
                      value={form.email}
                      aria-invalid={showError('email') ? 'true' : 'false'}
                      aria-describedby={
                        showError('email') ? 'bk-email-error' : undefined
                      }
                      onChange={(e) => updateField('email', e.target.value)}
                      onBlur={() => handleBlur('email')}
                    />
                    {showError('email') && (
                      <span id="bk-email-error" className="bk-field-error">
                        {errors.email}
                      </span>
                    )}
                  </label>

                  <label className="bk-field">
                    <span className="bk-field-label">Phone / WhatsApp</span>
                    <input
                      name="phone"
                      type="tel"
                      className="bk-input"
                      autoComplete="tel"
                      value={form.phone}
                      onChange={(e) => updateField('phone', e.target.value)}
                    />
                  </label>

                  <label className="bk-field">
                    <span className="bk-field-label">Event date</span>
                    <input
                      name="eventDate"
                      type="date"
                      className="bk-input"
                      value={form.eventDate}
                      onChange={(e) => updateField('eventDate', e.target.value)}
                    />
                  </label>

                  <label className="bk-field">
                    <span className="bk-field-label">City / country</span>
                    <input
                      name="city"
                      type="text"
                      className="bk-input"
                      maxLength={80}
                      autoComplete="off"
                      value={form.city}
                      onChange={(e) => updateField('city', e.target.value)}
                    />
                  </label>

                  <label className="bk-field">
                    <span className="bk-field-label">Venue or festival</span>
                    <input
                      name="venue"
                      type="text"
                      className="bk-input"
                      maxLength={80}
                      autoComplete="off"
                      value={form.venue}
                      onChange={(e) => updateField('venue', e.target.value)}
                    />
                  </label>

                  <label className="bk-field">
                    <span className="bk-field-label">Budget and currency</span>
                    <input
                      name="budget"
                      type="text"
                      className="bk-input"
                      maxLength={80}
                      autoComplete="off"
                      value={form.budget}
                      onChange={(e) => updateField('budget', e.target.value)}
                    />
                  </label>

                  <label className="bk-field bk-field--full">
                    <span className="bk-field-label">
                      Message &amp; musical vibe (required)
                    </span>
                    <textarea
                      ref={messageRef}
                      name="message"
                      rows={2}
                      className="bk-input bk-textarea"
                      required
                      value={form.message}
                      aria-invalid={showError('message') ? 'true' : 'false'}
                      aria-describedby={
                        showError('message') ? 'bk-message-error' : undefined
                      }
                      onChange={(e) => updateField('message', e.target.value)}
                      onBlur={() => handleBlur('message')}
                    />
                    {showError('message') && (
                      <span id="bk-message-error" className="bk-field-error">
                        {errors.message}
                      </span>
                    )}
                  </label>
                  <label className="bk-hp-field" aria-hidden="true">
                    <span>Website</span>
                    <input
                      type="text"
                      name="website"
                      tabIndex={-1}
                      autoComplete="off"
                      value={form.website}
                      onChange={(e) => updateField('website', e.target.value)}
                    />
                  </label>
                </div>

                {submitError && (
                  <p className="bk-submit-error" role="alert">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  className="bk-btn bk-btn--primary bk-submit-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending inquiry...' : 'Send booking inquiry'}
                </button>

                <div className="bk-copy-row">
                  <button
                    className="bk-copy-control"
                    type="button"
                    onClick={() => copyText('inquiry', formattedDraft)}
                  >
                    <CopyIcon />
                    <span aria-live="polite">
                      {copiedKey === 'inquiry'
                        ? 'Copied inquiry'
                        : 'Copy inquiry'}
                    </span>
                  </button>
                  <a className="bk-under" href={mailtoHref}>
                    Open email app
                  </a>
                </div>
              </form>
            )}
          </div>

          <aside aria-label="Live performance preview and direct contact">
            <h2>Live video</h2>

            <div className="bk-performance">
              {isPlayingLive ? (
                <iframe
                  className="bk-performance-media"
                  src={liveVideoEmbed}
                  title="Hershe Choco Live DJ Set at Sonic Kitchen on YouTube"
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <img
                  className="bk-performance-media bk-performance-img"
                  src={liveVideoPoster}
                  alt="Hershe Choco live DJ set at Sonic Kitchen on YouTube"
                  width={640}
                  height={480}
                  loading="lazy"
                />
              )}

              <button
                type="button"
                className={`bk-watch-btn ${isPlayingLive ? 'is-playing' : ''}`}
                aria-pressed={isPlayingLive}
                onClick={toggleLiveVideo}
              >
                {!isPlayingLive && (
                  <span className="bk-play-icon" aria-hidden="true" />
                )}
                <span>{isPlayingLive ? 'Close video' : 'Watch live'}</span>
              </button>
            </div>

            <div className="bk-detail-tools">
              <a className="bk-under" href="/#sets">
                Watch live reels
              </a>
              <a
                className="bk-under"
                href="https://www.mixcloud.com/hershemusic/miami-bass-jersey-club-hiphop-hershe-edit/"
                target="_blank"
                rel="noreferrer"
              >
                Mixcloud · 1:01:18
              </a>
            </div>

            <div className="bk-detail-tools bk-mail-copy">
              <div className="bk-mail-stack">
                <a className="bk-mail-link" href="mailto:hershemixes@gmail.com">
                  hershemixes@gmail.com
                </a>
                <a className="bk-phone-sub" href="tel:+85297664217">
                  +852 9766 4217 · Hong Kong
                </a>
              </div>

              <button
                className="bk-copy-control"
                type="button"
                onClick={() => copyText('email', 'hershemixes@gmail.com')}
              >
                <CopyIcon />
                <span aria-live="polite">
                  {copiedKey === 'email' ? 'Copied email' : 'Copy email'}
                </span>
              </button>
            </div>

            <ul className="bk-socials" aria-label="Direct social channels">
              {contactSocials.map((item) => (
                <li key={item.id}>
                  <a
                    className="bk-social-link"
                    href={item.href}
                    target={item.external ? '_blank' : undefined}
                    rel={item.external ? 'noreferrer' : undefined}
                    aria-label={item.ariaLabel}
                    title={item.ariaLabel}
                  >
                    <SocialIcon id={item.id} className="bk-social-svg" />
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      <FooterSection />

      <nav className="bk-dock" aria-label="Mobile navigation">
        <a href="/">Home</a>
        <a href="/#tracks">Music</a>
        <a href="/#sets">Live</a>
        <a href="/booking" aria-current="page">
          Booking
        </a>
      </nav>
    </main>
  );
}
