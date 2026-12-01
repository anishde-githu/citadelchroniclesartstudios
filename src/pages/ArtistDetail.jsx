import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import { supabase } from '../services/supabase';
import { must, resolveArtworkImages } from '../services/api';
import './public-pages.css';

export default function ArtistDetail() {
  const { id } = useParams();
  const [state, setState] = useState({ loading: true });
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const artist = must(await supabase.from('artist_profiles').select('*').eq('user_id', id).eq('is_public', true).maybeSingle());
        if (!artist) {
          if (alive) setState({ loading: false, missing: true });
          return;
        }
        const works = must(await supabase.from('artworks').select('*').eq('artist_id', id).eq('is_published', true).order('created_at', { ascending: false }));
        const resolvedWorks = await resolveArtworkImages(works);
        if (alive) setState({ loading: false, artist, works: resolvedWorks });
      } catch (error) {
        if (alive) setState({ loading: false, error: error.message || 'Unable to load this artist profile.' });
      }
    })();
    return () => { alive = false; };
  }, [id]);
  const { loading, missing, artist, works = [], error } = state;
  return (
    <>
      <main className="pp-page"><div className="pp-wrap">
        {loading && <p className="pp-empty">Loading…</p>}
        {error && <p className="pp-empty" role="alert">{error}</p>}
        {missing && <div className="pp-empty"><p>This artist profile isn’t available.</p><Link className="btn btn-line" to="/artists">All artists</Link></div>}
        {artist && (<>
          <section className="pp-split">
            {artist.photo_url && <img src={artist.photo_url} alt={artist.display_name} />}
            <div className="pp-prose"><h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 500, fontSize: '3rem', margin: 0 }}>{artist.display_name}</h1>
              {artist.specialities?.length > 0 && <span className="pp-tag">{artist.specialities.join(' · ')}</span>}
              {artist.bio && <p style={{ fontFamily: 'inherit', fontSize: '1.05rem' }}>{artist.bio}</p>}
              <div className="pp-cta" style={{ justifyContent: 'flex-start' }}><Link className="btn btn-ink" to="/order">Commission {artist.display_name.split(' ')[0]}</Link></div></div>
          </section>
          <section><h2 className="pp-h2">Portfolio</h2>
            {works.length === 0 ? <p className="pp-empty">No published works yet.</p> : (
              <div className="pp-grid">{works.map((w) => <a key={w.id} className="pp-card" href={w.image_url} target="_blank" rel="noreferrer"><img src={w.image_url} alt={w.title} loading="lazy" /><div className="pp-card-body"><h3>{w.title}</h3>{w.medium && <p>{w.medium}</p>}</div></a>)}</div>)}
          </section></>)}
      </div></main>
      <SiteFooter />
    </>
  );
}
