import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Lenis from 'lenis';
import { Palette, Camera, Sparkles, BookOpenText, X } from 'lucide-react';

import PixelBlast from '../components/PixelBlast';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import ScrollVelocity from '../components/reactbits/ScrollVelocity';
import ScrollStack, { ScrollStackItem } from '../components/reactbits/ScrollStack';
import ChromaGrid from '../components/reactbits/ChromaGrid';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import { SocialBubble } from '../components/Social';
import SiteFooter from '../components/SiteFooter';
import BrandLogo from '../components/BrandLogo';
import { useSiteContent, useStudioLinks } from '../content/useSiteContent';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { resolveArtworkImages } from '../services/api';
import './Home.css';
import './home-extra.css';

const ICONS = { palette: Palette, camera: Camera, sparkles: Sparkles, book: BookOpenText };
const isExternal = (h = '') => /^https?:\/\//.test(h);
const Cta = ({ href, className, children }) => (isExternal(href)
  ? <a className={className} href={href} target="_blank" rel="noreferrer">{children}</a>
  : <Link className={className} to={href || '/'}>{children}</Link>);

/**
 * The homepage is assembled from admin-managed content (Admin → Website Content → Homepage):
 * every section can be edited, hidden or reordered. Built-in defaults reproduce the original page.
 */
