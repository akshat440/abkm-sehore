require('dotenv').config();
const mongoose = require('mongoose');
for (const k of ['MONGODB_URI', 'ADMIN_PASSWORD', 'SESSION_SECRET']) if (!process.env[k]) { console.error('Missing ' + k + ' in .env'); process.exit(1); }
const port = process.env.PORT || 3000;
mongoose.connect(process.env.MONGODB_URI)
  .then(() => require('./app').listen(port, () => console.log('http://localhost:' + port)))
  .catch(e => { console.error(e.message); process.exit(1); });
