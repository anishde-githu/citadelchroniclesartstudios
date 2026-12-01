import { useEffect, useState } from 'react';
import { supabase } from '../../services/supabase';
import { must } from '../../services/api';
import { DEFAULTS, DEFAULT_NAV, HOME_SECTIONS } from '../../content/defaults';
import { Badge, Busy, Field, ImageField, ListEditor, StringList, useLoad, useToast } from '../../components/ui';

const TABS = [['home', 'Homepage', '/'], ['about', 'About page', '/about'], ['contact', 'Contact page', '/contact'], ['footer', 'Footer', '/'], ['nav', 'Navigation']];

export default function ContentManager() {
  const [tab, setTab] = useState('home');
  return (
    <>
      <div><p className="pt-eyebrow">Public website</p><h1>Website Content</h1>
        <p className="pt-muted small" style={{ maxWidth: 640 }}>Edit a section, <b>Save draft</b>, check it with <b>Preview</b>, then <b>Publish</b>. Until you publish, visitors keep seeing the current version. Nothing here needs a redeploy.</p></div>
      <div className="pt-tabs">{TABS.map(([k, l]) => <button key={k} className={`pt-tab ${tab === k ? 'active' : ''}`} onClick={() => setTab(k)}>{l}</button>)}</div>
      {tab === 'nav' ? <NavManager /> : <DocShell key={tab} k={tab} path={TABS.find((t) => t[0] === tab)[2]}>{(doc, set) => FORMS[tab](doc, set)}</DocShell>}
    </>
  );
}

/* ---------- draft / publish / preview wrapper ---------- */
function DocShell({ k, path, children }) {
  const notify = useToast();
  const [doc, setDoc] = useState(null);
  const [dirty, setDirty] = useState(false);
  const { data, loading, error, reload } = useLoad(async () => {
    const pub = must(await supabase.from('site_content').select('*').eq('key', k).maybeSingle());
    const draft = must(await supabase.from('site_drafts').select('*').eq('key', k).maybeSingle());
    return { pub, draft };
  }, [k]);
  useEffect(() => { if (data) { setDoc({ ...DEFAULTS[k], ...(data.draft?.value || data.pub?.value || {}) }); setDirty(false); } }, [data, k]);
  const set = (patch) => { setDoc((d) => ({ ...d, ...patch })); setDirty(true); };

  const saveDraft = async () => { must(await supabase.from('site_drafts').upsert({ key: k, value: doc, updated_at: new Date().toISOString() })); setDirty(false); };
  const run = (fn, ok) => async () => { try { await fn(); notify(ok); reload(); } catch (e) { notify(e.message, 'error'); } };
  const publish = run(async () => {
    must(await supabase.from('site_content').upsert({ key: k, value: doc, is_published: true, updated_at: new Date().toISOString() }));
    must(await supabase.from('site_drafts').delete().eq('key', k)); setDirty(false);
  }, 'Published — the live site is updated.');
  const unpublish = () => window.confirm('Unpublish? The site will go back to its built-in default content for this section.') && run(async () => {
    must(await supabase.from('site_content').update({ is_published: false }).eq('key', k));
  }, 'Unpublished — the site shows the built-in defaults.')();
  const reset = () => window.confirm('Delete all saved content for this section and return to the built-in defaults?') && run(async () => {
    must(await supabase.from('site_content').delete().eq('key', k)); must(await supabase.from('site_drafts').delete().eq('key', k));
  }, 'Reset to defaults.')();
  const preview = async () => { try { await saveDraft(); window.open(`${path}${path.includes('?') ? '&' : '?'}preview=1`, '_blank', 'noopener'); } catch (e) { notify(e.message, 'error'); } };

  const live = data?.pub?.is_published;
  return (
    <Busy loading={loading} error={error}>
      {doc && <>
        <div className="pt-card pt-sticky">
          <div className="pt-row">
            <div>{live ? <Badge tone="green">Published</Badge> : <Badge tone="grey">Using built-in defaults</Badge>} {(data.draft || dirty) && <Badge>Unpublished changes</Badge>}</div>
            <div className="pt-actions">
              <button className="pt-btn ghost sm" onClick={run(saveDraft, 'Draft saved.')}>Save draft</button>
              <button className="pt-btn ghost sm" onClick={preview}>Preview ↗</button>
              <button className="pt-btn solid sm" onClick={publish}>Publish</button>
              {live && <button className="pt-btn ghost sm" onClick={unpublish}>Unpublish</button>}
              <button className="pt-btn danger sm" onClick={reset}>Reset</button>
            </div>
          </div>
        </div>
        {children(doc, set)}
      </>}
    </Busy>
  );
}

