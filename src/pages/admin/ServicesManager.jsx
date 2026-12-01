import { useState } from 'react';
import { supabase } from '../../services/supabase';
import { must } from '../../services/api';
import { SERVICE_CATEGORIES, CATEGORY_GROUPS } from '../order/data/categories';
import { Badge, Busy, Field, ImageField, Modal, useLoad, useToast } from '../../components/ui';

export default function ServicesManager() {
  const notify = useToast();
  const [edit, setEdit] = useState(null);
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('services').select('*').order('sort_order').order('title')), []);
  const act = async (fn, ok) => { try { await fn(); if (ok) notify(ok); reload(); } catch (e) { notify(e.message, 'error'); } };
  const importCatalogue = () => act(async () => {
    const rows = SERVICE_CATEGORIES.map((s, i) => ({ title: s.name, description: s.shortDesc, category: CATEGORY_GROUPS.find((g) => g.id === s.group)?.label || 'Services', wizard_category: s.id, sort_order: i + 1, is_enabled: true }));
    must(await supabase.from('services').insert(rows));
  }, 'Imported from the order form catalogue. Add images and prices as you like.');
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= data.length) return; const ids = data.map((x) => x.id); [ids[i], ids[j]] = [ids[j], ids[i]];
    act(async () => { await Promise.all(ids.map((id, n) => supabase.from('services').update({ sort_order: n + 1 }).eq('id', id).then(must))); }); };
  const cats = [...new Set((data || []).map((s) => s.category).filter(Boolean))];
  return (
    <>
      <div><p className="pt-eyebrow">Public website</p><h1>Services</h1><p className="pt-muted small">Changes appear on the public Services page immediately. Until you add services here, the page shows the built-in catalogue.</p></div>
      <Busy loading={loading} error={error}>
        <div className="pt-actions" style={{ justifyContent: 'flex-start' }}>
          <button className="pt-btn solid" onClick={() => setEdit({ is_enabled: true })}>+ Add service</button>
          {data?.length === 0 && <button className="pt-btn" onClick={importCatalogue}>Import the {SERVICE_CATEGORIES.length} services from the order form</button>}
        </div>
        <div className="pt-list">{data?.map((s, i) => (
          <div className="pt-cat-row" key={s.id}>
            {s.image_url ? <img src={s.image_url} alt="" /> : <div className="pt-cat-ph" />}
            <div><b>{s.title}</b> {!s.is_enabled && <Badge tone="grey">Disabled</Badge>}<div className="pt-muted small">{s.category || 'No category'}{s.price_text ? ` · ${s.price_text}` : ''}</div></div>
            <div className="pt-actions">
              <button className="pt-btn ghost sm" disabled={i === 0} onClick={() => move(i, -1)}>↑</button><button className="pt-btn ghost sm" disabled={i === data.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button className="pt-btn ghost sm" onClick={() => setEdit(s)}>Edit</button>
              <button className="pt-btn ghost sm" onClick={() => act(async () => must(await supabase.from('services').update({ is_enabled: !s.is_enabled }).eq('id', s.id)), s.is_enabled ? 'Disabled.' : 'Enabled.')}>{s.is_enabled ? 'Disable' : 'Enable'}</button>
              <button className="pt-btn danger sm" onClick={() => window.confirm(`Delete “${s.title}”?`) && act(async () => must(await supabase.from('services').delete().eq('id', s.id)), 'Deleted.')}>Delete</button>
            </div>
          </div>))}</div>
      </Busy>
      {edit && <ServiceForm s={edit} cats={cats} order={(data?.at(-1)?.sort_order || 0) + 1} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); reload(); }} />}
    </>
  );
}

function ServiceForm({ s, cats, order, onClose, onSaved }) {
  const notify = useToast();
  const [f, setF] = useState({ title: s.title || '', description: s.description || '', category: s.category || '', price_text: s.price_text || '', image_url: s.image_url || '', is_enabled: s.is_enabled ?? true });
  const save = async () => {
    if (!f.title.trim()) return notify('A title is required.', 'error');
    try {
      const row = { ...f, title: f.title.trim(), image_url: f.image_url || null, category: f.category || null, price_text: f.price_text || null };
      if (s.id) must(await supabase.from('services').update(row).eq('id', s.id)); else must(await supabase.from('services').insert({ ...row, sort_order: order }));
      notify('Service saved.'); onSaved();
    } catch (e) { notify(e.message, 'error'); }
  };
  return (
    <Modal title={s.id ? 'Edit service' : 'New service'} onClose={onClose}>
      <Field label="Title"><input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field>
      <Field label="Description"><textarea rows={4} value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} /></Field>
      <Field label="Service category"><input list="svc-cats" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /><datalist id="svc-cats">{cats.map((c) => <option key={c} value={c} />)}</datalist></Field>
      <Field label="Displayed price information" hint="Shown on the public page, e.g. “From ₹2,500”. Real quotes are still prepared per order."><input value={f.price_text} onChange={(e) => setF({ ...f, price_text: e.target.value })} /></Field>
      <ImageField label="Service image" value={f.image_url} onChange={(v) => setF({ ...f, image_url: v })} category="services" />
      <label className="pt-check"><input type="checkbox" checked={f.is_enabled} onChange={(e) => setF({ ...f, is_enabled: e.target.checked })} /><span>Enabled (visible on the Services page)</span></label>
      <button className="pt-btn solid" onClick={save}>Save service</button>
    </Modal>
  );
}
