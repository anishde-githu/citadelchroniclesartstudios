import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ChromaGrid from '../../components/reactbits/ChromaGrid';
import BlurText from '../../components/reactbits/BlurText';
import ShinyText from '../../components/reactbits/ShinyText';
import ScrollVelocity from '../../components/reactbits/ScrollVelocity';
import Masonry from '../../components/Masonry';
import DomeGallery from '../../components/DomeGallery';
import { notifyCartUpdated } from '../../lib/cartStorage';
import './gallery-dynamic.css';

const fmt = (d) => (d ? new Date(d).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }) : '');
const BORDERS = ['#c9a24d', '#121212', '#8f6a1c'];
const GRADS = ['linear-gradient(165deg,#ffffff,#f6efdd)', 'linear-gradient(165deg,#ffffff,#efefef)', 'linear-gradient(165deg,#ffffff,#f3e6c3)'];

/** Load natural aspect ratios so the Masonry layout matches each image. Resolves once all load (or after 4s). */
function useRatios(list) {
  const [ratios, setRatios] = useState(null);
  const key = list.map((a) => a.id).join(',');
  useEffect(() => {
    let alive = true;
    setRatios(null);
    const out = {};
    const jobs = list.map((a) => new Promise((res) => {
      const im = new Image();
      im.onload = () => { out[a.id] = im.naturalHeight / im.naturalWidth || 1.25; res(); };
      im.onerror = () => { out[a.id] = 1.25; res(); };
      im.src = a.image_url;
    }));
    const t = new Promise((r) => setTimeout(r, 4000));
    Promise.race([Promise.all(jobs), t]).then(() => alive && setRatios({ ...out }));
    return () => { alive = false; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return ratios;
}

function Works({ list, onOpen }) {
  const ratios = useRatios(list);
  if (!ratios) return <p className="gx-muted" style={{ textAlign: 'center', padding: '40px 0' }}>Loading artworks…</p>;
  const items = list.map((a) => ({ id: a.id, img: a.image_url, url: '#', height: Math.round(600 * Math.min(Math.max(ratios[a.id] || 1.25, 0.7), 1.7)) }));
  return <div className="gx-masonry"><Masonry items={items} ease="power3.out" duration={0.6} stagger={0.05} animateFrom="bottom" scaleOnHover hoverScale={0.96} blurToFocus onItemClick={(it) => onOpen(list.find((a) => a.id === it.id), list)} /></div>;
}

export default function GalleryDynamic({ categories, artworks, collections, links }) {
  const [params, setParams] = useSearchParams();
  const [light, setLight] = useState(null);
  const [liked, setLiked] = useState(() => { try { return JSON.parse(localStorage.getItem('likedImages') || '[]'); } catch { return []; } });
  const go = (o) => { setParams(o); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  const view = ['collections', 'all', 'explore'].includes(params.get('view')) ? params.get('view') : 'forms';
  const catSlug = params.get('cat');
  const colId = params.get('col');

  // old likes were stored by the legacy id (e.g. "paintings-2"); map them to the new artwork ids once
  useEffect(() => {
    const byLegacy = Object.fromEntries(artworks.filter((a) => a.legacy_key).map((a) => [a.legacy_key, a.id]));
    setLiked((l) => { const n = [...new Set(l.map((x) => byLegacy[x] || x))]; return n.length === l.length && n.every((x, i) => x === l[i]) ? l : n; });
  }, [artworks]);
  useEffect(() => {
    localStorage.setItem('likedImages', JSON.stringify(liked));
    notifyCartUpdated();
  }, [liked]);
  const toggleLike = (id) => setLiked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const byId = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c])), [categories]);
  const inCat = (c) => { const ids = new Set([c.id, ...categories.filter((x) => x.parent_id === c.id).map((x) => x.id)]); return artworks.filter((a) => ids.has(a.category_id)); };
  const top = categories.filter((c) => !c.parent_id).map((c) => ({ ...c, items: inCat(c) })).filter((c) => c.items.length > 0);
  const groups = top.reduce((m, c) => { (m[c.group_name || 'More'] ||= []).push(c); return m; }, {});
  const colItems = (id) => links.filter((l) => l.collection_id === id).sort((a, b) => a.sort_order - b.sort_order).map((l) => artworks.find((a) => a.id === l.artwork_id)).filter(Boolean);
  const liveCollections = collections.map((c) => ({ ...c, items: colItems(c.id) })).filter((c) => c.items.length > 0);
  const featured = artworks.filter((a) => a.is_featured).slice(0, 12);
  const recent = artworks.slice(0, 12);

  const activeCat = catSlug ? categories.find((c) => c.slug === catSlug) : null;
  const activeCol = colId ? liveCollections.find((c) => c.id === colId) : null;

  useEffect(() => {
    if (!light) return undefined;
    const h = (e) => { if (e.key === 'Escape') setLight(null); };
    window.addEventListener('keydown', h);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [light]);

  const tile = (c, i, hrefKey) => ({
    image: c.cover_url || c.items[0].image_url, title: c.name || c.title,
    subtitle: c.description || `${c.items.length} work${c.items.length === 1 ? '' : 's'}`,
    handle: `${c.items.length} work${c.items.length === 1 ? '' : 's'}`,
    borderColor: BORDERS[i % 3], gradient: GRADS[i % 3], key: hrefKey,
  });

  const header = (title, sub, eyebrow = 'Citadel Chronicles') => (
    <header className="gx-head">
      <ShinyText text={eyebrow} className="gx-eyebrow" />
      <BlurText as="h1" text={title} delay={110} className="gx-title" />
      <div className="gx-rule" />
      {sub && <p className="gx-sub">{sub}</p>}
    </header>
  );

  let body;
  if (activeCat || activeCol) {
    const src = activeCat || activeCol;
    const list = activeCat ? inCat(activeCat) : activeCol.items;
    const subs = activeCat ? categories.filter((c) => c.parent_id === activeCat.id) : [];
    body = (
      <>
        <button className="gx-back" onClick={() => go(activeCol ? { view: 'collections' } : {})}>← {activeCol ? 'All collections' : 'All art forms'}</button>
        {header(src.name || src.title, src.description, activeCat ? activeCat.group_name || 'Art form' : 'Collection')}
        {subs.length > 0 && <div className="gx-chips">{subs.map((s) => <button key={s.id} onClick={() => go({ cat: s.slug })}>{s.name}</button>)}</div>}
        {list.length ? <Works list={list} onOpen={(a, l) => setLight({ a, list: l })} /> : <p className="gx-muted" style={{ textAlign: 'center' }}>Nothing here yet.</p>}
      </>
    );
  } else if (view === 'collections') {
    body = (
      <>
        {header('Collections', 'Curated series from the studio.')}
        {liveCollections.length === 0 ? <p className="gx-muted" style={{ textAlign: 'center' }}>No collections are published yet.</p> : (
          <div className="gx-chroma"><ChromaGrid columns={3} radius={320} items={liveCollections.map((c, i) => tile(c, i, c.id))} onItemClick={(it) => go({ col: it.key })} /></div>)}
      </>
    );
  } else if (view === 'all') {
    body = (<>{header('All works', `${artworks.length} artworks`)}<Works list={artworks} onOpen={(a, l) => setLight({ a, list: l })} /></>);
  } else if (view === 'explore') {
    body = (
      <>
        {header('Explore', 'Drag to turn the dome. Tap an image to enlarge it.')}
        <div className="gx-dome"><DomeGallery images={artworks.slice(0, 60).map((a) => ({ src: a.image_url, alt: a.title }))} fit={0.8} minRadius={600} maxVerticalRotationDeg={0} segments={34} dragDampening={2} overlayBlurColor="#ffffff" grayscale /></div>
      </>
    );
  } else {
    body = (
      <>
        {header('Gallery', 'Explore our work by art form.')}
        {top.length > 0 && <ScrollVelocity rows={[{ text: top.slice(0, 6).map((c) => c.name).join('  ·  '), direction: 1, speed: 60 }]} />}
        {Object.entries(groups).map(([g, list]) => (
          <section key={g} className="gx-section"><h2>{g}</h2>
            <div className="gx-chroma"><ChromaGrid columns={4} radius={300} items={list.map((c, i) => tile(c, i, c.slug))} onItemClick={(it) => go({ cat: it.key })} /></div></section>))}
        {featured.length > 0 && <section className="gx-section"><h2>Featured</h2><Works list={featured} onOpen={(a, l) => setLight({ a, list: l })} /></section>}
        {recent.length > 0 && <section className="gx-section"><h2>Recently added</h2><Works list={recent} onOpen={(a, l) => setLight({ a, list: l })} /></section>}
      </>
    );
  }

  return (
    <main className="gx-page">
      {!activeCat && !activeCol && (
        <div className="gx-bar">
          <div className="gx-tabs">
            {[['forms', 'Art forms'], ['collections', 'Collections'], ['all', 'All works'], ['explore', 'Explore']].map(([k, l]) =>
              <button key={k} className={view === k ? 'on' : ''} onClick={() => go(k === 'forms' ? {} : { view: k })}>{l}</button>)}
          </div>
          <div className="gx-actions">
            <Link to="/cart" className="gx-pill">Saved <span>{liked.length}</span></Link>
            <Link to="/order" className="gx-pill solid">Place order</Link>
          </div>
        </div>)}
      {body}

      {light && (() => {
        const { a, list } = light; const i = Math.max(list.indexOf(a), 0);
        const step = (d) => setLight({ ...light, a: list[(i + d + list.length) % list.length] });
        return (
          <div className="gx-light" onClick={(e) => e.target === e.currentTarget && setLight(null)} role="dialog" aria-modal="true" aria-label={a.title}>
            <button className="gx-close" onClick={() => setLight(null)} aria-label="Close">×</button>
            <button className="gx-nav l" onClick={() => step(-1)} aria-label="Previous">‹</button>
            <figure>
              <img src={a.image_url} alt={a.title} />
              <figcaption>
                <h3>{a.title}</h3>
                <p className="gx-meta">{[a.artist_name, byId[a.category_id]?.name, a.medium, a.dimensions, fmt(a.created_on)].filter(Boolean).join(' · ')}</p>
                {a.description && <p>{a.description}</p>}
                <div className="gx-light-actions">
                  <button className={`gx-pill ${liked.includes(a.id) ? 'solid' : ''}`} onClick={() => toggleLike(a.id)}>{liked.includes(a.id) ? '♥ Saved' : '♡ Save'}</button>
                  <Link to="/order" className="gx-pill">Commission something like this</Link>
                </div>
              </figcaption>
            </figure>
            <button className="gx-nav r" onClick={() => step(1)} aria-label="Next">›</button>
          </div>);
      })()}
    </main>
  );
}
