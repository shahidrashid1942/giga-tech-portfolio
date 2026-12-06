'use client';
import { useEffect, useRef, useState } from 'react';
import Matrix from './Matrix';

const TABS = [
  ['home', 'Home', 'M3 11l9-8 9 8M5 10v10h14V10'],
  ['work', 'Work', 'M3 7h18v13H3zM8 7V4h8v3'],
  ['stats', 'Stats', 'M5 20V10M12 20V4M19 20v-7'],
  ['reviews', 'Reviews', 'M4 5h16v11H9l-5 4z'],
  ['contact', 'Contact', 'M4 5h16v14H4zM4 7l8 6 8-6'],
];
// Picked from your stack: what a client cares about, in the order that tells the story.
const STACK = ['HTML5', 'CSS3', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Svelte', 'Tailwind', 'Node.js', 'Python', 'MongoDB', 'Firebase', 'Supabase', 'Figma'];
const Logo = () => (
  <svg className="logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.9 6.2A9 9 0 1 0 21 12h-9" /></svg>
);
const href = (c) => (c.k === 'Email' ? `mailto:${c.v}` : `tel:${c.v.replace(/[^+\d]/g, '')}`);
const tags = (s) => (s || '').split(',').map((t) => t.trim()).filter(Boolean);
const safe = (u) => (/^https?:\/\//.test(u) ? u : 'https://' + u);

// Tries your own image first, then two free screenshot services; hides itself if all fail.
function Shot({ url, img }) {
  const src = [img, `https://api.microlink.io/?url=${encodeURIComponent(url)}&screenshot=true&meta=false&embed=screenshot.url`, `https://s0.wp.com/mshots/v1/${encodeURIComponent(url)}?w=900&h=600`].filter(Boolean);
  const [i, setI] = useState(0);
  if (i >= src.length) return <div className="noshot mono">preview unavailable</div>;
  return <img alt="" src={src[i]} onError={() => setI(i + 1)} />;
}

function Count({ n, on }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!on) return setV(0);
    let raf, t0 = performance.now();
    const f = (t) => { const k = Math.min(1, (t - t0) / 1200); setV(Math.round(n * (1 - (1 - k) ** 4))); if (k < 1) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
    return () => cancelAnimationFrame(raf);
  }, [on, n]);
  return v;
}

