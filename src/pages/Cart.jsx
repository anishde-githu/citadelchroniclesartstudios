import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BlurText from '../components/reactbits/BlurText';
import SiteFooter from '../components/SiteFooter';
import { notifyCartUpdated } from '../lib/cartStorage';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { resolveArtworkImages } from '../services/api';
import './public-pages.css';

/** Saved artworks (the “likes” from the Gallery). Likes are stored on this device. */
export default function Cart() {
  const [ids, setIds] = useState(() => { try { return JSON.parse(localStorage.getItem('likedImages') || '[]'); } catch { return []; } });
  const [works, setWorks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  useEffect(() => {
    let alive = true;
    async function load() {
      if (!isSupabaseConfigured || ids.length === 0) {
        setWorks([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      setLoadError('');
      const uuids = ids.filter((x) => /^[0-9a-f-]{36}$/.test(x));
      const legacy = ids.filter((x) => /^[\w-]+$/.test(x) && !/^[0-9a-f-]{36}$/.test(x));
      const conds = [uuids.length && `id.in.(${uuids.join(',')})`, legacy.length && `legacy_key.in.(${legacy.join(',')})`].filter(Boolean).join(',');
      try {
        const { data, error } = await supabase.from('artworks').select('*').eq('is_published', true).or(conds);
        if (error) throw new Error(error.message);
        const resolved = await resolveArtworkImages(data || []);
        if (alive) setWorks(resolved);
      } catch (error) {
        if (alive) setLoadError(error.message || 'Unable to load saved artworks.');
      } finally {
        if (alive) setLoading(false);
      }
    }
    load();
    return () => { alive = false; };
  }, [ids]);
  const remove = (w) => {
    const next = ids.filter((x) => x !== w.id && x !== w.legacy_key);
    setIds(next); localStorage.setItem('likedImages', JSON.stringify(next));
    notifyCartUpdated();
  };
  return (
    <>
      <main className="pp-page"><div className="pp-wrap">
        <header className="pp-head"><BlurText as="h1" text="Saved works" delay={110} /><div className="pp-rule" /><p>Pieces you’ve saved from the gallery. Mention them when you place a commission.</p></header>
        {loadError && <p className="pp-empty" role="alert">{loadError}</p>}
        {loading ? <p className="pp-empty">Loading…</p> : works.length === 0 ? (
          <div className="pp-empty"><p>You haven’t saved anything yet.</p><Link className="btn btn-ink" to="/gallery">Browse the gallery</Link></div>
        ) : (<>
          <div className="pp-grid">{works.map((w) => (
            <div className="pp-card" key={w.id}><img src={w.image_url} alt={w.title} />
              <div className="pp-card-body"><h3>{w.title}</h3>{w.artist_name && <p>{w.artist_name}</p>}<button className="btn btn-line btn-sm" onClick={() => remove(w)}>Remove</button></div></div>))}</div>
          <div className="pp-cta"><Link className="btn btn-ink" to="/order">Place an order</Link></div></>)}
      </div></main>
      <SiteFooter />
    </>
  );
}
