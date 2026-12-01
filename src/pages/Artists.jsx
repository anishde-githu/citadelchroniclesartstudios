import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BlurText from '../components/reactbits/BlurText';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import SiteFooter from '../components/SiteFooter';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { useSiteContent } from '../content/useSiteContent';
import './public-pages.css';

export default function Artists() {
  const about = useSiteContent('about');
  const [rows, setRows] = useState(null);
  useEffect(() => {
    if (!isSupabaseConfigured) { setRows([]); return; }
    supabase.from('artist_profiles').select('*').eq('is_public', true).order('is_featured', { ascending: false }).order('sort_order').order('display_name')
      .then(({ data }) => setRows(data || []));
  }, []);
  const list = rows && rows.length ? rows : null;
  return (
    <>
      <main className="pp-page">
        <div className="pp-wrap">
          <header className="pp-head"><BlurText as="h1" text="Artists" delay={110} /><div className="pp-rule" /><p>The people behind the work.</p></header>
          {rows === null && <p className="pp-empty">Loading…</p>}
          {list && <div className="pp-grid">{list.map((a) => (
            <Link key={a.user_id} to={`/artists/${a.user_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <SpotlightCard className="pp-person">
                {a.photo_url ? <img src={a.photo_url} alt={a.display_name} loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} /> : <div className="pp-card" style={{ aspectRatio: '1', background: 'var(--c-sand)' }} />}
                <div className="pp-card-body">{a.is_featured && <span className="pp-tag">Featured</span>}<h3>{a.display_name}</h3>
                  {a.specialities?.length > 0 && <span className="pp-tag">{a.specialities.join(' · ')}</span>}
                  <p>{(a.bio || '').slice(0, 160)}{(a.bio || '').length > 160 ? '…' : ''}</p></div>
              </SpotlightCard>
            </Link>))}</div>}
          {rows && !list && about.team?.length > 0 && (
            <div className="pp-grid">{about.team.map((p) => (
              <SpotlightCard key={p.name} className="pp-person">
                {p.image && <img src={p.image} alt={p.name} loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'cover' }} />}
                <div className="pp-card-body"><h3>{p.name}</h3><span className="pp-tag">{p.role}</span><p>{p.bio}</p></div>
              </SpotlightCard>))}</div>)}
          <div className="pp-cta"><Link className="btn btn-ink" to="/login?mode=register&as=artist">Apply as an artist</Link><Link className="btn btn-line" to="/order">Commission an artist</Link></div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
