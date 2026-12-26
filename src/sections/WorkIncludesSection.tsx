import { useSiteMedia } from '../context/useSiteMedia';
import type { WorkItem } from '../data/siteMedia';
import './WorkIncludesSection.css';

export type { WorkItem };

interface WorkIncludesSectionProps {
  items?: WorkItem[];
  headingAs?: 'h1' | 'h2';
}

export function WorkIncludesSection({
  items,
  headingAs = 'h2',
}: WorkIncludesSectionProps) {
  const HeadingTag = headingAs;
  const { media } = useSiteMedia();
  const resolvedItems = items ?? media.workItems;

  return (
    <section
      id="work"
      className="work-section"
      aria-labelledby="work-includes-heading"
    >
      <div className="work-inner">
        <header className="work-header">
          <HeadingTag id="work-includes-heading" className="work-heading">
            MY WORK INCLUDES
          </HeadingTag>

          <div className="work-divider-row">
            <span className="work-divider-line" aria-hidden="true" />
            <p className="work-group-label">
              OPEN FORMAT · EVENTS · LIVE SETS · HONG KONG
            </p>
            <span className="work-divider-line" aria-hidden="true" />
          </div>
        </header>

        <div className="work-grid">
          {resolvedItems.map((item) => (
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