/* ---------- tiny form helpers ---------- */
const T = ({ label, value, onChange, area, rows = 3, hint, type = 'text' }) => (
  <Field label={label} hint={hint}>{area
    ? <textarea rows={rows} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />
    : <input type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)} />}</Field>);
const Group = ({ title, children, open }) => <details className="pt-card" open={open}><summary style={{ cursor: 'pointer', fontFamily: 'var(--font-display)', fontSize: '1.35rem' }}>{title}</summary><div style={{ display: 'grid', gap: 14, paddingTop: 14 }}>{children}</div></details>;
const obj = (doc, set, key) => [doc[key] || {}, (p) => set({ [key]: { ...(doc[key] || {}), ...p } })];
const uid = () => Math.random().toString(36).slice(2, 9);

const personFields = (p, up) => (<>
  <T label="Name" value={p.name} onChange={(v) => up({ name: v })} /><T label="Role" value={p.role} onChange={(v) => up({ role: v })} />
  <ImageField label="Photo" value={p.image} onChange={(v) => up({ image: v })} category="team" />
  <T label="Biography" area rows={4} value={p.bio} onChange={(v) => up({ bio: v })} /><T label="WhatsApp link" value={p.whatsapp} onChange={(v) => up({ whatsapp: v })} /></>);