export default function App({ data: d }) {
  const [tab, setTab] = useState('home'), [prev, setPrev] = useState(null), [proj, setProj] = useState(null);
  const [pos, setPos] = useState({ l: 0, w: 0 }), nav = useRef();

  const go = (id) => {
    if (id === tab) return;
    setPrev(tab); setTab(id);
    dispatchEvent(new Event('warp'));
    history.replaceState(null, '', '#' + id);
    setTimeout(() => setPrev(null), 600);
  };
  useEffect(() => { const h = location.hash.slice(1); if (TABS.some((t) => t[0] === h)) setTab(h); }, []);
  useEffect(() => {
    const m = () => { const b = nav.current.querySelector('[data-on="1"]'); if (b) setPos({ l: b.offsetLeft, w: b.offsetWidth }); };
    m(); addEventListener('resize', m);
    return () => removeEventListener('resize', m);
  }, [tab]);

  const done = d.stats[0]?.value ? Math.round((d.stats[1].value / d.stats[0].value) * 100) : 0;
  const cls = (id) => 'view' + (tab === id ? ' on' : '') + (prev === id ? ' out' : '');
  const p = proj !== null ? d.projects[proj] : null;

  return (
    <>
      <Matrix />
      <div className="vig" />
      <div id="app">
        <header>
          <div className="brand"><Logo /><span>{d.brand}</span></div>
          <div className="pill mono"><span className={'dot' + (d.available ? '' : ' off')} />{d.available ? 'available' : 'fully booked'}</div>
        </header>
        <main>
          <section className={cls('home')}>
            <h1>{d.tagline}</h1>
            <p className="lead">{d.about}</p>
            <div className="row">
              <button className="btn w" onClick={() => go('work')}>View work →</button>
              <button className="btn" onClick={() => go('contact')}>Get in touch</button>
            </div>
            <h2>Stack</h2>
            <div className="tags">{STACK.map((n) => <span key={n} className="tag">{n}</span>)}</div>
          </section>

          <section className={cls('work')}>
            <h2>Selected work</h2>
            {d.projects.map((x, i) => (
              <button key={i} className="card proj" onClick={() => setProj(i)}>
                <h3>{x.t} <span className="mute">↗</span></h3><p>{x.d}</p>
                <div className="tags">{tags(x.tags).map((t) => <span key={t} className="tag">{t}</span>)}</div>
              </button>
            ))}
          </section>

          <section className={cls('stats')}>
            <h2>By the numbers</h2>
            <div className="grid">
              {d.stats.map((s) => <div key={s.label} className="card"><div className="num"><Count n={+s.value} on={tab === 'stats'} /></div><div className="lbl">{s.label}</div></div>)}
              <div className="card" style={{ gridColumn: '1/-1' }}>
                <div className="langrow"><span>Completion rate</span><span className="mono">{done}%</span></div>
                <div className="bar"><i style={{ width: tab === 'stats' ? done + '%' : 0 }} /></div>
              </div>
            </div>
            <h2>Languages</h2>
            <div className="card">
              {d.langs.map(([n, v]) => (
                <div key={n}><div className="langrow"><span>{n}</span><span className="mono mute">{v}%</span></div>
                  <div className="bar"><i style={{ width: tab === 'stats' ? Math.min(100, v * 2) + '%' : 0 }} /></div></div>
              ))}
            </div>
          </section>

          <section className={cls('reviews')}>
            <h2>Testimonials</h2>
            {d.reviews.map((r, i) => (
              <div key={i} className="card" style={{ marginBottom: 12 }}>
                <div className="stars">{[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= (r.rating ?? 5) ? '' : 'off'}>★</span>)}</div><div className="quote">“{r.q}”</div><div className="who">{r.w}</div>
              </div>
            ))}
          </section>

          <section className={cls('contact')}>
            <h2>Contact</h2>
            <div className="card contact">
              {d.contacts.map((c, i) => <a key={i} className="c" href={href(c)}>{c.v}<span className="mono">{c.k}</span></a>)}
            </div>
            {d.socials?.some((s) => s.v) && (<>
              <h2>Social</h2>
              <div className="row" style={{ marginTop: 0 }}>
                {d.socials.filter((s) => s.v).map((s, i) => <a key={i} className="btn" target="_blank" rel="noopener" href={safe(s.v)}>{s.k} ↗</a>)}
              </div>
            </>)}
          </section>
        </main>
      </div>

      <nav ref={nav}>
        <div id="pillbg" style={{ left: pos.l, width: pos.w }} />
        {TABS.map(([id, label, path]) => (
          <button key={id} data-on={tab === id ? 1 : 0} className={tab === id ? 'on' : ''} onClick={() => go(id)}>
            <svg viewBox="0 0 24 24"><path d={path} /></svg>{label}
          </button>
        ))}
      </nav>

      <div className={'sheet' + (p ? ' on' : '')} onClick={(e) => e.target === e.currentTarget && setProj(null)}>
        <div>
          {p && (<>
            <div className="grab" />
            <h3 style={{ fontSize: 24, letterSpacing: '-.03em' }}>{p.t}</h3>
            <p className="lead" style={{ fontSize: 15, marginTop: 6 }}>{p.d}</p>
            <div className="win">
              <div className="bar2"><i /><i /><i /><span>{p.live}</span></div>
              <div className="scr"><Shot key={p.live + p.img} url={safe(p.live)} img={p.img} /></div>
            </div>
            <div className="tags" style={{ marginBottom: 14 }}>{tags(p.tags).map((t) => <span key={t} className="tag">{t}</span>)}</div>
            <div className="row" style={{ marginTop: 0 }}>
              <a className="btn w" target="_blank" rel="noopener" href={safe(p.live)}>Live site ↗</a>
              <a className="btn" target="_blank" rel="noopener" href={safe(p.gh)}>GitHub ↗</a>
            </div>
          </>)}
        </div>
      </div>
    </>
  );
}
