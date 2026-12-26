const router = require('express').Router();
const multer = require('multer');
const limit = require('express-rate-limit');
const { types, Member, Image, Donation } = require('./models');
const { login, logout, guard } = require('./auth');
const upload = multer({ limits: { fileSize: 1024 * 1024 }, fileFilter: (r, f, cb) => cb(null, /^image\/(jpeg|png|webp)$/.test(f.mimetype)) });
const slow = max => limit({ windowMs: 15 * 60e3, limit: max });
const pick = (body, keys) => Object.fromEntries(keys.map(k => [k, String(body?.[k] ?? '')]));

router.post('/login', slow(10), login);
router.post('/logout', logout);
router.post('/members', slow(20), async (req, res) => {
  await Member.create(pick(req.body, ['name','father','mobile','village','tehsil','gotra']));
  res.status(201).json({ ok: true });
});
router.get('/members', guard, async (req, res) => res.json(await Member.find().sort('-createdAt').lean()));
router.delete('/members/:id', guard, async (req, res) => { await Member.findByIdAndDelete(req.params.id); res.json({ ok: true }); });
router.post('/donations', slow(20), async (req, res) => {
  await Donation.create(pick(req.body, ['name','mobile','amount','utr']));
  res.status(201).json({ ok: true });
});
router.get('/donations', guard, async (req, res) => res.json(await Donation.find().sort('-createdAt').lean()));
router.delete('/donations/:id', guard, async (req, res) => { await Donation.findByIdAndDelete(req.params.id); res.json({ ok: true }); });
router.get('/images/:id', async (req, res) => {
  const img = await Image.findById(req.params.id);
  if (!img) return res.sendStatus(404);
  res.type(img.mime).set('Cache-Control', 'public, max-age=86400').send(img.data);
});
for (const [name, Model] of Object.entries(types)) {
  router.get('/' + name, async (req, res) => res.json(await Model.find().sort('createdAt').lean()));
  router.post('/' + name, guard, upload.single('image'), async (req, res) => {
    const doc = new Model(pick(req.body, Object.keys(Model.schema.paths).filter(k => !/^(_|createdAt|updatedAt|photo)/.test(k))));
    await doc.validate();
    if (req.file && Model.schema.paths.photo) {
      const img = await Image.create({ data: req.file.buffer, mime: req.file.mimetype });
      doc.photo = '/api/images/' + img.id;
    }
    await doc.save(); res.status(201).json({ ok: true });
  });
  router.delete('/' + name + '/:id', guard, async (req, res) => {
    const doc = await Model.findByIdAndDelete(req.params.id);
    if (doc?.photo) await Image.findByIdAndDelete(doc.photo.split('/').pop());
    res.json({ ok: true });
  });
}
module.exports = router;
