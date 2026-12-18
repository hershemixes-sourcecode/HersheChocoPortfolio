import './WorkIncludesSection.css';

export interface WorkItem {
  id: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

const DEFAULT_WORK_ITEMS: WorkItem[] = [
  {
    id: 'open-format-club-sets',
    title: 'OPEN FORMAT DJ SETS',
    description:
      'Deep, tech, electro, Afro and jazz house, UK garage, chill house, pop, K-pop, R&B, and indie mixed to suit your crowd and timeline.',
    imageSrc: '/images/work-open-format.jpg',
    imageAlt: 'Pioneer DJ controller and illuminated deck screen for Open Format DJ sets',
  },
  {
    id: 'corporate-hotel-events',
    title: 'CORPORATE & HOTEL EVENTS',
    description:
      'Tailored soundtracks for ballroom galas, brand launches, and luxury hotel dinners, from the Hong Kong Disneyland Hotel to corporate stages.',
    imageSrc:
      'https://framerusercontent.com/images/WKIqiYH3RbqeKdcHqWMJFu1xPA.jpg?scale-down-to=1024',
    imageAlt: 'Hershe performing at a Hong Kong corporate ballroom gala',
  },
  {
    id: 'bars-club-nights',
    title: 'BARS & CLUB NIGHTS',
    description:
      'Reading the room in real time across Zinger, Yume Bar, Sonic Kitchen, Crushed Wine & Bar, and Gweilo to keep the dancefloor buzzing.',
    imageSrc: '/images/work-bars-clubs.jpg',
    imageAlt: 'Hershe DJing beneath neon booth signage during a blue-lit bar night',
  },
  {
    id: 'weddings-private-parties',
    title: 'WEDDINGS & PRIVATE PARTIES',
    description:
      'Personalised playlists built around your favourite songs and special guest requests, shifting seamlessly from dinner to the last track.',
    imageSrc: '/images/work-weddings-parties.jpg',
    imageAlt: 'Hershe DJing an intimate indoor set beneath neon signage for private parties',
  },
  {
    id: 'recorded-mixes-edits',
    title: 'RECORDED MIXES & HERSHE EDITS',
    description:
      'Every live set is recorded and edited by Hershe, spanning chill house dinners, jazz deep house, tech house, UKG, and Miami bass.',
    imageSrc:
      'https://framerusercontent.com/images/SQQpahMCA77Wna0tdFe6c28GTo.jpg?scale-down-to=1024',
    imageAlt: 'Studio vocal microphone and recorded DJ mix setup',
  },
  {
    id: 'consultation-crowd-engagement',
    title: 'CONSULTATION & CROWD ENGAGEMENT',
    description:
      'Every booking begins with a timeline & vibe consultation, delivered live with smooth genre transitions and interactive crowd energy.',
    imageSrc:
      'https://framerusercontent.com/images/vQvbTeFQC3WRYCRwh6dYSQ5qFIA.jpg?scale-down-to=1024',
    imageAlt: 'Hershe connecting with an energetic dancefloor crowd during a live set',
  },
];

interface WorkIncludesSectionProps {
  items?: WorkItem[];
}

export function WorkIncludesSection({
  items = DEFAULT_WORK_ITEMS,
}: WorkIncludesSectionProps) {
  return (
    <section
      id="work"
      className="work-section"
      aria-labelledby="work-includes-heading"
    >
      <div className="work-inner">
        <header className="work-header">
          <h2 id="work-includes-heading" className="work-heading">
            MY WORK INCLUDES
          </h2>

          <div className="work-divider-row">
            <span className="work-divider-line" aria-hidden="true" />
            <p className="work-group-label">
              OPEN FORMAT · EVENTS · LIVE SETS · HONG KONG
            </p>
            <span className="work-divider-line" aria-hidden="true" />
          </div>
        </header>

        <div className="work-grid">
          {items.map((item) => (
            <article key={item.id} className="work-card" data-work-id={item.id}>
              <div className="work-thumb-frame">
                <div className="work-thumb-clip">
                  <img
                    className="work-thumb-img"
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    width={1024}
                    height={640}
                    loading="lazy"
                  />
                </div>
              </div>

              <h3 className="work-card-title">{item.title}</h3>
              <p className="work-card-desc">{item.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
