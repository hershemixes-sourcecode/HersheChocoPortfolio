import './AboutSection.css';
import { useSiteMedia } from '../context/useSiteMedia';

interface AboutSectionProps {
  portraitSrc?: string;
  portraitAlt?: string;
  boothSrc?: string;
  boothAlt?: string;
  headingAs?: 'h1' | 'h2';
}

export function AboutSection({
  portraitSrc,
  portraitAlt,
  boothSrc,
  boothAlt,
  headingAs = 'h2',
}: AboutSectionProps) {
  const HeadingTag = headingAs;
  const { media } = useSiteMedia();
  const resolvedPortraitSrc = portraitSrc ?? media.about.portraitSrc;
  const resolvedPortraitAlt = portraitAlt ?? media.about.portraitAlt;
  const resolvedBoothSrc = boothSrc ?? media.about.boothSrc;
  const resolvedBoothAlt = boothAlt ?? media.about.boothAlt;
  return (
    <>
      {/* About Section 1 of 2 */}
      <section
        id="about"
        className="ab-section ab-section--main"
        aria-labelledby="about-heading"
      >
        <div className="ab-canvas">
          <span className="ab-crop ab-crop--tl" aria-hidden="true" />
          <span className="ab-crop ab-crop--tr" aria-hidden="true" />

          <HeadingTag id="about-heading" className="ab-heading">
            ABOUT ME
          </HeadingTag>

          <div className="ab-columns">
            <div className="ab-col ab-col--left">
              <div className="ab-block">
                <h3 className="ab-subhead">MEET HERSHE CHOCO</h3>
                <p className="ab-copy">
                  Hershe Choco is a Hong Kong based open format DJ and a singer
                  at heart, originally from Isabela in the Philippines. She
                  plays across the house spectrum from deep, tech, electro, and
                  Afro house to commercial, soulful, and jazz house and UK
                  garage, mixed with pop, K-pop, R&amp;B, and indie for their
                  romantic vibes and soulful vocals.
                </p>
                <p className="ab-copy">
                  In just a year behind the decks she became a standout on the
                  Hong Kong scene. Crowds come for her lively energy and the way
                  she reads a room, tuning into the mood of the floor and
                  moving between styles without losing momentum.
                </p>
              </div>

              <div className="ab-card">
                <div className="ab-card-meta">
                  <div className="ab-card-name">
                    <span>HERSHE</span>
                    <span>CHOCO</span>
                  </div>
                  <div className="ab-card-loc">
                    <span>OPEN FORMAT DJ</span>
                    <span>HONG KONG</span>
                  </div>
                </div>

                <div className="ab-card-photo-wrap">
                  <img
                    className="ab-card-photo ab-card-photo--vinyl"
                    src={resolvedPortraitSrc}
                    alt={resolvedPortraitAlt}
                    width={1152}
                    height={864}
                    loading="lazy"
                  />
                </div>
              </div>
            </div>

            <div className="ab-col ab-col--right">
              <div className="ab-block">
                <h3 className="ab-subhead">GENRES &amp; SOUND</h3>
                <ul className="ab-list">
                  <li>Deep House &amp; Tech House</li>
                  <li>Electro House &amp; Afro House</li>
                  <li>Soulful, Commercial &amp; Jazz House</li>
                  <li>UK Garage &amp; Chill House Dinners</li>
                  <li>Pop, K-pop, R&amp;B &amp; Indie Vocals</li>
                  <li>HipHop, Miami Bass &amp; Jersey Club</li>
                  <li>Reggae &amp; OPM</li>
                </ul>
              </div>

              <div className="ab-block">
                <h3 className="ab-subhead">VENUES PLAYED</h3>
                <ul className="ab-list">
                  <li>Hong Kong Disneyland Hotel (Corporate Ballroom Debut)</li>
                  <li>Zinger Hong Kong</li>
                  <li>Sonic Kitchen</li>
                  <li>Yume Bar Hong Kong</li>
                  <li>Crushed Wine &amp; Bar</li>
                  <li>Gweilo</li>
                </ul>
              </div>

              <div className="ab-block">
                <h3 className="ab-subhead">EVENT FORMATS</h3>
                <ul className="ab-list">
                  <li>Corporate Galas &amp; Brand Launches</li>
                  <li>Hotel Residencies &amp; Ballroom Nights</li>
                  <li>Weddings &amp; Private Celebrations</li>
                  <li>Bars, Wine Lounges &amp; Club Nights</li>
                  <li>Live Crowd Reading &amp; Song Requests</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section 2 of 2 */}
      <section
        id="about-story"
        className="ab-section ab-section--story"
        aria-labelledby="about-story-heading"
      >
        <div className="ab-canvas">
          <span className="ab-crop ab-crop--bl" aria-hidden="true" />
          <span className="ab-crop ab-crop--br" aria-hidden="true" />

          <h2 id="about-story-heading" className="ab-heading ab-heading--story">
            HERSHE MUSIC
          </h2>

          <div className="ab-columns">
            <div className="ab-col ab-col--left">
              <div className="ab-block">
                <h3 className="ab-subhead">WHERE IT ALL STARTED</h3>
                <p className="ab-copy">
                  Hershe grew up in Isabela in a friendly, respectful community
                  that shaped how she takes care of a crowd today. She started
                  singing at age four, competing across school and local
                  stages, represented McDonald&apos;s Isabela on Pinoy Big
                  Brother at ten singing &ldquo;Love Ko &apos;To&rdquo;, and
                  later led her high school Battle of the Bands.
                </p>
                <p className="ab-copy">
                  That singer&apos;s ear guides her behind the booth: an
                  instinct for melody, for vocals, and for the exact moment a
                  track needs to land.
                </p>
              </div>

              <div className="ab-block">
                <h3 className="ab-subhead">WHAT IS HERSHE MUSIC</h3>
                <p className="ab-copy">
                  Hershe Music is built on one idea: where emotions turn into
                  sound. Every booking opens with a conversation about your
                  music, timeline, and atmosphere, then becomes a personalised
                  playlist played live with real time adjustments, clean
                  transitions, and crowd connection.
                </p>
              </div>

              <div className="ab-block">
                <h3 className="ab-subhead">MILESTONES &amp; CRAFT</h3>
                <ul className="ab-list">
                  <li>Started singing and competing at age four</li>
                  <li>Featured solo on Pinoy Big Brother at age ten</li>
                  <li>Lead vocalist, high school Battle of the Bands</li>
                  <li>Records and edits original live mixes on Mixcloud</li>
                  <li>Open to collaborating with artists and musicians</li>
                </ul>
              </div>
            </div>

            <div className="ab-col ab-col--right">
              <div className="ab-card ab-card--right">
                <div className="ab-card-meta">
                  <div className="ab-card-name">
                    <span>WHERE EMOTIONS</span>
                    <span>TURN INTO SOUND</span>
                  </div>
                  <div className="ab-card-loc">
                    <span>SONIC KITCHEN</span>
                    <span>HONG KONG</span>
                  </div>
                </div>

                <div className="ab-card-photo-wrap">
                  <img
                    className="ab-card-photo ab-card-photo--booth"
                    src={resolvedBoothSrc}
                    alt={resolvedBoothAlt}
                    width={1152}
                    height={864}
                    loading="lazy"
                  />
                </div>
              </div>

              <div className="ab-block">
                <h3 className="ab-subhead">ARTISTRY &amp; PERFORMANCE</h3>
                <p className="ab-copy">
                  As a DJ, Hershe goes beyond merely remixing and beatmatching;
                  she approaches her craft with a strong sense of structure,
                  integrating a deep understanding of musical composition and
                  rhythm into her sets. Her performances are not just a
                  collection of tracks but a carefully curated journey that she
                  meticulously plans and executes, ensuring every transition is
                  seamless and every beat is purposeful. Hershe’s dedication to
                  her craft is evident in the way she blends different genres,
                  creating a unique soundscape that captivates her audience.
                </p>
                <p className="ab-copy">
                  She consistently strives to push the boundaries of traditional
                  DJing, experimenting with new techniques and technologies to
                  enhance the listening experience. Her passion for music is
                  palpable as she crafts each set with precision, ensuring that
                  every moment resonates with energy and emotion, leaving a
                  lasting impression on her listeners.
                </p>
              </div>
            </div>
          </div>

          <div className="ab-footer-meta">
            <span>EN / FIL · HONG KONG</span>
            <span>/2026</span>
          </div>
        </div>
      </section>
    </>
  );
}
