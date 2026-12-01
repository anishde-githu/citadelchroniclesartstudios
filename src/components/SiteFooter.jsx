import { Link } from 'react-router-dom';
import { SocialBubble } from './Social';
import BrandLogo from './BrandLogo';
import { useSiteContent, useStudioLinks } from '../content/useSiteContent';

const isExternal = (h) => /^https?:\/\//.test(h);

export default function SiteFooter() {
  const f = useSiteContent('footer');
  const s = useStudioLinks();
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-brand">
          <BrandLogo className="brand-logo--footer" />
          <p>{f.description}</p>
          <div className="site-footer-actions">
            <Link className="btn btn-gold" to={f.ctaHref || '/order'}>{f.ctaLabel}</Link>
            {s.whatsapp && <a className="btn btn-line" href={s.whatsapp} target="_blank" rel="noreferrer">{f.messageLabel}</a>}
          </div>
          <div className="site-footer-socials">
            {s.whatsapp && <SocialBubble type="whatsapp" href={s.whatsapp} label="WhatsApp" />}
            {s.instagram && <SocialBubble type="instagram" href={s.instagram} label="Instagram" />}
            {s.facebook && <SocialBubble type="facebook" href={s.facebook} label="Facebook" />}
            {s.linkedin && <SocialBubble type="linkedin" href={s.linkedin} label="LinkedIn" />}
          </div>
        </div>
        {f.columns.map((col) => (
          <div className="site-footer-col" key={col.title}>
            <h4>{col.title}</h4>
            {col.links.map((l) => (isExternal(l.href)
              ? <a key={l.label + l.href} href={l.href} target="_blank" rel="noreferrer">{l.label}</a>
              : <Link key={l.label + l.href} to={l.href}>{l.label}</Link>))}
          </div>))}
      </div>
      <div className="site-footer-bottom">
        <p>© {new Date().getFullYear()} {f.copyright}</p>
        <span>{f.location}</span>
      </div>
    </footer>
  );
}
