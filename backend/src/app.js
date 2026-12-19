const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config');
const { notFound, errorHandler } = require('./middleware/errors');

/**
 * Builds the Express application. The database is injected so tests can run without MySQL.
 * Route prefixes are kept identical to the original API used by the Angular client.
 */
function createApp({ db }) {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: config.corsOrigins, methods: ['GET', 'POST', 'PUT', 'DELETE'] }));
  app.use(express.json({ limit: '100kb' }));

  app.get('/health', (req, res) => res.json({ status: 'ok' }));
  app.use('/admin', require('./routes/admin')(db));
  app.use('/user', require('./routes/stagiaires')(db));
  app.use('/eval', require('./routes/evaluations')(db));
  app.use('/quest', require('./routes/questionnaires')(db));

  app.use(notFound);
  app.use(errorHandler);
  return app;
}

module.exports = createApp;
