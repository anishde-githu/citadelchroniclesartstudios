import { useEffect, useState } from 'react';
import DomeGallery from '../components/DomeGallery';
import GalleryDynamic from './gallery/GalleryDynamic';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { resolveArtworkImages } from '../services/api';

/** Original 3D dome — kept as the fallback while the managed gallery has no published content. */
const LegacyDome = () => (
  <main className="gallery-page">
    <section className="gallery-dome">
      <DomeGallery
        fit={0.8}
        minRadius={600}
        maxVerticalRotationDeg={0}
        segments={34}
        dragDampening={2}
        overlayBlurColor="#ffffff"
        grayscale
      />

      <div className="gallery-hint">
        <h1>Gallery</h1>
        <p>Drag to explore. Tap an image to enlarge it.</p>
      </div>
    </section>
  </main>
);

/**
 * Unified Gallery (art forms + collections).
 * Content comes from the database and updates instantly when the administrator publishes.
 */
const Gallery = () => {
  const [state, setState] = useState(isSupabaseConfigured ? { status: 'loading' } : { status: 'legacy' });

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let alive = true;
    (async () => {
      try {
        const [c, a, col, links, ap] = await Promise.all([
          supabase.from('gallery_categories').select('*').eq('is_published', true).order('sort_order'),
          supabase.from('artworks').select('*').eq('is_published', true).order('created_at', { ascending: false }),
          supabase.from('collections').select('*').eq('is_published', true).order('sort_order'),
          supabase.from('collection_artworks').select('*').order('sort_order'),
          supabase.from('artist_profiles').select('user_id,display_name').eq('is_public', true),
        ]);
        const err = c.error || a.error || col.error || links.error;
        if (err) throw err;
        if (!alive) return;
        if (!a.data.length) setState({ status: 'legacy' });
        else setState({ status: 'ready', categories: c.data, artworks: await resolveArtworkImages(a.data), collections: col.data, links: links.data, artists: ap.data || [] });
      } catch (error) {
        console.error('Unable to load managed gallery:', error);
        if (alive) setState({ status: 'legacy' });
      }
    })();
    return () => { alive = false; };
  }, []);

  if (state.status === 'loading') return <main className="gx-page"><p className="gx-muted" style={{ paddingTop: 160, textAlign: 'center' }}>Loading the gallery…</p></main>;
  if (state.status === 'legacy') return <LegacyDome />;
  return <GalleryDynamic {...state} />;
};

export default Gallery;
