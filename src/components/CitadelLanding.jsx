
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import './CitadelLanding.css';

const featuredWorks = [
  {
    title: 'The Kid',
    subtitle: 'A poster Design for Charlie Chaplin\'s "The Kid"',
    description:
      'Pen stekch on A3 size paper, created as a part of a poster design project for the movie "The Kid" by Charlie Chaplin. The artwork captures the essence of the film\'s themes of innocence, resilience, and the bond between a child and a tramp. The intricate details and expressive lines bring the characters to life, evoking a sense of nostalgia and emotion that resonates with viewers familiar with this classic cinematic masterpiece.',
    image: '/creators crest/paintings/1.jpg',
    href: '/gallery-paintings',
    reverse: false,
  },
  {
    title: 'Amaze',
    subtitle: 'Photography from series RAIN',
    description:
      'photography from the series "RAIN" — a collection of evocative images that explore the beauty and emotion of rain through a creative lens. Each photograph captures the interplay of light, water, and atmosphere, transforming ordinary rainy scenes into extraordinary visual narratives. The series invites viewers to find wonder in the mundane, showcasing how rain can evoke feelings of nostalgia, serenity, and introspection while highlighting the artistic potential of everyday moments.',
    image: '/creators crest/RAIN/4.png',
    href: '/gallery-rain',
    reverse: true,
  },
  {
    title: 'Haze',
    subtitle: 'A Photography from series SKY',
    description:
      'Clicked near princep ghat, Kolkata, this photograph from the series "SKY" captures the ethereal beauty of a hazy sky at dusk. The image portrays a serene and dreamlike atmosphere, where the soft hues of the setting sun blend with the misty air, creating a captivating visual experience. The interplay of light and shadow in this photograph evokes a sense of tranquility and introspection, inviting viewers to find beauty in the fleeting moments of nature\'s canvas.',
    image: '/creators crest/SKY/17.png',
    href: '/gallery-sky',
    reverse: true,
  },
  {
    title: 'Interpretation of Dreams',
    subtitle: 'Thumbnail of a power point presentation',
    description:
      'Edited a scene from INTERSTELLER for school english project on Interpretation of Dreams and fantasies. A sence of the movie where the main character is in a dream world and is trying to find his way back to reality. The artwork captures the surreal and otherworldly atmosphere of the scene, with a blend of vibrant colors and abstract elements that evoke a sense of wonder and mystery. This piece serves as a visual representation of the complex themes explored in the project, inviting viewers to delve into the depths of the subconscious mind and explore the boundaries between dreams and reality.',
    image: '/creators crest/PPT1.png',
    href: '/gallery-maa',
    reverse: true,
  },
  {
    title: 'Pone',
    subtitle: 'A photography from series TIME',
    description:
      'Depiction the power of insignificance over prosperous power and wealth. The photograph captures a lone figure standing amidst a vast, desolate landscape(the chessboard), symbolizing the resilience and strength of the individual in the face of overwhelming odds. The stark contrast between the Pone and the expansive surroundings evokes a sense of vulnerability and determination, Sugesting the life like a chessboard.',
    image: '/creators crest/TIME/8.png',
    href: '/gallery-paintings',
    reverse: false,
  },
  {
    title: 'Rasta',
    subtitle: 'A Photography from series RAIN',
    description:
      'The imafge shows deep emotions of the two boys on the bicycle returning home, their faces show deep emotions of saticfaction, even in the pouring rain, they are happy and content, the image captures the essence of childhood joy and the simple pleasures of life, even in the midst of a storm. The vibrant colors and dynamic composition evoke a sense of movement and energy, inviting viewers to relive their own memories of carefree moments and the beauty of finding happiness in unexpected places.',
    image: '/creators crest/RAIN/6.png',
    href: '/gallery-rain',
    reverse: true,
  },
  {
    title: 'AVIDA',
    subtitle: 'A Photography from series LILA',
    description:
      'LIFE AND MEMORIES the transience of life and the permanence of memories. The playfulness in the childs eys shows the innocence and joy of childhood,making the viewer reminisce about their own childhood memories. The photograph captures a moment of pure happiness and carefree spirit,reminding the viewers of their loss, the loss of childhodd, the loss of innocence, the loss of joy, the loss of memories, the loss of life. The vibrant colors and dynamic composition evoke a sense of movement and energy, inviting viewers to relive their own memories of carefree moments and the beauty of finding happiness in unexpected places.',
    image: '/creators crest/LILA/1.png',
    href: '/gallery-sky',
    reverse: true,
  },
  {
    title: 'Akla',
    subtitle: 'A Photography from series RAIN',
    description:
      'depicts deep emotions of loneliness and the theme "akla cholo re", the image captures a solitary figure walking alone in that pouring rain. The composition evokes a sense of melancholy and introspection, inviting viewers to contemplate the themes of solitude and the human experience of being alone in a vast world. The interplay of light and shadow, along with the muted color palette, enhances the emotional impact of the photograph, making it a poignant representation of loneliness in the midst of nature\'s elements.',
    image: '/creators crest/RAIN/5.png',
    href: '/gallery-maa',
    reverse: true,
  },
  {
    title: 'SPEED',
    subtitle: 'A Photography for speed',
    description:
      'Speed is a photograph that captures the essence of motion and velocity, showcasing a dynamic scene where the subject is in rapid movement. The image evokes a sense of adrenaline and excitement, with blurred backgrounds and sharp focus on the subject to emphasize the sensation of speed. The composition and use of light further enhance the feeling of momentum, making it a visually striking representation of the thrill and energy associated with high-speed action.',
    image: '/creators crest/CITADEL (1).png',
    href: '/gallery-maa',
    reverse: true,
  },
];

