const root = document.documentElement;
const say = (hi, en) => (root.dataset.lang === 'en' ? en : hi);
function setLang(l) {
  root.dataset.lang = root.lang = l;
  document.getElementById('lang').textContent = l === 'en' ? 'हिन्दी' : 'English';
  document.querySelectorAll('[data-en]').forEach(i => (i.placeholder = i.dataset[l]));
  try { localStorage.setItem('lang', l); } catch {}
}
let saved; try { saved = localStorage.getItem('lang'); } catch {}
setLang(saved === 'en' ? 'en' : 'hi');
document.getElementById('lang').onclick = () => setLang(say('en', 'hi'));
function card(x) {
  const a = document.createElement('article');
  if (x.photo) { const i = document.createElement('img'); i.src = x.photo; i.alt = x.name || x.caption || ''; a.append(i); }
  [x.name || x.title || x.caption, x.post || x.date, x.area || x.place].forEach((v, n) => {
    if (!v) return; const e = document.createElement(n ? 'div' : 'h4'); e.textContent = v; a.append(e);
  });
  return a;
}
document.querySelectorAll('[data-list]').forEach(async box => {
  const note = (hi, en) => (box.innerHTML = `<p><span lang="hi">${hi}</span><span lang="en">${en}</span></p>`);
  try {
    const r = await fetch('/api/' + box.dataset.list); if (!r.ok) throw 0;
    const list = await r.json();
    box.replaceChildren(...list.map(card));
    if (!list.length) note('जानकारी जल्द जोड़ी जाएगी।', 'Details coming soon.');
  } catch { note('जानकारी लोड नहीं हुई।', 'Could not load. Please refresh.'); }
});
document.getElementById('join-form')?.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, msg = document.getElementById('msg');
  try {
    const r = await fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    if (r.ok) { f.reset(); msg.textContent = say('पंजीयन हो गया। धन्यवाद!', 'Registered. Thank you!'); }
    else msg.textContent = r.status === 409 ? say('यह नंबर पहले से पंजीकृत है', 'This number is already registered') : say('जानकारी जाँचें और दोबारा कोशिश करें', 'Please check the details and try again');
  } catch { msg.textContent = say('नेटवर्क समस्या', 'Network problem'); }
});
document.querySelector(`nav a[href="${location.pathname}"]`)?.classList.add('on');
addEventListener('scroll', () => { document.getElementById('progress').style.width = (scrollY / (root.scrollHeight - innerHeight || 1)) * 100 + '%'; }, { passive: true });
document.getElementById('up').onclick = () => scrollTo({ top: 0 });