const FORMS = {
  home: (doc, set) => {
    const [hero, upHero] = obj(doc, set, 'hero'); const [ann, upAnn] = obj(doc, set, 'announcement'); const [about, upAbout] = obj(doc, set, 'about');
    const [wh, upWh] = obj(doc, set, 'worksHeading'); const [wb, upWb] = obj(doc, set, 'worksButton'); const [ch, upCh] = obj(doc, set, 'collectionsHeading');
    const [th, upTh] = obj(doc, set, 'teamHeading'); const [ph, upPh] = obj(doc, set, 'pillarsHeading'); const [map, upMap] = obj(doc, set, 'map');
    const custom = doc.custom || [];
    const all = [...HOME_SECTIONS, ...custom.map((c) => [`custom:${c.id}`, `Custom: ${c.title || 'Untitled'}`])];
    const order = [...doc.order.filter((x) => all.some(([k]) => k === x)), ...all.map(([k]) => k).filter((k) => !doc.order.includes(k))];
    const name = Object.fromEntries(all);
    const move = (i, d) => { const j = i + d; if (j < 0 || j >= order.length) return; const n = [...order]; [n[i], n[j]] = [n[j], n[i]]; set({ order: n }); };
    const toggle = (k) => set({ hidden: doc.hidden.includes(k) ? doc.hidden.filter((x) => x !== k) : [...doc.hidden, k] });
    return (<>
      <Group title="Sections — order & visibility" open>
        <div className="pt-list">{order.map((k, i) => (
          <div className="pt-item" key={k}><span><b>{name[k]}</b> {doc.hidden.includes(k) && <Badge tone="grey">Hidden</Badge>}</span>
            <span className="pt-actions"><button className="pt-btn ghost sm" onClick={() => move(i, -1)}>↑</button><button className="pt-btn ghost sm" onClick={() => move(i, 1)}>↓</button>
              <button className="pt-btn ghost sm" onClick={() => toggle(k)}>{doc.hidden.includes(k) ? 'Show' : 'Hide'}</button></span></div>))}</div>
        <p className="pt-muted small">“Featured artworks” and “Featured artists” are filled automatically from items you mark as featured in Gallery & Collections and Artists.</p>
      </Group>
      <Group title="Announcement bar"><T label="Text (leave empty for none)" value={ann.text} onChange={(v) => upAnn({ text: v })} /><T label="Link (optional)" value={ann.link} onChange={(v) => upAnn({ link: v })} /></Group>
      <Group title="Hero">
        <T label="Small heading" value={hero.kicker} onChange={(v) => upHero({ kicker: v })} /><T label="Title" value={hero.title} onChange={(v) => upHero({ title: v })} />
        <T label="Description" area value={hero.subtitle} onChange={(v) => upHero({ subtitle: v })} />
        <div className="pt-two"><T label="Button 1 label" value={hero.primaryLabel} onChange={(v) => upHero({ primaryLabel: v })} /><T label="Button 1 link" value={hero.primaryHref} onChange={(v) => upHero({ primaryHref: v })} />
          <T label="Button 2 label" value={hero.secondaryLabel} onChange={(v) => upHero({ secondaryLabel: v })} /><T label="Button 2 link" value={hero.secondaryHref} onChange={(v) => upHero({ secondaryHref: v })} /></div>
      </Group>
      <Group title="Scrolling text"><ListEditor label="Rows" items={doc.marquee} onChange={(v) => set({ marquee: v })} newItem={{ text: '', direction: 1, speed: 60 }} titleOf={(r) => r.text || 'Row'}
        render={(r, up) => <><T label="Text" value={r.text} onChange={(v) => up({ text: v })} /><Field label="Direction"><select value={r.direction} onChange={(e) => up({ direction: Number(e.target.value) })}><option value={1}>Left</option><option value={-1}>Right</option></select></Field><T label="Speed" type="number" value={r.speed} onChange={(v) => up({ speed: Number(v) })} /></>} /></Group>
      <Group title="About the studio (homepage)">
        <ImageField label="Logo / image" value={about.logo} onChange={(v) => upAbout({ logo: v })} category="home" /><T label="Tagline" value={about.tagline} onChange={(v) => upAbout({ tagline: v })} />
        <StringList label="Paragraphs (first is the large lead-in)" items={about.paragraphs || []} onChange={(v) => upAbout({ paragraphs: v })} />
        <div className="pt-two"><T label="Button 1 label" value={about.primaryLabel} onChange={(v) => upAbout({ primaryLabel: v })} /><T label="Button 1 link" value={about.primaryHref} onChange={(v) => upAbout({ primaryHref: v })} />
          <T label="Button 2 label" value={about.secondaryLabel} onChange={(v) => upAbout({ secondaryLabel: v })} /><T label="Button 2 link" value={about.secondaryHref} onChange={(v) => upAbout({ secondaryHref: v })} /></div>
      </Group>
      <Group title="Selected works (scrolling stack)">
        <T label="Heading" value={wh.title} onChange={(v) => upWh({ title: v })} /><T label="Sub-heading" value={wh.sub} onChange={(v) => upWh({ sub: v })} />
        <div className="pt-two"><T label="Button label" value={wb.label} onChange={(v) => upWb({ label: v })} /><T label="Button link" value={wb.href} onChange={(v) => upWb({ href: v })} /></div>
        <ListEditor label="Works" items={doc.works} onChange={(v) => set({ works: v })} newItem={{ title: 'New work', subtitle: '', description: '', image: '' }} titleOf={(w) => w.title}
          render={(w, up) => <><T label="Title" value={w.title} onChange={(v) => up({ title: v })} /><T label="Subtitle" value={w.subtitle} onChange={(v) => up({ subtitle: v })} /><T label="Description" area rows={4} value={w.description} onChange={(v) => up({ description: v })} /><ImageField label="Image" value={w.image} onChange={(v) => up({ image: v })} category="home" /></>} />
      </Group>
      <Group title="Collection tiles">
        <T label="Heading" value={ch.title} onChange={(v) => upCh({ title: v })} /><T label="Sub-heading" value={ch.sub} onChange={(v) => upCh({ sub: v })} />
        <ListEditor label="Tiles" items={doc.collectionTiles} onChange={(v) => set({ collectionTiles: v })} newItem={{ title: 'New tile', subtitle: '', handle: 'Browse', url: '/gallery', image: '', borderColor: '#c9a24d', gradient: 'linear-gradient(165deg, #ffffff, #f6efdd)' }} titleOf={(t) => t.title}
          render={(t, up) => <><T label="Title" value={t.title} onChange={(v) => up({ title: v })} /><T label="Subtitle" value={t.subtitle} onChange={(v) => up({ subtitle: v })} /><T label="Small label" value={t.handle} onChange={(v) => up({ handle: v })} /><T label="Link" value={t.url} onChange={(v) => up({ url: v })} hint="e.g. /gallery, /gallery?view=collections, /order" /><ImageField label="Image" value={t.image} onChange={(v) => up({ image: v })} category="home" /></>} />
      </Group>
      <Group title="Team"><T label="Heading" value={th.title} onChange={(v) => upTh({ title: v })} />
        <ListEditor label="Members" items={doc.team} onChange={(v) => set({ team: v })} newItem={{ name: 'New member', role: '', image: '', bio: '', whatsapp: '' }} titleOf={(p) => p.name} render={personFields} /></Group>
      <Group title="Pillars"><T label="Heading" value={ph.title} onChange={(v) => upPh({ title: v })} /><T label="Sub-heading" value={ph.sub} onChange={(v) => upPh({ sub: v })} />
        <ListEditor label="Pillars" items={doc.pillars} onChange={(v) => set({ pillars: v })} newItem={{ icon: 'sparkles', title: 'New pillar', text: '' }} titleOf={(p) => p.title}
          render={(p, up) => <><Field label="Icon"><select value={p.icon} onChange={(e) => up({ icon: e.target.value })}><option value="palette">Palette</option><option value="camera">Camera</option><option value="sparkles">Sparkles</option><option value="book">Book</option></select></Field><T label="Title" value={p.title} onChange={(v) => up({ title: v })} /><T label="Text" area value={p.text} onChange={(v) => up({ text: v })} /></>} /></Group>
      <Group title="Location card"><ImageField label="Image" value={map.image} onChange={(v) => upMap({ image: v })} category="home" /><T label="Label" value={map.label} onChange={(v) => upMap({ label: v })} /><T label="Maps link" value={map.url} onChange={(v) => upMap({ url: v })} /><T label="Link text" value={map.cta} onChange={(v) => upMap({ cta: v })} /></Group>
      <Group title="Custom sections (add your own)"><ListEditor label="Sections" items={custom} onChange={(v) => set({ custom: v, order: [...doc.order, ...v.filter((c) => !doc.order.includes(`custom:${c.id}`)).map((c) => `custom:${c.id}`)] })}
        newItem={() => ({ id: uid(), title: 'New section', text: '', image: '', buttonLabel: '', buttonHref: '' })} titleOf={(c) => c.title}
        render={(c, up) => <><T label="Title" value={c.title} onChange={(v) => up({ title: v })} /><T label="Text" area rows={4} value={c.text} onChange={(v) => up({ text: v })} /><ImageField label="Image (optional)" value={c.image} onChange={(v) => up({ image: v })} category="home" />
          <div className="pt-two"><T label="Button label" value={c.buttonLabel} onChange={(v) => up({ buttonLabel: v })} /><T label="Button link" value={c.buttonHref} onChange={(v) => up({ buttonHref: v })} /></div></>} /></Group>
    </>);
  },

  about: (doc, set) => (<>
    <Group title="Page" open><T label="Title" value={doc.title} onChange={(v) => set({ title: v })} /><T label="Intro line" value={doc.intro} onChange={(v) => set({ intro: v })} />
      <ImageField label="Studio image" value={doc.image} onChange={(v) => set({ image: v })} category="about" />
      <StringList label="Studio introduction (paragraphs)" items={doc.paragraphs} onChange={(v) => set({ paragraphs: v })} /></Group>
    <Group title="Mission, vision & history" open><T label="Mission" area rows={4} value={doc.mission} onChange={(v) => set({ mission: v })} /><T label="Vision" area rows={4} value={doc.vision} onChange={(v) => set({ vision: v })} /><T label="Studio history" area rows={6} value={doc.history} onChange={(v) => set({ history: v })} hint="Sections left empty are hidden on the page." /></Group>
    <Group title="Team" open><ListEditor label="Members" items={doc.team} onChange={(v) => set({ team: v })} newItem={{ name: 'New member', role: '', image: '', bio: '', whatsapp: '' }} titleOf={(p) => p.name} render={personFields} /></Group></>),

  contact: (doc, set) => { const [soc, upSoc] = obj(doc, set, 'social'); return (<>
    <Group title="Page text" open><T label="Title" value={doc.title} onChange={(v) => set({ title: v })} /><T label="Intro" area value={doc.intro} onChange={(v) => set({ intro: v })} /><T label="Extra note" area value={doc.note} onChange={(v) => set({ note: v })} /></Group>
    <Group title="Contact details" open><T label="Email" value={doc.email} onChange={(v) => set({ email: v })} /><T label="Phone" value={doc.phone} onChange={(v) => set({ phone: v })} /><T label="Address" area rows={2} value={doc.address} onChange={(v) => set({ address: v })} /><T label="Google Maps link" value={doc.mapUrl} onChange={(v) => set({ mapUrl: v })} /><T label="Business hours" area rows={3} value={doc.hours} onChange={(v) => set({ hours: v })} hint="e.g. Mon–Sat 10:00–19:00" /></Group>
    <Group title="Social media (used site-wide: contact page, footer, team cards)" open>{['whatsapp', 'instagram', 'facebook', 'linkedin', 'youtube'].map((n) => <T key={n} label={n[0].toUpperCase() + n.slice(1)} value={soc[n]} onChange={(v) => upSoc({ [n]: v })} />)}</Group></>); },

  footer: (doc, set) => (<>
    <Group title="Text" open><T label="Description" area value={doc.description} onChange={(v) => set({ description: v })} /><T label="Copyright text (year is added automatically)" value={doc.copyright} onChange={(v) => set({ copyright: v })} /><T label="Location line" value={doc.location} onChange={(v) => set({ location: v })} />
      <div className="pt-two"><T label="Main button label" value={doc.ctaLabel} onChange={(v) => set({ ctaLabel: v })} /><T label="Main button link" value={doc.ctaHref} onChange={(v) => set({ ctaHref: v })} /></div><T label="Message button label" value={doc.messageLabel} onChange={(v) => set({ messageLabel: v })} /></Group>
    <Group title="Link columns" open><ListEditor label="Columns" items={doc.columns} onChange={(v) => set({ columns: v })} newItem={{ title: 'New column', links: [] }} titleOf={(c) => c.title}
      render={(c, up) => <><T label="Column title" value={c.title} onChange={(v) => up({ title: v })} />
        <ListEditor label="Links" items={c.links} onChange={(v) => up({ links: v })} newItem={{ label: '', href: '' }} titleOf={(l) => l.label || 'Link'}
          render={(l, u) => <><T label="Label" value={l.label} onChange={(v) => u({ label: v })} /><T label="Link" value={l.href} onChange={(v) => u({ href: v })} hint="/page or https://…" /></>} /></>} /></Group>
    <p className="pt-muted small">Social links are edited under Contact page → Social media.</p></>),
};

