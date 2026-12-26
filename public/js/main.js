function card(x) {
  const a = document.createElement('article');
  if (x.photo) { const i = document.createElement('img'); i.src = x.photo; i.alt = x.name || x.caption || ''; a.append(i); }
  [x.name || x.title || x.caption, x.post || x.date, x.area || x.place].forEach((t, n) => {
    if (!t) return; const e = document.createElement(n ? 'div' : 'h4'); e.textContent = t; a.append(e);
  });
  return a;
}
document.querySelectorAll('[data-list]').forEach(async box => {
  try {
    const list = await (await fetch('/api/' + box.dataset.list)).json();
    box.replaceChildren(...list.map(card));
    if (!list.length) box.textContent = 'जानकारी जल्द जोड़ी जाएगी।';
  } catch { box.textContent = 'जानकारी लोड नहीं हुई। पेज दोबारा खोलें।'; }
});
document.getElementById('join-form')?.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, msg = document.getElementById('msg');
  try {
    const r = await fetch('/api/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(f))) });
    const d = await r.json(); msg.textContent = r.ok ? 'पंजीयन हो गया। धन्यवाद!' : d.error; if (r.ok) f.reset();
  } catch { msg.textContent = 'नेटवर्क समस्या, दोबारा कोशिश करें।'; }
});

document.querySelector(`nav a[href="${location.pathname}"]`)?.classList.add('on');
addEventListener('scroll', () => { const d = document.documentElement; document.getElementById('progress').style.width = (scrollY / (d.scrollHeight - innerHeight || 1)) * 100 + '%'; }, { passive: true });
document.getElementById('up').onclick = () => scrollTo({ top: 0 });
