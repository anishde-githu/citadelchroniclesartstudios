import { Link } from 'react-router-dom';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import BlurText from '../components/reactbits/BlurText';
import SiteFooter from '../components/SiteFooter';
import { useSiteContent } from '../content/useSiteContent';
import './public-pages.css';

export default function About() {
  const c = useSiteContent('about');
  const blocks = [['Mission', c.mission], ['Vision', c.vision], ['History', c.history]].filter(([, t]) => t && t.trim());
  return (
    <>
      <main className="pp-page">
        <div className="pp-wrap">
          <header className="pp-head"><BlurText as="h1" text={c.title} delay={110} /><div className="pp-rule" />{c.intro && <p>{c.intro}</p>}</header>
          <section className="pp-split">
            <div className="pp-prose">{c.paragraphs.filter((p) => p.trim()).map((p, i) => <p key={i}>{p}</p>)}</div>
            {c.image && <img src={c.image} alt="The studio" loading="lazy" />}
          </section>
          {blocks.length > 0 && <section className="pp-trio">{blocks.map(([t, x]) => <div key={t} className="pp-block"><h3>{t}</h3><p>{x}</p></div>)}</section>}
          {c.team?.length > 0 && (
            <section><h2 className="pp-h2">The team</h2>
              <div className="pp-grid">{c.team.map((p) => (
                <SpotlightCard key={p.name} className="pp-person">
                  {p.image && <img src={p.image} alt={p.name} loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />}
                  <div className="pp-card-body"><h3>{p.name}</h3><span className="pp-tag">{p.role}</span><p>{p.bio}</p></div>
                </SpotlightCard>))}</div></section>)}
          <div className="pp-cta"><Link className="btn btn-ink" to="/gallery">See our work</Link><Link className="btn btn-line" to="/order">Start a commission</Link></div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
