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
  [x.name || x.title || x.caption, x.post || x.date, x.area || x.place, x.goal && '₹ ' + x.goal, x.detail].forEach((v, n) => {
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

document.getElementById('share').href = 'https://wa.me/?text=' + encodeURIComponent(location.origin);
document.getElementById('find')?.addEventListener('input', e => {
  const q = e.target.value.toLowerCase();
  e.target.nextElementSibling.querySelectorAll('article').forEach(a => (a.hidden = !a.textContent.toLowerCase().includes(q)));
});
const donate = document.getElementById('donate-form');
if (donate) {
  fetch('/api/upi').then(r => r.json()).then(list => {
    const u = list.at(-1); if (!u) return;
    const $ = id => document.getElementById(id);
    $('upi').hidden = false; $('noupi').hidden = true;
    $('payee').textContent = u.name; $('vpa').textContent = u.upiid;
    if (u.photo) $('qr').src = u.photo; else $('qr').hidden = true;
    $('paylink').href = `upi://pay?pa=${encodeURIComponent(u.upiid)}&pn=${encodeURIComponent(u.name)}&cu=INR`;
    $('copy').onclick = () => navigator.clipboard.writeText(u.upiid).then(() => ($('copy').textContent = say('कॉपी हो गया', 'Copied')));
  }).catch(() => {});
  donate.onsubmit = async e => {
    e.preventDefault(); const msg = donate.querySelector('[role=status]');
    try {
      const r = await fetch('/api/donations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(donate))) });
      if (r.ok) donate.reset();
      msg.textContent = r.ok ? say('जानकारी मिल गई। जाँच के बाद पुष्टि होगी।', 'Received. We will confirm after checking.') : say('UTR और राशि जाँचें (एक UTR एक ही बार)', 'Check the UTR and amount (each UTR only once)');
    } catch { msg.textContent = say('नेटवर्क समस्या', 'Network problem'); }
  };
}
