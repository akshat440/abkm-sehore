const $ = id => document.getElementById(id);
const out = $('out');
async function show() {
  const all = [];
  for (const type of ['members','donations','upi','plans','drives','leaders','events','meetings','gallery']) {
    const r = await fetch('/api/' + type);
    if (!r.ok) return;
    all.push([type, await r.json()]);
  }
  $('panel').hidden = false; $('login').hidden = true; out.replaceChildren();
  for (const [type, list] of all) {
    out.append(Object.assign(document.createElement('h3'), { textContent: `${type} (${list.length})` }));
    for (const x of list) {
      const p = document.createElement('p');
      p.textContent = [x.name || x.title || x.caption, x.post, x.area, x.date, x.place, x.father, x.mobile, x.village, x.tehsil, x.gotra, x.amount, x.utr, x.upiid, x.detail, x.goal].filter(Boolean).join(' | ') + ' ';
      const b = Object.assign(document.createElement('button'), { textContent: 'हटाएँ' });
      b.onclick = async () => { if (confirm('पक्का हटाना है?')) { await fetch(`/api/${type}/${x._id}`, { method: 'DELETE' }); show(); } };
      p.append(b); out.append(p);
    }
  }
}
$('login').onsubmit = async e => {
  e.preventDefault();
  const r = await fetch('/api/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(e.target))) });
  if (r.ok) { e.target.reset(); show(); } else alert('लॉगिन नहीं हुआ। पासवर्ड जाँचें या थोड़ी देर बाद कोशिश करें।');
};
document.querySelectorAll('form[data-type]').forEach(f => f.onsubmit = async e => {
  e.preventDefault();
  const r = await fetch('/api/' + f.dataset.type, { method: 'POST', body: new FormData(f) });
  if (r.ok) { f.reset(); show(); } else alert((await r.json()).error);
});
$('logout').onclick = async () => { await fetch('/api/logout', { method: 'POST' }); location.reload(); };
show();

$('csv').onclick = async () => {
  const list = await (await fetch('/api/members')).json();
  const keys = ['name','father','mobile','village','tehsil','gotra'];
  const cell = v => '"' + String(v || '').replace(/^[=+\-@]/, "'$&").replace(/"/g, '""') + '"';
  const text = [keys, ...list.map(m => keys.map(k => m[k]))].map(r => r.map(cell).join(',')).join('\n');
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' })), download: 'members.csv' });
  a.click();
};
