'use strict';

const fs = require('node:fs');
const http = require('node:http');
const https = require('node:https');

const { loadConfig } = require('./app/app.config');
const { createRepo } = require('./tasks/tasks.repository');
const { createApp } = require('./app/app');

function createServer(config, app) {
  if (!config.tlsCertFile || !config.tlsKeyFile) {
    return http.createServer(app);
  }

  const tls = {
    cert: fs.readFileSync(config.tlsCertFile),
    key: fs.readFileSync(config.tlsKeyFile),
  };

  return https.createServer(tls, app);
}

const config = loadConfig();
const repo = createRepo(config.databaseUrl);

const app = createApp({ config, repo });
const server = createServer(config, app);

server.listen(config.port, () => {
  console.log(`Сервер слушает порт ${config.port}`);
});

function shutdown(signal) {
  console.log(`${signal}: завершение работы`);

  server.close(async () => {
    await repo.close();

    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
