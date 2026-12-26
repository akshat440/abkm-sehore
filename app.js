const express = require('express'), helmet = require('helmet'), path = require('path'), fs = require('fs');
const app = express();
const view = f => fs.readFileSync(path.join(__dirname, 'views', f), 'utf8');
app.set('trust proxy', 1);
app.use(helmet());
app.use(express.json({ limit: '20kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', require('./api'));
for (const p of ['home','history','rajput','objectives','leaders','events','gallery','join','kings','meetings','contact','donate','facts','admin']) {
  const html = view('layout.html').replace('{{hero}}', p === 'home' ? view('hero.html') : '').replace('{{body}}', view(`pages/${p}.html`))
    .replace('<script src="/js/main.js">', p === 'admin' ? '<script src="/js/admin.js"></script><script src="/js/main.js">' : '<script src="/js/main.js">');
  app.get(p === 'home' ? '/' : '/' + p, (req, res) => res.send(html));
}
app.use((err, req, res, next) => {
  if (err.code === 11000) return res.status(409).json({ error: 'यह मोबाइल नंबर पहले से पंजीकृत है' });
  if (err.name === 'ValidationError' || err.name === 'CastError' || err.name === 'MulterError') return res.status(400).json({ error: 'जानकारी जाँचें (फोटो 1 MB से छोटी हो)' });
  console.error(err); res.status(500).json({ error: 'सर्वर में समस्या है' });
});
module.exports = app;
