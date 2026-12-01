import { Link } from 'react-router-dom';
import './HomePage.css';

const artworks = [
  {
    number: '01',
    category: 'PAINTING',
    title: 'The quiet within',
    image: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=85',
    href: '/gallery',
    tone: 'rose',
  },
  {
    number: '02',
    category: 'PHOTOGRAPHY',
    title: 'After the rain',
    image: 'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1000&q=85',
    href: '/collections',
    tone: 'blue',
  },
  {
    number: '03',
    category: 'DIGITAL ART',
    title: 'A different kind of blue',
    image: 'https://images.unsplash.com/photo-1541961017774-22349e4a1262?auto=format&fit=crop&w=1000&q=85',
    href: '/gallery',
    tone: 'gold',
  },
  {
    number: '04',
    category: 'STUDIO',
    title: 'Made slowly, made to last',
    image: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1000&q=85',
    href: '/services',
    tone: 'green',
  },
];

const stories = [
  {
    number: '01',
    eyebrow: 'A studio for ideas',
    title: 'Art begins with a feeling.',
    body: 'We bring paintings, photography and digital craft together to make work that feels personal, considered and full of character.',
    link: '/about',
    action: 'Meet the studio',
    className: 'story-card--cream',
  },
  {
    number: '02',
    eyebrow: 'Made around you',
    title: 'Your story, in a new form.',
    body: 'From the first rough thought to the final details, our artists work with you to shape a one-of-a-kind piece.',
    link: '/order',
    action: 'Start a commission',
    className: 'story-card--gold',
  },
  {
    number: '03',
    eyebrow: 'Collect the feeling',
    title: 'Find the piece that stays.',
    body: 'Explore a growing collection of expressive work by independent artists, made to bring a little more meaning into your space.',
    link: '/collections',
    action: 'Browse collections',
    className: 'story-card--ink',
  },
];

function ChromaCard({ artwork }) {
  return (
    <Link
      className={`chroma-card chroma-card--${artwork.tone}`}
      to={artwork.href}
      style={{ '--card-image': `url("${artwork.image}")` }}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          '--pointer-x',
          `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
        );
        event.currentTarget.style.setProperty(
          '--pointer-y',
          `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
        );
      }}
    >
      <span className="chroma-card__number">{artwork.number}</span>
      <div className="chroma-card__copy">
        <span>{artwork.category}</span>
        <h3>{artwork.title}</h3>
        <span className="chroma-card__arrow" aria-hidden="true">↗</span>
      </div>
    </Link>
  );
}

export default function HomePage() {
  return (
    <main className="home-page">
      <section className="home-hero">
        <div className="home-hero__copy">
          <p className="eyebrow"><span /> Independent art studio · Kolkata, India</p>
          <h1>Make room<br />for <em>wonder.</em></h1>
          <p className="home-hero__intro">
            Art, stories and thoughtful little details — made by hand, and made to feel like yours.
          </p>
          <div className="home-hero__actions">
            <Link className="button button--dark" to="/gallery">Explore the gallery <span aria-hidden="true">↗</span></Link>
            <Link className="text-link" to="/about">A little about us <span aria-hidden="true">→</span></Link>
          </div>
          <div className="home-hero__note">
            <span className="home-hero__note-mark">✳</span>
            <span>Art made with intention,<br />for the stories you carry.</span>
          </div>
        </div>
        <div className="home-hero__visual">
          <div className="hero-art-frame">
            <img
              src="https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1400&q=90"
              alt="Colorful abstract artwork in a sunlit gallery"
            />
            <span className="hero-art-frame__caption">A little colour for everyday life</span>
          </div>
          <div className="hero-stamp" aria-hidden="true"><span>ART WITH</span><strong>HEART</strong><i>✳</i></div>
          <span className="hero-orbit hero-orbit--one" aria-hidden="true" />
          <span className="hero-orbit hero-orbit--two" aria-hidden="true" />
        </div>
        <a className="scroll-cue" href="#discover"><span /> Scroll to discover</a>
      </section>

      <section className="chroma-section" id="discover">
        <div className="section-heading">
          <div>
            <p className="eyebrow"><span /> A few things we make</p>
            <h2>Colour outside<br />the <em>ordinary.</em></h2>
          </div>
          <p className="section-heading__aside">Each piece starts with a spark — a story, a memory, a feeling worth keeping.</p>
        </div>
        <div className="chroma-grid">
          {artworks.map((artwork) => <ChromaCard key={artwork.number} artwork={artwork} />)}
        </div>
      </section>

      <section className="scroll-stack-section">
        <div className="stack-intro">
          <p className="eyebrow eyebrow--light"><span /> The Citadel way</p>
          <h2>Good things take<br /><em>a little feeling.</em></h2>
          <p>Scroll through the things we believe in.</p>
        </div>
        <div className="scroll-stack">
          {stories.map((story) => (
            <article className={`story-card ${story.className}`} key={story.number}>
              <span className="story-card__number">{story.number}</span>
              <div>
                <p className="eyebrow">{story.eyebrow}</p>
                <h3>{story.title}</h3>
                <p className="story-card__body">{story.body}</p>
                <Link to={story.link} className="story-card__link">{story.action} <span aria-hidden="true">↗</span></Link>
              </div>
              <span className="story-card__spark" aria-hidden="true">✳</span>
            </article>
          ))}
        </div>
      </section>

      <section className="home-footer-cta">
        <p className="eyebrow"><span /> Have a little idea?</p>
        <h2>Let’s make it<br /><em>something real.</em></h2>
        <Link className="button button--dark" to="/order">Start your commission <span aria-hidden="true">↗</span></Link>
        <span className="home-footer-cta__flower" aria-hidden="true">✳</span>
      </section>
      <footer className="home-footer">
        <span>© {new Date().getFullYear()} Citadel Chronicles Art Studio</span>
        <span>Made with care in Kolkata, India</span>
        <Link to="/services">Services <span aria-hidden="true">↗</span></Link>
      </footer>
    </main>
  );
}
