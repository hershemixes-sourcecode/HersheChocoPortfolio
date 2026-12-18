import { useRef, useState } from 'react';
import { SOCIAL_PROFILES } from '../data/socials';
import { SocialIcon } from '../components/SocialIcons';
import './ContactMeSection.css';

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  message?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactMeSection() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState<Record<keyof FieldErrors, boolean>>({
    firstName: false,
    lastName: false,
    email: false,
    message: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const firstNameRef = useRef<HTMLInputElement | null>(null);
  const lastNameRef = useRef<HTMLInputElement | null>(null);
  const emailRef = useRef<HTMLInputElement | null>(null);
  const messageRef = useRef<HTMLTextAreaElement | null>(null);

  const getErrors = (): FieldErrors => {
    const errs: FieldErrors = {};
    if (!firstName.trim()) errs.firstName = 'Please enter your first name.';
    if (!lastName.trim()) errs.lastName = 'Please enter your last name.';
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      errs.email = 'Enter an email address in the format you@example.com.';
    }
    if (!message.trim()) {
      errs.message = 'Please share your event date, venue, or message.';
    }
    return errs;
  };

  const errors = getErrors();
  const showError = (field: keyof FieldErrors) =>
    Boolean(touched[field] && errors[field]);

  const mailtoHref = (() => {
    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const subject = encodeURIComponent(
      `DJ Booking Inquiry from ${fullName || 'Portfolio Visitor'}`,
    );
    const body = encodeURIComponent(
      `Name: ${fullName}\nEmail: ${email.trim()}\n\n${message.trim()}`,
    );
    return `mailto:hershemixes@gmail.com?subject=${subject}&body=${body}`;
  })();

  const formattedDraft = `Name: ${firstName.trim()} ${lastName.trim()}\nEmail: ${email.trim()}\n\n${message.trim()}`;

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      message: true,
    });

    const currentErrors = getErrors();
    if (currentErrors.firstName) {
      firstNameRef.current?.focus();
      return;
    }
    if (currentErrors.lastName) {
      lastNameRef.current?.focus();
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

    setSubmitted(true);
    setCopied(false);

    const draftAnchor = document.createElement('a');
    draftAnchor.href = mailtoHref;
    draftAnchor.click();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedDraft);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setFirstName('');
    setLastName('');
    setEmail('');
    setMessage('');
    setTouched({
      firstName: false,
      lastName: false,
      email: false,
      message: false,
    });
    setSubmitted(false);
    setCopied(false);
    window.setTimeout(() => {
      firstNameRef.current?.focus();
    }, 0);
  };

  return (
    <section
      id="contact"
      className="cm-section"
      aria-labelledby="cm-heading"
    >
      <div className="cm-inner">
        <h2 id="cm-heading" className="cm-heading">
          Contact me
        </h2>

        <div className="cm-grid">
          <div className="cm-info">
            <a className="cm-info-link" href="mailto:hershemixes@gmail.com">
              hershemixes@gmail.com
            </a>
            <a className="cm-info-link" href="tel:+85297664217">
              +852 9766 4217
            </a>

            <p className="cm-location">Hong Kong</p>

            <ul className="cm-socials" aria-label="Social media">
              {SOCIAL_PROFILES.filter((item) => item.id !== 'email').map(
                (item) => (
                  <li key={item.id}>
                    <a
                      className="cm-social-link"
                      href={item.href}
                      target={item.external ? '_blank' : undefined}
                      rel={item.external ? 'noreferrer' : undefined}
                      aria-label={item.ariaLabel}
                      title={item.ariaLabel}
                    >
                      <SocialIcon id={item.id} className="cm-social-svg" />
                    </a>
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="cm-form-wrap">
            {submitted ? (
              <div className="cm-success" role="status" aria-live="polite">
                <p className="cm-success-title">
                  Thank you, {firstName.trim()}. Your message is ready.
                </p>
                <p className="cm-success-copy">
                  Your inquiry has been prepared for{' '}
                  <strong>hershemixes@gmail.com</strong>. If your mail app did
                  not open, copy your note or send it directly below.
                </p>

                <div className="cm-success-actions">
                  <a className="cm-submit-btn" href={mailtoHref}>
                    OPEN EMAIL APP
                  </a>
                  <button
                    type="button"
                    className="cm-secondary-btn"
                    onClick={handleCopy}
                  >
                    {copied ? 'COPIED' : 'COPY MESSAGE'}
                  </button>
                  <button
                    type="button"
                    className="cm-secondary-btn"
                    onClick={handleReset}
                  >
                    NEW MESSAGE
                  </button>
                </div>
              </div>
            ) : (
              <form
                className="cm-form"
                onSubmit={handleSubmit}
                noValidate
                aria-labelledby="cm-heading"
              >
                <fieldset className="cm-name-fieldset">
                  <legend className="cm-group-label">Name (required)</legend>

                  <div className="cm-name-row">
                    <div className="cm-field">
                      <label className="cm-sub-label" htmlFor="cm-first-name">
                        First Name
                      </label>
                      <input
                        ref={firstNameRef}
                        id="cm-first-name"
                        name="firstName"
                        type="text"
                        className="cm-input"
                        autoComplete="given-name"
                        enterKeyHint="next"
                        required
                        value={firstName}
                        aria-invalid={showError('firstName') ? 'true' : 'false'}
                        aria-describedby={
                          showError('firstName')
                            ? 'cm-first-name-error'
                            : undefined
                        }
                        onChange={(e) => setFirstName(e.target.value)}
                        onBlur={() => handleBlur('firstName')}
                      />
                      {showError('firstName') && (
                        <span id="cm-first-name-error" className="cm-error">
                          {errors.firstName}
                        </span>
                      )}
                    </div>

                    <div className="cm-field">
                      <label className="cm-sub-label" htmlFor="cm-last-name">
                        Last Name
                      </label>
                      <input
                        ref={lastNameRef}
                        id="cm-last-name"
                        name="lastName"
                        type="text"
                        className="cm-input"
                        autoComplete="family-name"
                        enterKeyHint="next"
                        required
                        value={lastName}
                        aria-invalid={showError('lastName') ? 'true' : 'false'}
                        aria-describedby={
                          showError('lastName')
                            ? 'cm-last-name-error'
                            : undefined
                        }
                        onChange={(e) => setLastName(e.target.value)}
                        onBlur={() => handleBlur('lastName')}
                      />
                      {showError('lastName') && (
                        <span id="cm-last-name-error" className="cm-error">
                          {errors.lastName}
                        </span>
                      )}
                    </div>
                  </div>
                </fieldset>

                <div className="cm-field">
                  <label className="cm-group-label" htmlFor="cm-email">
                    Email (required)
                  </label>
                  <input
                    ref={emailRef}
                    id="cm-email"
                    name="email"
                    type="email"
                    className="cm-input"
                    autoComplete="email"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={email}
                    aria-invalid={showError('email') ? 'true' : 'false'}
                    aria-describedby={
                      showError('email') ? 'cm-email-error' : undefined
                    }
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => handleBlur('email')}
                  />
                  {showError('email') && (
                    <span id="cm-email-error" className="cm-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="cm-field">
                  <label className="cm-group-label" htmlFor="cm-message">
                    Message (required)
                  </label>
                  <textarea
                    ref={messageRef}
                    id="cm-message"
                    name="message"
                    rows={3}
                    className="cm-input cm-textarea"
                    enterKeyHint="send"
                    required
                    value={message}
                    aria-invalid={showError('message') ? 'true' : 'false'}
                    aria-describedby={
                      showError('message') ? 'cm-message-error' : undefined
                    }
                    onChange={(e) => setMessage(e.target.value)}
                    onBlur={() => handleBlur('message')}
                  />
                  {showError('message') && (
                    <span id="cm-message-error" className="cm-error">
                      {errors.message}
                    </span>
                  )}
                </div>

                <div className="cm-actions">
                  <button type="submit" className="cm-submit-btn">
                    SUBMIT
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