/* ---------- navigation ---------- */
function NavManager() {
  const notify = useToast();
  const [edit, setEdit] = useState(null);
  const { data, loading, error, reload } = useLoad(async () => must(await supabase.from('nav_items').select('*').order('sort_order')), []);
  const act = async (fn, ok) => { try { await fn(); if (ok) notify(ok); reload(); } catch (e) { notify(e.message, 'error'); } };
  const seed = () => act(async () => must(await supabase.from('nav_items').insert(DEFAULT_NAV.map((n, i) => ({ label: n.label, href: n.href, sort_order: i + 1, is_system: !!n.is_system })))), 'Default menu loaded.');
  const move = (i, d) => { const j = i + d; if (j < 0 || j >= data.length) return; const ids = data.map((x) => x.id); [ids[i], ids[j]] = [ids[j], ids[i]];
    act(async () => { await Promise.all(ids.map((id, n) => supabase.from('nav_items').update({ sort_order: n + 1 }).eq('id', id).then(must))); }); };
  const save = () => act(async () => {
    const row = { label: edit.label.trim(), href: edit.href.trim() };
    if (!row.label || !row.href.startsWith('/') && !/^https?:\/\//.test(row.href)) throw new Error('Enter a label and a link starting with / or https://');
    if (edit.id) must(await supabase.from('nav_items').update(edit.is_system ? { label: row.label } : row).eq('id', edit.id));
    else must(await supabase.from('nav_items').insert({ ...row, sort_order: (data.at(-1)?.sort_order || 0) + 1 }));
    setEdit(null);
  }, 'Saved.');
  return (
    <Busy loading={loading} error={error}>
      <p className="pt-muted small">Changes here go live immediately. Until you add a menu, the site uses its built-in one. Home, Gallery and Order are protected system links: you can rename them but not remove, hide or repoint them.</p>
      {data?.length === 0 ? <div><button className="pt-btn solid" onClick={seed}>Load the current menu to start editing</button></div> : (<>
        <div><button className="pt-btn solid" onClick={() => setEdit({ label: '', href: '/' })}>+ Add link</button></div>
        <div className="pt-list">{data.map((n, i) => (
          <div className="pt-item" key={n.id}><span><b>{n.label}</b> <span className="pt-muted small">{n.href}</span> {n.is_system && <Badge>System</Badge>} {!n.is_enabled && <Badge tone="grey">Hidden</Badge>}</span>
            <span className="pt-actions"><button className="pt-btn ghost sm" disabled={i === 0} onClick={() => move(i, -1)}>↑</button><button className="pt-btn ghost sm" disabled={i === data.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button className="pt-btn ghost sm" onClick={() => setEdit(n)}>Edit</button>
              {!n.is_system && <button className="pt-btn ghost sm" onClick={() => act(async () => must(await supabase.from('nav_items').update({ is_enabled: !n.is_enabled }).eq('id', n.id)), n.is_enabled ? 'Hidden.' : 'Shown.')}>{n.is_enabled ? 'Hide' : 'Show'}</button>}
              {!n.is_system && <button className="pt-btn danger sm" onClick={() => window.confirm(`Delete “${n.label}”?`) && act(async () => must(await supabase.from('nav_items').delete().eq('id', n.id)), 'Deleted.')}>Delete</button>}</span></div>))}</div></>)}
      {edit && (
        <div className="pt-modal-back" onMouseDown={(e) => e.target === e.currentTarget && setEdit(null)}><div className="pt-modal"><div className="pt-modal-head"><h3>{edit.id ? 'Edit link' : 'New link'}</h3><button className="pt-x" onClick={() => setEdit(null)}>×</button></div>
          <div className="pt-modal-body"><T label="Label" value={edit.label} onChange={(v) => setEdit({ ...edit, label: v })} />
            {edit.is_system ? <p className="pt-muted small">Destination is protected: {edit.href}</p> : <T label="Link" value={edit.href} onChange={(v) => setEdit({ ...edit, href: v })} hint="/page or https://…" />}
            <button className="pt-btn solid" onClick={save}>Save</button></div></div></div>)}
    </Busy>
  );
}
