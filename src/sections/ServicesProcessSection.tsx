import './ServicesProcessSection.css';

interface DjServiceItem {
  id: string;
  title: string;
  subtitle: string;
  detail: string;
}

const DJ_SERVICES: DjServiceItem[] = [
  {
    id: 'open-format',
    title: 'Open Format DJ Sets',
    subtitle: 'Corporate, hotels, bars and clubs',
    detail:
      'Deep, tech, electro and jazz house, UK garage, chill house for dinners, plus R&B and indie, mixed for your crowd and timeline.',
  },
  {
    id: 'consultation',
    title: 'Consultation',
    subtitle: 'Music taste and event planning',
    detail:
      'Before your event we talk through your music taste, your timeline and the atmosphere you want, so nothing is left to chance.',
  },
  {
    id: 'personalised-playlist',
    title: 'Personalised Playlist',
    subtitle: 'Custom favourites and requests',
    detail:
      'Your feedback becomes a curated playlist built around your favourite songs and any special guest requests.',
  },
  {
    id: 'reading-the-room',
    title: 'Reading the Room',
    subtitle: 'Dinner through the final track',
    detail:
      'All night I adjust the music to how your guests react, keeping the energy where it should be, from dinner to the last song.',
  },
  {
    id: 'transitions-crowd',
    title: 'Transitions & Crowd Energy',
    subtitle: 'Live mixing and room connection',
    detail:
      'Genres and tempos blend smoothly while live mixing, crowd interaction and requests keep the night memorable.',
  },
];

interface ServicesProcessSectionProps {
  headingAs?: 'h1' | 'h2';
}

export function ServicesProcessSection({
  headingAs = 'h2',
}: ServicesProcessSectionProps) {
  const HeadingTag = headingAs;
  return (
    <section
      id="services"
      className="sv-section"
      aria-labelledby="sv-heading"
    >
      <div className="sv-inner">
        <div className="sv-title-col">
          <HeadingTag id="sv-heading" className="sv-heading">
            SERVICES
          </HeadingTag>
        </div>

        <div className="sv-content-col">
          <blockquote className="sv-quote">
            <span>Where emotions turn into sound.</span>
            <span>Every beat holds the room.</span>
          </blockquote>

          <ul
            className="sv-list"
            aria-label="DJ Services offered by Hershe Choco"
          >
            {DJ_SERVICES.map((service) => (
              <li key={service.id} className="sv-item">
                <div className="sv-item-left">
                  <h3 className="sv-item-title">{service.title}</h3>
                  <p className="sv-item-sub">{service.subtitle}</p>
                </div>

                <div className="sv-item-right">
                  <p className="sv-item-desc">{service.detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
