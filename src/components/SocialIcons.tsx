import type { SocialId } from '../data/socials';

export function SocialIcon({
  id,
  className,
}: {
  id: SocialId;
  className?: string;
}) {
  switch (id) {
    case 'mixcloud':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M17.6 8.3c-.6 0-1.2.1-1.7.3C15 6.2 12.7 4.6 10.1 4.6 6.7 4.6 3.9 7.3 3.8 10.7 2.1 11.2.9 12.8.9 14.6c0 2.3 1.9 4.1 4.2 4.1h12.5c2.9 0 5.2-2.3 5.2-5.2s-2.3-5.2-5.2-5.2zm0 8.6H5.1c-1.3 0-2.4-1.1-2.4-2.4s1.1-2.4 2.4-2.4c.3 0 .5 0 .8.1-.1-.3-.1-.6-.1-.9 0-2.4 1.9-4.3 4.3-4.3 2.2 0 4 1.6 4.3 3.7.9-.9 2-1.4 3.3-1.4 1.9 0 3.4 1.5 3.4 3.4s-1.6 3.4-3.5 3.4z"
          />
        </svg>
      );
    case 'instagram':
      return (
        <svg
          className={className}
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3.2"
            y="3.2"
            width="17.6"
            height="17.6"
            rx="4.8"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <circle
            cx="12"
            cy="12"
            r="4"
            stroke="currentColor"
            strokeWidth="1.9"
          />
          <circle cx="17" cy="7" r="1.2" fill="currentColor" />
        </svg>
      );
    case 'telegram':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M21.9 4.3l-3.2 15c-.2 1-.9 1.3-1.7.8l-4.8-3.5-2.3 2.2c-.3.3-.5.5-1 .5l.3-4.9 8.9-8c.4-.3-.1-.5-.6-.2L6.5 13.1 1.8 11.6c-1-.3-1-1 .2-1.5L20.6 3c.9-.3 1.6.2 1.3 1.3z"
          />
        </svg>
      );
    case 'whatsapp':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 2.2A9.8 9.8 0 0 0 3.5 17l-1.2 4.5 4.6-1.2A9.8 9.8 0 1 0 12 2.2Zm0 17.8a8 8 0 0 1-4.1-1.1l-.3-.2-2.7.7.7-2.6-.2-.3A8 8 0 1 1 12 20Zm4.4-6c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.6.1-.6.8-.8 1-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.3 0-.4.1-.6l.4-.5.2-.4c.1-.2 0-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3a2.9 2.9 0 0 0-.9 2.2c0 1.3.9 2.5 1.1 2.7.1.2 1.8 2.9 4.5 4 .6.3 1.1.4 1.5.5.6.2 1.2.2 1.7.1.5-.1 1.4-.6 1.6-1.1.2-.5.2-1 .1-1.1-.1-.1-.2-.2-.4-.3Z"
          />
        </svg>
      );
    case 'email':
      return (
        <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M20 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2Zm0 4.2-8 5-8-5V6l8 5 8-5v2.2Z"
          />
        </svg>
      );
  }
}
