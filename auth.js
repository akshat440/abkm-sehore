const crypto = require('crypto');
const sign = v => crypto.createHmac('sha256', process.env.SESSION_SECRET).update(v).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(crypto.createHash('sha256').update(String(a)).digest(), crypto.createHash('sha256').update(String(b)).digest());
const cookie = (v, age) => `session=${v}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}` + (process.env.NODE_ENV === 'production' ? '; Secure' : '');
exports.login = (req, res) => {
  if (!same(req.body?.password, process.env.ADMIN_PASSWORD)) return res.status(401).json({ error: 'गलत पासवर्ड' });
  const exp = String(Date.now() + 8 * 3600e3);
  res.set('Set-Cookie', cookie(exp + '.' + sign(exp), 28800)).json({ ok: true });
};
exports.logout = (req, res) => res.set('Set-Cookie', cookie('', 0)).json({ ok: true });
exports.guard = (req, res, next) => {
  const [, exp, mac] = /(?:^|; )session=(\d+)\.([a-f0-9]+)/.exec(req.headers.cookie || '') || [];
  if (exp && Number(exp) > Date.now() && same(mac, sign(exp))) return next();
  res.status(401).json({ error: 'पहले लॉगिन करें' });
};
