'use client';
import { useState } from 'react';

const call = (pw, body) =>
  fetch('/api/admin', { method: 'POST', headers: { 'x-admin': pw, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    .then(async (r) => { const j = await r.json(); if (!r.ok) throw new Error(j.error); return j; });

const In = ({ v, f, ph }) => <input value={v ?? ''} placeholder={ph} onChange={(e) => f(e.target.value)} />;
const SOCIALS = ['GitHub', 'LinkedIn', 'Instagram', 'X', 'Facebook', 'YouTube', 'WhatsApp', 'Telegram', 'Website'];

export default function Admin() {
  const [pw, setPw] = useState(''), [d, setD] = useState(null), [msg, setMsg] = useState('');
  const set = (k, v) => setD({ ...d, [k]: v });
  const upd = (k, i, f, v) => set(k, d[k].map((x, j) => (j === i ? { ...x, [f]: v } : x)));
  const add = (k, o) => set(k, [...d[k], o]);
  const del = (k, i) => set(k, d[k].filter((_, j) => j !== i));
  const run = async (body, ok) => {
    setMsg('…');
    try { const j = await call(pw, body); if (j.data) setD(j.data); setMsg(ok); } catch (e) { setMsg(e.message); }
  };

  if (!d) return (
    <div className="adm"><div className="card" style={{ maxWidth: 380, margin: '20vh auto' }}>
      <h2 style={{ marginTop: 0 }}>Admin</h2>
      <input type="password" placeholder="Admin password" value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run({ action: 'load' }, '')} />
      <button className="btn w" onClick={() => run({ action: 'load' }, '')}>Unlock</button>
      <p className="hint">{msg}</p>
    </div></div>
  );

  return (
    <div className="adm"><div style={{ maxWidth: 720, margin: '0 auto', padding: '20px 16px 120px' }}>
      <h2>Brand</h2>
      <In v={d.brand} f={(v) => set('brand', v)} ph="Brand name" />
      <In v={d.tagline} f={(v) => set('tagline', v)} ph="Headline" />
      <textarea rows={3} value={d.about} onChange={(e) => set('about', e.target.value)} placeholder="About" />
      <label className="tog"><input type="checkbox" checked={d.available} onChange={(e) => set('available', e.target.checked)} /> Available for new work</label>

      <h2>Stats <span className="mute">(first two rows = projects, completed → completion rate)</span></h2>
      {d.stats.map((s, i) => <div key={i} className="two"><In v={s.label} f={(v) => upd('stats', i, 'label', v)} /><input type="number" value={s.value} onChange={(e) => upd('stats', i, 'value', +e.target.value)} /></div>)}

      <h2>Contact</h2>
      {d.contacts.map((c, i) => (
        <div key={i} className="two">
          <select value={c.k} onChange={(e) => upd('contacts', i, 'k', e.target.value)}><option>Phone</option><option>Email</option></select>
          <In v={c.v} f={(v) => upd('contacts', i, 'v', v)} />
          <button className="btn" onClick={() => del('contacts', i)}>✕</button>
        </div>
      ))}
      <button className="btn" onClick={() => add('contacts', { k: 'Phone', v: '' })}>+ Add contact</button>

      <h2>Social links</h2>
      {(d.socials || []).map((s, i) => (
        <div key={i} className="two">
          <select value={s.k} onChange={(e) => upd('socials', i, 'k', e.target.value)}>{SOCIALS.map((n) => <option key={n}>{n}</option>)}</select>
          <In v={s.v} f={(v) => upd('socials', i, 'v', v)} ph="https://…  (WhatsApp: https://wa.me/91XXXXXXXXXX)" />
          <button className="btn" onClick={() => del('socials', i)}>✕</button>
        </div>
      ))}
      <button className="btn" onClick={() => setD({ ...d, socials: [...(d.socials || []), { k: 'GitHub', v: '' }] })}>+ Add social link</button>

      <h2>Languages (average of two GitHub profiles)</h2>
      <div className="two"><In v={d.ghUsers[0]} f={(v) => set('ghUsers', [v, d.ghUsers[1]])} ph="GitHub username 1" /><In v={d.ghUsers[1]} f={(v) => set('ghUsers', [d.ghUsers[0], v])} ph="GitHub username 2" /></div>
      <button className="btn" onClick={() => run({ action: 'languages', users: d.ghUsers }, 'Languages updated')}>Refresh languages</button>
      <p className="hint">{d.langs.map(([n, v]) => `${n} ${v}%`).join(' · ')}</p>

      <h2>Projects</h2>
      {d.projects.map((p, i) => (
        <div key={i} className="card" style={{ marginBottom: 10 }}>
          <In v={p.t} f={(v) => upd('projects', i, 't', v)} ph="Title" />
          <textarea rows={2} value={p.d} onChange={(e) => upd('projects', i, 'd', e.target.value)} placeholder="Description" />
          <In v={p.live} f={(v) => upd('projects', i, 'live', v)} ph="Live URL" />
          <In v={p.gh} f={(v) => upd('projects', i, 'gh', v)} ph="GitHub URL" />
          <In v={p.img} f={(v) => upd('projects', i, 'img', v)} ph="Preview image URL (optional, used instead of auto screenshot)" />
          <In v={p.tags} f={(v) => upd('projects', i, 'tags', v)} ph="Tags, comma separated" />
          <button className="btn" onClick={() => del('projects', i)}>Delete</button>
        </div>
      ))}
      <button className="btn" onClick={() => add('projects', { t: '', d: '', live: '', gh: '', tags: '' })}>+ Add project</button>

      <h2>Testimonials</h2>
      {d.reviews.map((r, i) => (
        <div key={i} className="card" style={{ marginBottom: 10 }}>
          <textarea rows={2} value={r.q} onChange={(e) => upd('reviews', i, 'q', e.target.value)} placeholder="Quote" />
          <select value={r.rating ?? 5} onChange={(e) => upd('reviews', i, 'rating', +e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{'★'.repeat(n) + '☆'.repeat(5 - n)}  ({n}/5)</option>)}
          </select>
          <In v={r.w} f={(v) => upd('reviews', i, 'w', v)} ph="Role / company" />
          <button className="btn" onClick={() => del('reviews', i)}>Delete</button>
        </div>
      ))}
      <button className="btn" onClick={() => add('reviews', { q: '', w: '', rating: 5 })}>+ Add testimonial</button>

      <div className="savebar"><span className="hint" style={{ margin: 0 }}>{msg}</span><button className="btn w" onClick={() => run({ action: 'save', data: d }, 'Saved ✓ (live in a few seconds)')}>Save changes</button></div>
    </div></div>
  );
}
