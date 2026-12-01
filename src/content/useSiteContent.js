import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { DEFAULTS, DEFAULT_NAV, STUDIO_LINKS_DEFAULT } from './defaults';

/**
 * Reads admin-managed content from the `site_content` table and merges it over the built-in defaults,
 * so the site looks exactly as before until something is published. Last-known content is cached in
 * localStorage so repeat visits don't flash the defaults. `?preview=1` shows an admin's unpublished drafts.
 */
export const isPreview = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('preview') === '1';
const mem = new Map();
const LS = 'cc-content-';
const readLS = (k) => { try { return JSON.parse(localStorage.getItem(LS + k) || 'null'); } catch { return null; } };
const writeLS = (k, v) => { try { localStorage.setItem(LS + k, JSON.stringify(v)); } catch { /* ignore */ } };

async function fetchContent(key) {
  if (isPreview()) {
    const d = await supabase.from('site_drafts').select('value').eq('key', key).maybeSingle();
    if (d.data?.value) return d.data.value;
  }
  const { data } = await supabase.from('site_content').select('value').eq('key', key).eq('is_published', true).maybeSingle();
  return data?.value || null;
}

export function useSiteContent(key) {
  const defaults = DEFAULTS[key];
  const preview = isPreview();
  const ck = preview ? `${key}:preview` : key;
  const [val, setVal] = useState(() => {
    const c = mem.has(ck) ? mem.get(ck) : preview ? null : readLS(key);
    return c ? { ...defaults, ...c } : defaults;
  });
  useEffect(() => {
    if (!isSupabaseConfigured || mem.has(ck)) return undefined;
    let alive = true;
    fetchContent(key).then((v) => {
      mem.set(ck, v || {});
      if (!preview) writeLS(key, v || null);
      if (alive && v) setVal({ ...defaults, ...v });
    }).catch(() => {});
    return () => { alive = false; };
  }, [key, ck, preview, defaults]);
  return val;
}

export function useStudioLinks() {
  const c = useSiteContent('contact');
  return { ...STUDIO_LINKS_DEFAULT, ...(c.social || {}) };
}

/** Public navigation: `nav_items` rows if the admin has set up a menu, otherwise the built-in menu. */
export function useNavItems() {
  const [items, setItems] = useState(() => readLS('nav') || DEFAULT_NAV);
  useEffect(() => {
    if (!isSupabaseConfigured) return undefined;
    let alive = true;
    supabase.from('nav_items').select('label,href,sort_order').eq('is_enabled', true).order('sort_order')
      .then(({ data }) => {
        if (!alive || !data || data.length === 0) return;
        setItems(data); writeLS('nav', data);
      });
    return () => { alive = false; };
  }, []);
  return items;
}
