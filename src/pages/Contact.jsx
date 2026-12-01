import { Link } from 'react-router-dom';
import BlurText from '../components/reactbits/BlurText';
import SiteFooter from '../components/SiteFooter';
import { SocialBubble } from '../components/Social';
import { useSiteContent, useStudioLinks } from '../content/useSiteContent';
import './public-pages.css';

export default function Contact() {
  const c = useSiteContent('contact');
  const s = useStudioLinks();
  const tel = (c.phone || '').replace(/[^\d+]/g, '');
  return (
    <>
      <main className="pp-page">
        <div className="pp-wrap">
          <header className="pp-head"><BlurText as="h1" text={c.title} delay={110} /><div className="pp-rule" />{c.intro && <p>{c.intro}</p>}</header>
          <section className="pp-contact">
            {c.email && <div className="pp-block"><h3>Email</h3><p><a href={`mailto:${c.email}`}>{c.email}</a></p></div>}
            {c.phone && <div className="pp-block"><h3>Phone</h3><p><a href={`tel:${tel}`}>{c.phone}</a></p></div>}
            {c.address && <div className="pp-block"><h3>Studio</h3><p>{c.address}</p>{c.mapUrl && <p><a href={c.mapUrl} target="_blank" rel="noreferrer">Open in Google Maps ↗</a></p>}</div>}
            {c.hours && <div className="pp-block"><h3>Hours</h3><p>{c.hours}</p></div>}
          </section>
          {c.note && <p className="pp-prose" style={{ textAlign: 'center' }}>{c.note}</p>}
          <div className="pp-socials">
            {s.whatsapp && <SocialBubble type="whatsapp" href={s.whatsapp} label="WhatsApp" />}
            {s.instagram && <SocialBubble type="instagram" href={s.instagram} label="Instagram" />}
            {s.facebook && <SocialBubble type="facebook" href={s.facebook} label="Facebook" />}
            {s.linkedin && <SocialBubble type="linkedin" href={s.linkedin} label="LinkedIn" />}
          </div>
          {s.youtube && <p style={{ textAlign: 'center' }}><a href={s.youtube} target="_blank" rel="noreferrer">YouTube ↗</a></p>}
          <div className="pp-cta"><Link className="btn btn-ink" to="/order">Start a commission</Link></div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