const sliderItems = [
  {
    image: '/creators crest/paintings/11.jpg',
    title: 'Paintings',
    subtitle: 'Explore Collection',
    href: '/gallery-paintings',
  },
  {
    image: '/creators crest/TIME/5.png',
    title: 'Photography',
    subtitle: 'View Gallery',
    href: '/gallery-time',
  },
  {
    image: '/creators crest/TIME/18.png',
    title: 'Digital Art',
    subtitle: 'Enter Showcase',
    href: '/gallery-time',
  },
  {
    image: '/creators crest/model.jpeg',
    title: 'Custom Works',
    subtitle: 'Discover More',
    href: '/gallery',
  },
  {
    image: '/creators crest/paintings/5.jpg',
    title: 'Paintings',
    subtitle: 'Explore Collection',
    href: '/gallery-paintings',
  },
  {
    image: '/creators crest/SKY/16.png',
    title: 'Photography',
    subtitle: 'View Gallery',
    href: '/gallery-sky',
  },
];

function SocialIcon({ type }) {
  if (type === 'whatsapp') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.198.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z" />
        <path d="M12.004 2.003C6.477 2.003 2 6.479 2 12.006c0 1.77.463 3.432 1.27 4.87L2.003 22l5.273-1.384A9.956 9.956 0 0012.004 22C17.53 22 22 17.522 22 12.006c0-5.524-4.47-10.003-9.996-10.003zm0 18.191a8.178 8.178 0 01-4.163-1.136l-.298-.178-3.09.81.824-3.01-.194-.308a8.14 8.14 0 01-1.25-4.369c0-4.512 3.671-8.183 8.172-8.183 4.5 0 8.168 3.671 8.168 8.183 0 4.511-3.669 8.191-8.169 8.191z" />
      </svg>
    );
  }

  if (type === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 4.948 4.948 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
      </svg>
    );
  }

  if (type === 'facebook') {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function SocialBubble({ type, href, label }) {
  return (
    <a
      className={`soc-bubble soc-${type}`}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
    >
      <SocialIcon type={type} />
    </a>
  );
}

export default function CitadelLanding() {
  const [lightbox, setLightbox] = useState({
    open: false,
    src: '',
    alt: '',
  });

  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setLightbox({
          open: false,
          src: '',
          alt: '',
        });
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = lightbox.open ? 'hidden' : '';

    return () => {
      document.body.style.overflow = '';
    };
  }, [lightbox.open]);

  const openLightbox = (src, alt = '') => {
    setLightbox({
      open: true,
      src,
      alt,
    });
  };

  const closeLightbox = () => {
    setLightbox({
      open: false,
      src: '',
      alt: '',
    });
  };

  return (
    <div className="citadel-landing">
      {/* =========================
          ABOUT CITADEL
      ========================= */}

      <section className="about-citadel">
        <div className="about-container">
          <div className="about-left">
            <img
              src="/creators crest/Untitled design.png"
              alt="Citadel Chronicles Logo"
              className="about-logo"
            />

            <h3>Art • Innovation • Expression</h3>
          </div>

          <div className="about-right">
            <p>
              CITADEL CHRONICLES ART STUDIO is a creative space where
              imagination, storytelling, and artistic craftsmanship come
              together to create visually captivating experiences. Our studio
              specializes in paintings, digital art, photography, handcrafted
              décor, customized art pieces, and innovative creative projects
              that blend modern aesthetics with timeless artistic value.
            </p>

            <p>
              Every creation at Citadel Chronicles is designed to evoke
              emotion, inspire creativity, and transform ordinary ideas into
              extraordinary visual experiences. From detailed canvas paintings
              and cinematic photography to artistic lifestyle products and
              experimental concepts, we believe art should not only be seen —
              it should be felt.
            </p>

            <p>
              Our mission is to build a platform where creativity has no
              boundaries, allowing unique artistic visions to connect with
              people through elegance, originality, and meaningful storytelling.
            </p>

            <div className="about-actions">
              <Link className="about-btn" to="/gallery">
                Explore Our World
              </Link>

              <a className="about-btn" href="/contact">
                ABOUT
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          FEATURED GALLERY
      ========================= */}

      <section className="featured-gallery">
        {featuredWorks.map((work, index) => (
          <div
            className={`gallery-row ${work.reverse ? 'reverse' : ''}`}
            key={`${work.title}-${index}`}
          >
            <div className="gallery-image">
              <button
                type="button"
                className="image-button"
                onClick={() => openLightbox(work.image, work.title)}
                aria-label={`Open ${work.title}`}
              >
                <img src={work.image} alt={work.title} />
              </button>
            </div>

            <div className="gallery-content">
              <h2>{work.title}</h2>
              <h3>{work.subtitle}</h3>

              <p>{work.description}</p>

              <a className="gallery-btn" href={work.href}>
                Explore Gallery
              </a>
            </div>
          </div>
        ))}
      </section>

      {/* =========================
          TEAM / ARTIST SHOWCASE
      ========================= */}

      <section className="team-section">
        <h2 className="team-title">Meet Our Team</h2>

        {/* ANISH */}
        <div className="team-row">
          <div className="team-image">
            <button
              type="button"
              className="team-image-button"
              onClick={() =>
                openLightbox(
                  '/creators crest/ANISH DE.jpg',
                  'Anish De'
                )
              }
            >
              <img
                src="/creators crest/ANISH DE.jpg"
                alt="Anish De"
              />
            </button>
          </div>

          <div className="team-content">
            <h3>Anish De</h3>

            <h4>CEO/Founder: Citadel Chronicles Art Studio</h4>

            <p>
              He is the one who started it all. Anish is a visionary artist and
              entrepreneur with a passion for creativity and innovation. With a
              background in fine arts and a keen eye for detail, he founded
              Citadel Chronicles Art Studio to create a platform where artists
              can thrive and connect with audiences worldwide. Anish's
              leadership and artistic vision have been instrumental in shaping
              the studio's unique identity and fostering a community of
              talented creators.
            </p>

            <div className="wave-zone">
              <a href="/artist1.html" className="team-btn">
                View Profile
              </a>

              <SocialBubble
                type="whatsapp"
                href="https://wa.me/+919007155435"
                label="WhatsApp"
              />

              <SocialBubble
                type="instagram"
                href="https://www.instagram.com/citadelchroniclesartstudio/"
                label="Instagram"
              />

              <SocialBubble
                type="facebook"
                href="https://www.facebook.com/profile.php?id=61587032856823"
                label="Facebook"
              />

              <SocialBubble
                type="linkedin"
                href="https://www.linkedin.com/in/anish-de-08932733b/"
                label="LinkedIn"
              />
            </div>
          </div>
        </div>

        {/* TANIA */}
        <div className="team-row reverse">
          <div className="team-image">
            <button
              type="button"
              className="team-image-button"
              onClick={() =>
                openLightbox('/creators crest/MAA.png', 'Tania De')
              }
            >
              <img src="/creators crest/MAA.png" alt="Tania De" />
            </button>
          </div>

          <div className="team-content">
            <h3>Tania De</h3>

            <h4>Graphic Designer</h4>

            <p>
              She is one of the most exprienced and talented members of our
              team. Tania is a skilled graphic designer with a passion for
              visual storytelling and a keen eye for detail. With a background
              in digital design and a flair for creativity, she brings a unique
              perspective to every project she works on. Tania's expertise in
              graphic design allows her to create visually stunning and
              impactful designs that effectively communicate the essence of our
              brand and resonate with our audience.
            </p>

            <div className="wave-zone">
              <a href="/artist1.html" className="team-btn">
                View Profile
              </a>

              <SocialBubble
                type="whatsapp"
                href="https://wa.me/+918017968388"
                label="WhatsApp"
              />

              <SocialBubble
                type="instagram"
                href="https://www.instagram.com/citadelchroniclesartstudio/"
                label="Instagram"
              />

              <SocialBubble
                type="facebook"
                href="https://www.facebook.com/profile.php?id=61587032856823"
                label="Facebook"
              />

              <SocialBubble
                type="linkedin"
                href="https://www.linkedin.com/in/anish-de-08932733b/"
                label="LinkedIn"
              />
            </div>
          </div>
        </div>
      </section>

      {/* =========================
          INSIDE CITADEL
      ========================= */}

      <section className="desc-cards-section">
        <div className="desc-heading">
          <h1>Inside Citadel Chronicles</h1>

          <p>
            Discover the vision, creativity, and artistic philosophy that
            define our studio and its creations.
          </p>
        </div>

        <div className="desc-cards">
          <div className="desc-card">
            <div className="desc-icon">🎨</div>

            <h2>Creative Artistry</h2>

            <p>
              From traditional paintings to modern digital creations, every
              artwork is crafted with imagination, precision, and emotional
              depth.
            </p>
          </div>

          <div className="desc-card">
            <div className="desc-icon">📸</div>

            <h2>Cinematic Photography</h2>

            <p>
              We capture stories, emotions, and moments through visually
              striking photography inspired by cinematic aesthetics.
            </p>
          </div>

          <div className="desc-card">
            <div className="desc-icon">✨</div>

            <h2>Custom Creations</h2>

            <p>
              Citadel Chronicles creates personalized artistic experiences,
              handcrafted décor, and unique visual concepts tailored to
              individuality.
            </p>
          </div>

          <div className="desc-card">
            <div className="desc-icon">🌌</div>

            <h2>Vision & Storytelling</h2>

            <p>
              Every design and artwork is built around storytelling,
              transforming imagination into meaningful visual experiences.
            </p>
          </div>
        </div>
      </section>

      {/* =========================
          AUTO IMAGE SLIDER
      ========================= */}

      <section className="auto-slider-section">
        <div className="slider-container">
          <div className="slider-track">
            {sliderItems.map((item, index) => (
              <a
                className="slide"
                href={item.href}
                key={`${item.title}-${index}`}
              >
                <img src={item.image} alt={item.title} />

                <div className="slide-overlay">
                  <h2>{item.title}</h2>
                  <p>{item.subtitle}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* =========================
          LOCATION
      ========================= */}

      <section className="map-location-section">
        <a
          href="https://www.google.com/maps/place/Citadel+Chronicles+Art+Studio/@22.461442,88.3707351,17z/data=!3m1!4b1!4m6!3m5!1s0x3a02710049d5f7ef:0x661b2dfebff93f7c!8m2!3d22.461442!4d88.37331!16s%2Fg%2F11yyfwvkx1"
          target="_blank"
          rel="noreferrer"
          className="map-card"
        >
          <img
            src="/creators crest/studio.jpg"
            alt="Citadel Chronicles Art Studio"
          />

          <div className="map-overlay">
            <img
              src="/creators crest/Untitled design2.png"
              className="location-icon"
              alt="Citadel Chronicles"
            />

            <p>Kolkata, West Bengal, India</p>

            <span>Open Location ↗</span>
          </div>
        </a>
      </section>

      {/* =========================
          FOOTER
      ========================= */}

      <footer className="footer">
        <div className="wave-zone footer-socials">
          <SocialBubble
            type="whatsapp"
            href="https://wa.me/+919007155435"
            label="WhatsApp"
          />

          <SocialBubble
            type="instagram"
            href="https://www.instagram.com/citadelchroniclesartstudio/"
            label="Instagram"
          />

          <SocialBubble
            type="facebook"
            href="https://www.facebook.com/profile.php?id=61587032856823"
            label="Facebook"
          />

          <SocialBubble
            type="linkedin"
            href="https://www.linkedin.com/in/anish-de-08932733b/"
            label="LinkedIn"
          />

          <a
            aria-label="Citadel Chronicles"
            className="soc-bubble soc-brand"
            href="/"
          >
            <img
              src="/creators crest/Simple Aesthetic Signature Nail Logo - 1.png"
              alt="Citadel Chronicles"
            />
          </a>
        </div>

        <div className="footer-main">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="logo-text">
                Citadel <span>Chronicles</span>
              </div>

              <p>
                Luxury bespoke art studio offering paintings, photography,
                digital art & hand-painted collectibles.
              </p>

              <div className="action-btns">
                <a className="shine-link" href="/place_order">
                  Place Order
                </a>

                <a className="abtn abtn-outline" href="/contact">
                  Enquire now
                </a>
              </div>

              <div className="action-btns second-actions">
                <a
                  href="https://docs.google.com/forms/d/e/1FAIpQLSdsk8M3WXt-Sis93BBgP9jT8LkZB2IST-1Ko2MCpnxpnCC_FA/viewform"
                  className="abtn abtn-ghost"
                  target="_blank"
                  rel="noreferrer"
                >
                  Join the team
                </a>

                <a className="abtn abtn-ghost" href="/join">
                  Collaborate
                </a>
              </div>
            </div>

            <div className="footer-col">
              <h4>Studio</h4>

              <a href="/studio#about">About</a>
              <a href="/studio#exhibitions">Exhibitions</a>
              <a href="/studio#press">Press & Media</a>
              <a href="/studio#process">Our Process</a>
            </div>

            <div className="footer-col">
              <h4>Services</h4>

              <a href="/gallery-maa">gallery MAA</a>
              <a href="/gallery-paintings">gallery Paintings</a>
              <a href="/gallery-rain">gallery rain</a>
              <a href="/gallery-sky">gallery Sky</a>
              <a href="/citadel-chronicles">Citadel Chronicles</a>
            </div>

            <div className="footer-col">
              <h4>Support</h4>

              <a href="/support#faq">Commissions FAQ</a>
              <a href="/support#pricing">Pricing Guide</a>
              <a href="/support#shipping">Shipping & Care</a>
              <a href="/support#returns">Returns Policy</a>
              <a href="/contact">Contact Us</a>
            </div>
          </div>

          <div className="footer-bottom">
            <p>
              © 2025 Citadel Chronicles Art Studio. All rights reserved.
            </p>

            <div className="footer-meta">
              <a href="/">Privacy</a>
              <span className="divider-dot">·</span>

              <a href="/">Terms</a>
              <span className="divider-dot">·</span>

              <a href="/">Cookies</a>
              <span className="divider-dot">·</span>

              <span className="badge">Kolkata, India</span>
            </div>
          </div>
        </div>
      </footer>

      {/* =========================
          LIGHTBOX
      ========================= */}

      <div
        className={`citadel-lightbox ${
          lightbox.open ? 'open' : ''
        }`}
        onClick={(event) => {
          if (event.target === event.currentTarget) {
            closeLightbox();
          }
        }}
        aria-hidden={!lightbox.open}
      >
        <div className="lightbox-inner">
          <button
            type="button"
            className="lightbox-close"
            onClick={closeLightbox}
            aria-label="Close"
          >
            ✕
          </button>

          {lightbox.src && (
            <img
              className="lightbox-img"
              src={lightbox.src}
              alt={lightbox.alt}
            />
          )}

          <p className="lightbox-caption">
            Click outside or press Esc to close
          </p>
        </div>
      </div>
    </div>
  );
}
