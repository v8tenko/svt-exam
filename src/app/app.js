'use strict';

const path = require('node:path');

const express = require('express');
const helmet = require('helmet');
const morgan = require('morgan');

const { bearerAuth } = require('../middleware/auth.middleware');
const { createTasksRouter } = require('../tasks/tasks.router');
const { notFoundHandler, errorHandler } = require('../middleware/errors.middleware');

const CLIENT_DIR = path.join(__dirname, '..', '..', 'dist');

function createApiRouter({ config, repo }) {
  const api = express.Router();

  api.use(bearerAuth(config.token));
  api.use(express.json({ type: () => true, limit: '10kb' }));

  api.get('/author', (req, res) => {
    res.json({ login: config.login, fullName: config.fullName });
  });

  api.use('/tasks', createTasksRouter({ repo, owner: config.login }));

  api.use(notFoundHandler);

  return api;
}

function createApp({ config, repo, logger = 'combined' }) {
  const app = express();

  app.set('trust proxy', config.trustProxy);

  app.use(helmet());

  if (logger) {
    app.use(morgan(logger));
  }

  app.use(express.static(CLIENT_DIR));

  app.get('/login', (req, res) => {
    res.type('text/plain; charset=utf-8').send(config.login);
  });

  app.use('/api', createApiRouter({ config, repo }));

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

module.exports = { createApp };
