const config = require('./config');
const db = require('./db');
const createApp = require('./app');

createApp({ db }).listen(config.port, () => {
  console.log(`API démarrée sur http://localhost:${config.port}`);
});
