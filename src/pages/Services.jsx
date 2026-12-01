import { Link } from 'react-router-dom';
import BlurText from '../components/reactbits/BlurText';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import SiteFooter from '../components/SiteFooter';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { useEffect, useState } from 'react';
import { CATEGORY_GROUPS, SERVICE_CATEGORIES } from './order/data/categories';
import './public-pages.css';

const CATALOGUE_IMG = Object.fromEntries(SERVICE_CATEGORIES.map((c) => [c.id, c.image]));

/** Services come from the admin-managed `services` table; until any exist, the order-wizard catalogue is shown. */
const fallback = () => SERVICE_CATEGORIES.map((s) => ({
  id: s.id, title: s.name, description: s.shortDesc, image_url: s.image, category: CATEGORY_GROUPS.find((g) => g.id === s.group)?.label || 'Services', tag: s.tag,
}));

export default function Services() {
  const [rows, setRows] = useState(fallback());
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.from('services').select('*').eq('is_enabled', true).order('sort_order').then(({ data }) => { if (data?.length) setRows(data); });
  }, []);
  const groups = rows.reduce((m, s) => { (m[s.category || 'Services'] ||= []).push(s); return m; }, {});
  return (
    <>
      <main className="pp-page">
        <div className="pp-wrap">
          <header className="pp-head"><BlurText as="h1" text="Services" delay={110} /><div className="pp-rule" /><p>Everything we create for you — from a single portrait to a full brand identity.</p></header>
          {Object.entries(groups).map(([g, list]) => (
            <section key={g}><h2 className="pp-h2">{g}</h2>
              <div className="pp-grid">{list.map((s) => (
                <SpotlightCard key={s.id} className="pp-card">
                  {(s.image_url || CATALOGUE_IMG[s.wizard_category]) && <img src={s.image_url || CATALOGUE_IMG[s.wizard_category]} alt={s.title} loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover' }} />}
                  <div className="pp-card-body">
                    {s.tag && <span className="pp-tag">{s.tag}</span>}
                    <h3>{s.title}</h3><p>{s.description}</p>
                    {s.price_text && <span className="pp-price">{s.price_text}</span>}
                    <Link className="btn btn-line btn-sm" to="/order">Order this</Link>
                  </div>
                </SpotlightCard>))}</div></section>))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
