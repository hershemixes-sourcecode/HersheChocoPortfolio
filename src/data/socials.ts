export type SocialId =
  | 'instagram'
  | 'mixcloud'
  | 'telegram'
  | 'whatsapp'
  | 'email';

export interface SocialProfile {
  id: SocialId;
  label: string;
  ariaLabel: string;
  href: string;
  external: boolean;
}

export const SOCIAL_PROFILES: SocialProfile[] = [
  {
    id: 'instagram',
    label: 'Instagram',
    ariaLabel: 'Instagram @hershe.music',
    href: 'https://instagram.com/hershe.music',
    external: true,
  },
  {
    id: 'mixcloud',
    label: 'Mixcloud',
    ariaLabel: 'Mixcloud @hershemusic',
    href: 'https://www.mixcloud.com/hershemusic/',
    external: true,
  },
  {
    id: 'telegram',
    label: 'Telegram',
    ariaLabel: 'Telegram @hershe_choco',
    href: 'https://t.me/hershe_choco',
    external: true,
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    ariaLabel: 'WhatsApp +852 9766 4217',
    href: 'https://wa.me/85297664217',
    external: true,
  },
  {
    id: 'email',
    label: 'Email',
    ariaLabel: 'Email hershemixes@gmail.com',
    href: 'mailto:hershemixes@gmail.com',
    external: false,
  },
];
