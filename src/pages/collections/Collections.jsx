import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { notifyCartUpdated } from '../../lib/cartStorage';
import './Collections.css';

/* =========================================================
   COLLECTION DATA
   ========================================================= */

const images = [
  // ---------------------------------------------------------
  // FEATURED SKY IMAGE
  // ---------------------------------------------------------
  {
    id: 'sky-feature',
    category: 'SKY',
    url: '/creators crest/SKY/1.png',
    title: 'The Kid',
    shortDesc: 'A quiet moment suspended between innocence and wonder.',
    fullDesc:
      'A cinematic portrait capturing a fleeting moment of childhood, framed against an expansive atmosphere of light, sky and imagination.',
  },

  // ---------------------------------------------------------
  // PAINTINGS
  // ---------------------------------------------------------
  {
    id: 'paintings-2',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/2.jpg',
    title: 'P2601',
    shortDesc: 'A study in colour, texture and emotion.',
    fullDesc:
      'An expressive painting built around colour, texture and atmosphere, allowing the viewer to discover new details with every glance.',
  },
  {
    id: 'paintings-3',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/3.jpg',
    title: 'P2602',
    shortDesc: 'Layers of colour shaped into a visual narrative.',
    fullDesc:
      'A visual exploration where colour and form work together to create a quiet but powerful emotional landscape.',
  },
  {
    id: 'paintings-4',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/4.jpg',
    title: 'P2603',
    shortDesc: 'A balance between movement and stillness.',
    fullDesc:
      'An artwork exploring the relationship between movement, stillness and the subtle rhythm found within composition.',
  },
  {
    id: 'paintings-5',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/5.jpg',
    title: 'P2604',
    shortDesc: 'Colour becomes atmosphere.',
    fullDesc:
      'A painterly composition where colour is used not merely as decoration, but as a way of creating mood and atmosphere.',
  },
  {
    id: 'paintings-6',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/6.jpg',
    title: 'P2605',
    shortDesc: 'An abstract dialogue between form and colour.',
    fullDesc:
      'Shapes, textures and tones come together in an abstract composition designed to invite interpretation.',
  },
  {
    id: 'paintings-7',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/7.jpg',
    title: 'P2606',
    shortDesc: 'A frame filled with visual emotion.',
    fullDesc:
      'A study of visual emotion expressed through layered colour, contrast and carefully considered composition.',
  },
  {
    id: 'paintings-8',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/8.jpg',
    title: 'P2607',
    shortDesc: 'Texture, depth and visual rhythm.',
    fullDesc:
      'A textured artwork where depth and rhythm emerge through the interaction of colour and form.',
  },
  {
    id: 'paintings-9',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/9.jpg',
    title: 'P2608',
    shortDesc: 'A cinematic interpretation of colour.',
    fullDesc:
      'A cinematic composition combining rich tones and visual depth to create a distinctive atmosphere.',
  },
  {
    id: 'paintings-10',
    category: 'PAINTINGS',
    url: '/creators crest/PAINTINGS/10.jpg',
    title: 'P2609',
    shortDesc: 'A final note in the visual collection.',
    fullDesc:
      'An expressive piece that completes this section of the collection with a balance of colour, texture and composition.',
  },

  // ---------------------------------------------------------
  // LIFE
  // ---------------------------------------------------------
  {
    id: 'life-1',
    category: 'LIFE',
    url: '/creators crest/MAA/1.jpg',
    title: 'M2601',
    shortDesc: 'A portrait of a life lived through stories.',
    fullDesc:
      'A portrait inspired by the timeless visual language of Charlie Chaplin and the quiet stories carried by human expression.',
  },
  {
    id: 'life-2',
    category: 'LIFE',
    url: '/creators crest/MAA/2.jpg',
    title: 'M2602',
    shortDesc: 'Human presence captured in a single frame.',
    fullDesc:
      'A visual study of human presence, expression and the fleeting moments that make a photograph memorable.',
  },
  {
    id: 'life-3',
    category: 'LIFE',
    url: '/creators crest/MAA/3.jpg',
    title: 'M2603',
    shortDesc: 'A moment beyond the photograph.',
    fullDesc:
      'A quiet observational image focused on atmosphere, expression and the story hidden within an ordinary moment.',
  },
  {
    id: 'life-4',
    category: 'LIFE',
    url: '/creators crest/MAA/4.jpg',
    title: 'M2604',
    shortDesc: 'Emotion preserved through light.',
    fullDesc:
      'A study of natural emotion shaped through light, shadow and carefully composed framing.',
  },
  {
    id: 'life-5',
    category: 'LIFE',
    url: '/creators crest/MAA/5.jpg',
    title: 'M2605',
    shortDesc: 'A story told without words.',
    fullDesc:
      'A photographic moment where gesture, expression and surroundings communicate more than words could.',
  },
  {
    id: 'life-6',
    category: 'LIFE',
    url: '/creators crest/MAA/6.jpg',
    title: 'M2606',
    shortDesc: 'The beauty of an unplanned moment.',
    fullDesc:
      'An observational photograph celebrating the authenticity and beauty found in an unplanned moment.',
  },
  {
    id: 'life-7',
    category: 'LIFE',
    url: '/creators crest/MAA/7.jpg',
    title: 'M2607',
    shortDesc: 'A visual memory preserved.',
    fullDesc:
      'A photograph designed to feel like a memory — intimate, atmospheric and timeless.',
  },

  // ---------------------------------------------------------
  // TIME
  // ---------------------------------------------------------
  ...Array.from({ length: 20 }, (_, index) => {
    const number = index + 1;

    const descriptions = [
      'A moment suspended between past and present.',
      'Time moves quietly through the frame.',
      'A study of motion, memory and atmosphere.',
      'A visual fragment captured from time.',
      'The present becoming memory.',
      'A cinematic exploration of passing time.',
      'Stillness inside a moving world.',
      'A frame where time seems to pause.',
      'Memory translated into visual form.',
      'An instant preserved beyond its moment.',
      'Time leaves traces everywhere.',
      'A quiet observation of change.',
      'The rhythm of life captured visually.',
      'A moment between yesterday and tomorrow.',
      'A visual interpretation of memory.',
      'An atmosphere shaped by time.',
      'The poetry of an ordinary second.',
      'A fragment of a much larger story.',
      'A fleeting instant made permanent.',
      'The final frame of this visual sequence.',
    ];

    return {
      id: `time-${number}`,
      category: 'TIME',
      url: `/creators crest/TIME/${number}.png`,
      title: `T${String(2600 + number).padStart(4, '0')}`,
      shortDesc: descriptions[index],
      fullDesc:
        'A photographic exploration of time, movement and memory, transforming a fleeting moment into a lasting visual experience.',
    };
  }),

  // ---------------------------------------------------------
  // RAIN
  // ---------------------------------------------------------
  {
    id: 'rain-1',
    category: 'RAIN',
    url: '/creators crest/RAIN/1.png',
    title: 'R2601',
    shortDesc: 'Rain transforms the ordinary into something cinematic.',
    fullDesc:
      'A visual exploration of rain, reflection and atmosphere, capturing the emotional beauty of wet streets and changing light.',
  },
  {
    id: 'rain-2',
    category: 'RAIN',
    url: '/creators crest/RAIN/2.png',
    title: 'R2602',
    shortDesc: 'Reflections become another world.',
    fullDesc:
      'A rain-soaked composition where reflections, light and movement create an almost dreamlike environment.',
  },
  {
    id: 'rain-3',
    category: 'RAIN',
    url: '/creators crest/RAIN/3.png',
    title: 'R2603',
    shortDesc: 'A world viewed through rainfall.',
    fullDesc:
      'An atmospheric study of rain and the way it changes the visual character of familiar surroundings.',
  },
  {
    id: 'rain-4',
    category: 'RAIN',
    url: '/creators crest/RAIN/4.png',
    title: 'R2604',
    shortDesc: 'The quiet rhythm of rain.',
    fullDesc:
      'A cinematic interpretation of rainfall, focusing on texture, light, reflection and mood.',
  },

  // ---------------------------------------------------------
  // SKY
  // ---------------------------------------------------------
  {
    id: 'sky-1',
    category: 'SKY',
    url: '/creators crest/SKY/1.png',
    title: 'Silent Echoes',
    shortDesc: 'A quiet horizon filled with atmosphere.',
    fullDesc:
      'An atmospheric study of the sky, where subtle changes in light create a sense of calm and scale.',
  },
  {
    id: 'sky-2',
    category: 'SKY',
    url: '/creators crest/SKY/2.png',
    title: 'Morning Brew',
    shortDesc: 'The first light of another day.',
    fullDesc:
      'A peaceful visual interpretation of morning light and the quiet energy of a new day.',
  },
  {
    id: 'sky-3',
    category: 'SKY',
    url: '/creators crest/SKY/3.png',
    title: 'Azure Drift',
    shortDesc: 'Blue stretches beyond the frame.',
    fullDesc:
      'A study in expansive blue tones and the feeling of freedom created by an open sky.',
  },
  {
    id: 'sky-4',
    category: 'SKY',
    url: '/creators crest/SKY/4.png',
    title: 'Celestial Bloom',
    shortDesc: 'Light unfolding across the atmosphere.',
    fullDesc:
      'A visual exploration of celestial colour and atmospheric depth.',
  },
  {
    id: 'sky-5',
    category: 'SKY',
    url: '/creators crest/SKY/5.png',
    title: 'Horizon Pulse',
    shortDesc: 'Where sky meets distance.',
    fullDesc:
      'A cinematic horizon study focused on scale, distance and changing atmospheric light.',
  },
  {
    id: 'sky-6',
    category: 'SKY',
    url: '/creators crest/SKY/6.png',
    title: 'Velvet Atmosphere',
    shortDesc: 'Soft tones create a dreamlike sky.',
    fullDesc:
      'A rich atmospheric composition built around softness, depth and subtle tonal transitions.',
  },
  {
    id: 'sky-7',
    category: 'SKY',
    url: '/creators crest/SKY/7.png',
    title: 'Cloud Symphony',
    shortDesc: 'Clouds moving like a visual composition.',
    fullDesc:
      'A dynamic study of clouds, movement and natural rhythm.',
  },
  {
    id: 'sky-8',
    category: 'SKY',
    url: '/creators crest/SKY/8.png',
    title: 'Lunar Silence',
    shortDesc: 'Stillness under an endless sky.',
    fullDesc:
      'A quiet atmospheric image built around darkness, space and the feeling of infinite distance.',
  },
  {
    id: 'sky-9',
    category: 'SKY',
    url: '/creators crest/SKY/9.png',
    title: 'Sapphire Vision',
    shortDesc: 'Deep blue meets cinematic light.',
    fullDesc:
      'A saturated visual interpretation of the sky, designed around depth and cinematic colour.',
  },
  {
    id: 'sky-10',
    category: 'SKY',
    url: '/creators crest/SKY/10.png',
    title: 'Echoes Above',
    shortDesc: 'A memory held in the clouds.',
    fullDesc:
      'An atmospheric image exploring memory, distance and the changing forms of clouds.',
  },
  {
    id: 'sky-11',
    category: 'SKY',
    url: '/creators crest/SKY/11.png',
    title: 'Aurora Frames',
    shortDesc: 'Colour dancing across the horizon.',
    fullDesc:
      'A colourful study of atmospheric light and the visual drama of the horizon.',
  },
  {
    id: 'sky-12',
    category: 'SKY',
    url: '/creators crest/SKY/12.png',
    title: 'Infinite Calm',
    shortDesc: 'An open sky without an ending.',
    fullDesc:
      'A minimalist atmospheric composition celebrating openness, space and stillness.',
  },
  {
    id: 'sky-13',
    category: 'SKY',
    url: '/creators crest/SKY/13.png',
    title: 'Ethereal Dreams',
    shortDesc: 'A sky that feels almost unreal.',
    fullDesc:
      'A dreamlike interpretation of atmospheric light, cloud and colour.',
  },
  {
    id: 'sky-14',
    category: 'SKY',
    url: '/creators crest/SKY/14.png',
    title: 'Beyond the Blue',
    shortDesc: 'Looking beyond what the eye can see.',
    fullDesc:
      'A conceptual exploration of distance, scale and the endless character of the sky.',
  },
  {
    id: 'sky-15',
    category: 'SKY',
    url: '/creators crest/SKY/15.png',
    title: 'Dreamline Vista',
    shortDesc: 'A horizon between reality and imagination.',
    fullDesc:
      'A cinematic horizon designed to blur the boundary between reality and imagination.',
  },
  {
    id: 'sky-16',
    category: 'SKY',
    url: '/creators crest/SKY/16.png',
    title: 'Midnight Horizon',
    shortDesc: 'The world after the light fades.',
    fullDesc:
      'A dark atmospheric composition exploring the visual character of the sky after sunset.',
  },
  {
    id: 'sky-17',
    category: 'SKY',
    url: '/creators crest/SKY/17.png',
    title: 'Floating Reflections',
    shortDesc: 'Light and atmosphere reflected together.',
    fullDesc:
      'A visual study where reflections and atmospheric light merge into a single composition.',
  },
  {
    id: 'sky-18',
    category: 'SKY',
    url: '/creators crest/SKY/18.png',
    title: 'Skyline Reverie',
    shortDesc: 'A final dream above the horizon.',
    fullDesc:
      'A contemplative sky image bringing together atmosphere, distance and cinematic stillness.',
  },
];

