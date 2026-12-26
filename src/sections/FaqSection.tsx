import './FaqSection.css';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const LEFT_COL_FAQS: FaqItem[] = [
  {
    id: 'events',
    question: 'WHAT KIND OF EVENTS DO YOU PLAY?',
    answer:
      'Corporate events, hotels, weddings, private parties, bars and restaurants, and club nights. My debut was a corporate event in the ballroom of the Hong Kong Disneyland Hotel.',
  },
  {
    id: 'based',
    question: 'WHERE ARE YOU BASED?',
    answer:
      'Hong Kong. You can also reach me on WhatsApp, on Telegram, or at hershemixes@gmail.com.',
  },
];

const MIDDLE_COL_FAQS: FaqItem[] = [
  {
    id: 'music',
    question: 'WHAT MUSIC DO YOU PLAY?',
    answer:
      'Open format, built around the house spectrum: deep, tech, electro and jazz house, UK garage and chill house, with R&B and indie for the soulful moments. The mix always follows your crowd.',
  },
  {
    id: 'requests',
    question: 'CAN WE REQUEST SONGS?',
    answer:
      'Yes. Your favourite songs and special requests go into your personalised playlist before the event, and I take requests on the night whenever they fit the vibe.',
  },
  {
    id: 'hear-before',
    question: 'CAN I HEAR YOU BEFORE I BOOK?',
    answer:
      'Of course. Head to Music & Mixes to watch recent sets and play my recorded mixes from Sonic Kitchen, Yume Bar, Crushed Wine Bar, Gweilo and the Disneyland Hotel.',
  },
];

const RIGHT_COL_FAQS: FaqItem[] = [
  {
    id: 'how-to-book',
    question: 'HOW DO I BOOK?',
    answer:
      "Fill in the Bookings & Inquiries form with your date, venue and the vibe you want. Once it's in, I'll reach out to set up a quick consultation, where we go through your event details and music preferences, and I'll put together a quote tailored to your event.",
  },
  {
    id: 'deposit',
    question: 'IS A DEPOSIT REQUIRED TO BOOK?',
    answer:
      'Yes. A deposit is required to secure your date and officially confirm your event. Once the deposit is received, your booking is locked in and the date is reserved just for you.',
  },
  {
    id: 'cost',
    question: 'HOW MUCH DOES A BOOKING COST?',
    answer:
      'Every event is different, so I quote each booking based on the date, the length of the set and the venue. You can type your budget in the booking form.',
  },
];

function FaqCard({ item }: { item: FaqItem }) {
  return (
    <article className="faq-item">
      <h3 className="faq-question">{item.question}</h3>
      <p className="faq-answer">{item.answer}</p>
    </article>
  );
}

interface FaqSectionProps {
  headingAs?: 'h1' | 'h2';
}

export function FaqSection({ headingAs = 'h2' }: FaqSectionProps) {
  const HeadingTag = headingAs;
  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="faq-inner">
        <div className="faq-col faq-col--left">
          <div className="faq-hero-lockup">
            <div className="faq-monogram" aria-hidden="true">
              <span className="faq-letter faq-letter--f">f</span>
              <span className="faq-letter faq-letter--a">A</span>
              <span className="faq-letter faq-letter--q">Q</span>
            </div>

            <div className="faq-heading-block">
              <span className="faq-script">Question</span>
              <HeadingTag id="faq-heading" className="faq-subtitle">
                Frequently Asked...
              </HeadingTag>
            </div>
          </div>

          <div className="faq-stack">
            {LEFT_COL_FAQS.map((item) => (
              <FaqCard key={item.id} item={item} />
            ))}
          </div>
        </div>

        <div className="faq-col faq-col--mid">
          <div className="faq-stack">
            {MIDDLE_COL_FAQS.map((item) => (
              <FaqCard key={item.id} item={item} />
            ))}
          </div>
        </div>

        <div className="faq-col faq-col--right">
          <div className="faq-stack">
            {RIGHT_COL_FAQS.map((item) => (
              <FaqCard key={item.id} item={item} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