export default function Home() {
  const navigate = useNavigate();
  const h = useSiteContent('home');
  const links = useStudioLinks();
  const lenisRef = useRef(null);
  const [lightbox, setLightbox] = useState(null);
  const [featured, setFeatured] = useState({ artworks: [], artists: [] });

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    let alive = true;
    (async () => {
      try {
        const [a, p] = await Promise.all([
          supabase.from('artworks').select('id,title,image_url,image_path,image_bucket,artist_name,description').eq('is_published', true).eq('is_featured', true).order('sort_order').limit(8),
          supabase.from('artist_profiles').select('user_id,display_name,photo_url,specialities,bio').eq('is_public', true).eq('is_featured', true).order('sort_order').limit(6),
        ]);
        if (a.error) throw new Error(a.error.message);
        if (p.error) throw new Error(p.error.message);
        const artworks = await resolveArtworkImages(a.data || []);
        if (alive) setFeatured({ artworks, artists: p.data || [] });
      } catch (error) {
        console.error('Unable to load featured home content:', error);
      }
    })();
    return () => { alive = false; };
  }, []);

  /* Lenis smooth scrolling — Home only */
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenisRef.current = lenis;
    let raf = 0;
    const loop = (time) => { lenis.raf(time); raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); lenis.destroy(); lenisRef.current = null; };
  }, []);

  useEffect(() => {
    if (!lightbox) return undefined;
    const onKey = (e) => e.key === 'Escape' && setLightbox(null);
    document.addEventListener('keydown', onKey);
    lenisRef.current?.stop();
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); lenisRef.current?.start(); document.body.style.overflow = ''; };
  }, [lightbox]);

  const sections = {
    hero: () => (
      <section className="home-hero" key="hero">
        <div className="home-hero-bg">
          <PixelBlast variant="square" pixelSize={4} color="#c9a24d" patternScale={3} patternDensity={1.05} pixelSizeJitter={0.5} enableRipples rippleSpeed={0.4}
            rippleThickness={0.12} rippleIntensityScale={1.5} liquid liquidStrength={0.12} liquidRadius={1.2} liquidWobbleSpeed={5} speed={0.5} edgeFade={0.25} />
        </div>
        <div className="home-hero-wash" />
        <div className="home-hero-copy">
          <ShinyText text={h.hero.kicker} className="home-hero-kicker" />
          <BlurText key={h.hero.title} as="h1" text={h.hero.title} delay={140} className="home-hero-title" />
          <p className="home-hero-sub">{h.hero.subtitle}</p>
          <div className="home-hero-actions">
            {h.hero.primaryLabel && <Cta className="btn btn-ink" href={h.hero.primaryHref}>{h.hero.primaryLabel}</Cta>}
            {h.hero.secondaryLabel && <Cta className="btn btn-line" href={h.hero.secondaryHref}>{h.hero.secondaryLabel}</Cta>}
          </div>
        </div>
      </section>),

    announcement: () => h.announcement?.text ? (
      <div className="hx-announce" key="announcement">
        {h.announcement.link ? <Cta href={h.announcement.link}>{h.announcement.text}</Cta> : <span>{h.announcement.text}</span>}
      </div>) : null,

    marquee: () => (h.marquee?.length ? <ScrollVelocity key="marquee" rows={h.marquee} /> : null),

    about: () => (
      <section className="home-section home-about" key="about">
        <div className="home-about-mark">
          <BrandLogo className="brand-logo--home-about" tone="light" />
          <p>{h.about.tagline}</p>
        </div>
        <div className="home-about-text">
          {h.about.paragraphs.filter((p) => p.trim()).map((p, i) => <p key={i} className={i === 0 ? 'home-lede' : undefined}>{p}</p>)}
          <div className="home-about-actions">
            {h.about.primaryLabel && <Cta className="btn btn-ink" href={h.about.primaryHref}>{h.about.primaryLabel}</Cta>}
            {h.about.secondaryLabel && <Cta className="btn btn-line" href={h.about.secondaryHref}>{h.about.secondaryLabel}</Cta>}
          </div>
        </div>
      </section>),

    works: () => (h.works?.length ? (
      <section className="home-section home-works" key="works">
        <header className="home-heading"><h2>{h.worksHeading.title}</h2><p>{h.worksHeading.sub}</p></header>
        <ScrollStack stackTop={104} itemStackDistance={22} itemDistance={72} itemScale={0.03}>
          {h.works.map((work, i) => (
            <ScrollStackItem key={work.title + i} itemClassName={`work-card work-card--${i % 3}${i % 2 ? ' is-reversed' : ''}`}>
              <button type="button" className="work-card-image" onClick={() => setLightbox({ src: work.image, alt: work.title })} aria-label={`View ${work.title} full size`}>
                <img src={work.image} alt={work.title} loading="lazy" />
              </button>
              <div className="work-card-body">
                <h3>{work.title}</h3><p className="work-card-sub">{work.subtitle}</p><p className="work-card-text">{work.description}</p>
                <Cta className="btn btn-ink" href={h.worksButton?.href || '/gallery'}>{h.worksButton?.label || 'View the gallery'}</Cta>
              </div>
            </ScrollStackItem>))}
        </ScrollStack>
      </section>) : null),

    collections: () => (h.collectionTiles?.length ? (
      <section className="home-section home-collections" key="collections">
        <header className="home-heading"><h2>{h.collectionsHeading.title}</h2><p>{h.collectionsHeading.sub}</p></header>
        <ChromaGrid items={h.collectionTiles} columns={4} radius={300}
          onItemClick={(item) => (isExternal(item.url) ? window.open(item.url, '_blank', 'noopener') : navigate(item.url || '/gallery'))} />
      </section>) : null),

    featuredArtworks: () => (featured.artworks.length ? (
      <section className="home-section" key="featuredArtworks">
        <header className="home-heading"><h2>Featured artworks</h2><p>Chosen by the studio from the gallery.</p></header>
        <ChromaGrid columns={4} radius={300} onItemClick={() => navigate('/gallery')}
          items={featured.artworks.map((a, i) => ({ image: a.image_url, title: a.title, subtitle: a.artist_name || '', handle: 'View', borderColor: ['#c9a24d', '#121212', '#8f6a1c'][i % 3], gradient: 'linear-gradient(165deg,#ffffff,#f6efdd)' }))} />
      </section>) : null),

    featuredArtists: () => (featured.artists.length ? (
      <section className="home-section" key="featuredArtists">
        <header className="home-heading"><h2>Featured artists</h2></header>
        <div className="home-team-grid">{featured.artists.map((a) => (
          <SpotlightCard key={a.user_id} className="team-card">
            {a.photo_url && <button type="button" className="team-card-image" onClick={() => setLightbox({ src: a.photo_url, alt: a.display_name })}><img src={a.photo_url} alt={a.display_name} loading="lazy" /></button>}
            <div className="team-card-body"><h3>{a.display_name}</h3><p className="team-card-role">{(a.specialities || []).join(' · ')}</p><p>{(a.bio || '').slice(0, 220)}</p>
              <div className="team-card-socials"><Link className="btn btn-line btn-sm" to={`/artists/${a.user_id}`}>View portfolio</Link></div></div>
          </SpotlightCard>))}</div>
      </section>) : null),

    team: () => (h.team?.length ? (
      <section className="home-section home-team" key="team">
        <header className="home-heading"><h2>{h.teamHeading.title}</h2></header>
        <div className="home-team-grid">{h.team.map((person) => (
          <SpotlightCard key={person.name} className="team-card">
            <button type="button" className="team-card-image" onClick={() => setLightbox({ src: person.image, alt: person.name })} aria-label={`View ${person.name} full size`}>
              <img src={person.image} alt={person.name} loading="lazy" />
            </button>
            <div className="team-card-body">
              <h3>{person.name}</h3><p className="team-card-role">{person.role}</p><p>{person.bio}</p>
              <div className="team-card-socials">
                <Link className="btn btn-line btn-sm" to="/artists">View profile</Link>
                {person.whatsapp && <SocialBubble type="whatsapp" href={person.whatsapp} label={`WhatsApp ${person.name}`} />}
                {links.instagram && <SocialBubble type="instagram" href={links.instagram} label="Instagram" />}
                {links.facebook && <SocialBubble type="facebook" href={links.facebook} label="Facebook" />}
                {links.linkedin && <SocialBubble type="linkedin" href={links.linkedin} label="LinkedIn" />}
              </div>
            </div>
          </SpotlightCard>))}</div>
      </section>) : null),

    pillars: () => (h.pillars?.length ? (
      <section className="home-section home-pillars" key="pillars">
        <header className="home-heading"><h2>{h.pillarsHeading.title}</h2><p>{h.pillarsHeading.sub}</p></header>
        <div className="home-pillars-grid">{h.pillars.map(({ icon, title, text }) => {
          const Icon = ICONS[icon] || Sparkles;
          return (
            <SpotlightCard key={title} className="pillar-card">
              <span className="pillar-icon"><Icon size={22} strokeWidth={1.6} /></span><h3>{title}</h3><p>{text}</p>
            </SpotlightCard>);
        })}</div>
      </section>) : null),

    map: () => (h.map?.image ? (
      <section className="home-section home-map" key="map">
        <a className="map-card" href={h.map.url} target="_blank" rel="noreferrer">
          <img src={h.map.image} alt="Citadel Chronicles Art Studio" loading="lazy" />
          <div className="map-card-overlay"><p>{h.map.label}</p><span>{h.map.cta}</span></div>
        </a>
      </section>) : null),
  };

  const custom = Object.fromEntries((h.custom || []).map((c) => [`custom:${c.id}`, () => (
    <section className={`home-section hx-custom ${c.image ? 'has-img' : ''}`} key={c.id}>
      {c.image && <img src={c.image} alt="" loading="lazy" />}
      <div><h2>{c.title}</h2>{c.text && <p>{c.text}</p>}{c.buttonLabel && <Cta className="btn btn-ink" href={c.buttonHref}>{c.buttonLabel}</Cta>}</div>
    </section>)]));
  const registry = { ...sections, ...custom };
  const known = new Set(Object.keys(registry));
  const order = [...h.order.filter((k) => known.has(k)), ...Object.keys(custom).filter((k) => !h.order.includes(k))];

  return (
    <main className="home">
      {order.filter((k) => !h.hidden.includes(k)).map((k) => registry[k]())}
      <SiteFooter />
      {lightbox && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={lightbox.alt} onClick={(e) => e.target === e.currentTarget && setLightbox(null)}>
          <button type="button" className="lightbox-close" onClick={() => setLightbox(null)} aria-label="Close"><X size={20} /></button>
          <img src={lightbox.src} alt={lightbox.alt} />
        </div>)}
    </main>
  );
}