/* =========================================================
   AUTO SLIDER
   ========================================================= */

const slides = [
  {
    title: 'Paintings',
    image: '/creators crest/PAINTINGS/10.jpg',
    route: '/gallery',
  },
  {
    title: 'Photography',
    image: '/creators crest/TIME/27.png',
    route: '/gallery',
  },
  {
    title: 'Digital Art',
    image: '/creators crest/TIME/25.png',
    route: '/gallery',
  },
  {
    title: 'Digital Art',
    image: '/creators crest/TIME/28.png',
    route: '/gallery',
  },
  {
    title: 'Paintings',
    image: '/creators crest/PAINTINGS/12.jpg',
    route: '/gallery',
  },
  {
    title: 'Photography',
    image: '/creators crest/SKY/24.png',
    route: '/gallery',
  },
];

/* =========================================================
   COMPONENT
   ========================================================= */

export default function Collections() {
  const navigate = useNavigate();

  const [currentFilter, setCurrentFilter] = useState('all');
  const [selectedImage, setSelectedImage] = useState(null);
  const [likedImages, setLikedImages] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('likedImages') || '[]');

      if (!Array.isArray(saved)) return [];

      // Compatibility with the previous HTML version,
      // which stored objects instead of IDs.
      return saved
        .map((item) => {
          if (typeof item === 'string') return item;

          if (item?.category && item?.id !== undefined) {
            return `${item.category}-${item.id}`;
          }

          return null;
        })
        .filter(Boolean);
    } catch {
      return [];
    }
  });

  /* ---------------------------------------------------------
     SAVE LIKES
  --------------------------------------------------------- */

  useEffect(() => {
    localStorage.setItem('likedImages', JSON.stringify(likedImages));
    notifyCartUpdated();
  }, [likedImages]);

  /* ---------------------------------------------------------
     ESCAPE KEY FOR MODAL
  --------------------------------------------------------- */

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setSelectedImage(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  /* ---------------------------------------------------------
     PREVENT PAGE SCROLL WHILE MODAL IS OPEN
  --------------------------------------------------------- */

  useEffect(() => {
    if (!selectedImage) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedImage]);

  /* ---------------------------------------------------------
     FILTERED GALLERY
  --------------------------------------------------------- */

  const filteredImages = useMemo(() => {
    if (currentFilter === 'all') {
      return images;
    }

    return images.filter(
      (image) => image.category === currentFilter
    );
  }, [currentFilter]);

  /* ---------------------------------------------------------
     FILTER LABEL
  --------------------------------------------------------- */

  const filterLabel = {
    all: 'All Works',
    LIFE: 'LIFE',
    TIME: 'TIME',
    RAIN: 'RAIN',
    SKY: 'SKY',
  };

  /* ---------------------------------------------------------
     LIKE
  --------------------------------------------------------- */

  const toggleLike = (event, imageId) => {
    event.stopPropagation();

    setLikedImages((previous) => {
      if (previous.includes(imageId)) {
        return previous.filter((id) => id !== imageId);
      }

      return [...previous, imageId];
    });
  };

  /* ---------------------------------------------------------
     CART
  --------------------------------------------------------- */

  const goToCart = () => {
    navigate('/cart');
  };

  /* ---------------------------------------------------------
     MODAL
  --------------------------------------------------------- */

  const openModal = (image) => {
    setSelectedImage(image);
  };

  const closeModal = () => {
    setSelectedImage(null);
  };

  /* ---------------------------------------------------------
     RENDER
  --------------------------------------------------------- */

  return (
    <main className="collections-page">
      {/* =====================================================
          HEADER
      ===================================================== */}

      <header className="collections-header">
        <Link
          to="/"
          className="collections-logo-link"
          aria-label="Back to home"
        >
          <img
            src="/creators crest/Untitled design.png"
            alt="Citadel Chronicles Art Studios"
            className="collections-logo"
          />
        </Link>
      </header>

      {/* =====================================================
          HERO SLIDER
      ===================================================== */}

      <section className="collections-slider-section">
        <div className="collections-slider-track">
          {slides.map((slide, index) => (
            <Link
              key={`${slide.title}-${index}`}
              to={slide.route}
              className="collections-slide"
            >
              <img
                src={slide.image}
                alt={slide.title}
                loading={index > 1 ? 'lazy' : 'eager'}
              />

              <div className="collections-slide-overlay">
                <span>{slide.title}</span>
                <span className="collections-slide-arrow">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* =====================================================
          ACTIONS
      ===================================================== */}

      <section className="collections-actions">
        <button
          type="button"
          className="collections-cart-button"
          onClick={goToCart}
        >
          <span>VIEW CART</span>

          <span className="collections-cart-count">
            {likedImages.length}
          </span>
        </button>

        <Link
          to="/order"
          className="collections-order-link"
        >
          PLACE ORDER
        </Link>
      </section>

      {/* =====================================================
          FILTER TABS
      ===================================================== */}

      <nav className="collections-tabs" aria-label="Gallery categories">
        <button
          type="button"
          className={`collections-tab ${
            currentFilter === 'all' ? 'active' : ''
          }`}
          onClick={() => setCurrentFilter('all')}
        >
          ALL WORKS
        </button>

        <button
          type="button"
          className={`collections-tab ${
            currentFilter === 'LIFE' ? 'active' : ''
          }`}
          onClick={() => setCurrentFilter('LIFE')}
        >
          LIFE
        </button>

        <button
          type="button"
          className={`collections-tab ${
            currentFilter === 'TIME' ? 'active' : ''
          }`}
          onClick={() => setCurrentFilter('TIME')}
        >
          TIME
        </button>

        <button
          type="button"
          className={`collections-tab ${
            currentFilter === 'RAIN' ? 'active' : ''
          }`}
          onClick={() => setCurrentFilter('RAIN')}
        >
          RAIN
        </button>

        <button
          type="button"
          className={`collections-tab ${
            currentFilter === 'SKY' ? 'active' : ''
          }`}
          onClick={() => setCurrentFilter('SKY')}
        >
          SKY
        </button>
      </nav>

      {/* =====================================================
          SECTION TITLE
      ===================================================== */}

      <section className="collections-gallery-section">
        <div
          key={currentFilter}
          className="collections-section-heading"
        >
          <span className="collections-section-line" />
          <h1>{filterLabel[currentFilter]}</h1>
          <span className="collections-section-line" />
        </div>

        {/* ===================================================
            GALLERY
        =================================================== */}

        <div className="collections-gallery">
          {filteredImages.map((image) => {
            const isLiked = likedImages.includes(image.id);

            return (
              <article
                key={image.id}
                className="collections-gallery-item"
                onClick={() => openModal(image)}
              >
                <div className="collections-image-wrapper">
                  <img
                    src={image.url}
                    alt={image.title}
                    loading="lazy"
                    onError={(event) => {
                      event.currentTarget.style.opacity = '0.15';
                    }}
                  />

                  <div className="collections-image-overlay">
                    <span className="collections-view-text">
                      VIEW
                    </span>
                  </div>

                  <span className="collections-category-badge">
                    {image.category}
                  </span>

                  <button
                    type="button"
                    className={`collections-like-button ${
                      isLiked ? 'liked' : ''
                    }`}
                    onClick={(event) =>
                      toggleLike(event, image.id)
                    }
                    aria-label={
                      isLiked
                        ? `Remove ${image.title} from cart`
                        : `Add ${image.title} to cart`
                    }
                  >
                    {isLiked ? '♥' : '♡'}
                  </button>
                </div>

                <div className="collections-card-info">
                  <div>
                    <span className="collections-card-category">
                      {image.category}
                    </span>

                    <h2>{image.title}</h2>

                    <p>{image.shortDesc}</p>
                  </div>

                  <span className="collections-card-arrow">
                    ↗
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {filteredImages.length === 0 && (
          <div className="collections-empty">
            <p>No works found in this collection.</p>
          </div>
        )}
      </section>

      {/* =====================================================
          FOOTER
      ===================================================== */}

      <footer className="collections-footer">
        <span>© Citadel Chronicles Art Studios</span>

        <span className="collections-footer-dot">•</span>

        <span>A Chronicle of Art</span>
      </footer>

      {/* =====================================================
          IMAGE MODAL
      ===================================================== */}

      {selectedImage && (
        <div
          className="collections-modal"
          role="dialog"
          aria-modal="true"
          aria-label={selectedImage.title}
          onClick={closeModal}
        >
          <div
            className="collections-modal-content"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="collections-modal-close"
              onClick={closeModal}
              aria-label="Close"
            >
              ×
            </button>

            <div className="collections-modal-image-container">
              <img
                src={selectedImage.url}
                alt={selectedImage.title}
              />
            </div>

            <div className="collections-modal-info">
              <span className="collections-modal-category">
                {selectedImage.category}
              </span>

              <h2>{selectedImage.title}</h2>

              <p>{selectedImage.fullDesc}</p>

              <button
                type="button"
                className={`collections-modal-like ${
                  likedImages.includes(selectedImage.id)
                    ? 'liked'
                    : ''
                }`}
                onClick={(event) =>
                  toggleLike(event, selectedImage.id)
                }
              >
                {likedImages.includes(selectedImage.id)
                  ? '♥ ADDED TO CART'
                  : '♡ ADD TO CART'}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}