'use strict';

const { z } = require('zod');

const schema = z.object({
  MOODLE_LOGIN: z.string().trim().min(1),
  FULL_NAME: z.string().trim().min(1),
  API_TOKEN: z.string().trim().min(16, 'токен должен быть не короче 16 символов'),
  DATABASE_URL: z.url(),

  PORT: z.coerce.number().int().positive().default(3000),
  TRUST_PROXY: z.coerce.number().int().min(0).default(0),

  TLS_CERT_FILE: z.string().optional(),
  TLS_KEY_FILE: z.string().optional(),
});

function loadConfig(env = process.env) {
  const result = schema.safeParse(env);

  if (!result.success) {
    throw new Error(`Ошибка конфигурации:\n${z.prettifyError(result.error)}`);
  }

  const e = result.data;

  return {
    login: e.MOODLE_LOGIN,
    fullName: e.FULL_NAME,
    token: e.API_TOKEN,
    databaseUrl: e.DATABASE_URL,

    port: e.PORT,
    trustProxy: e.TRUST_PROXY,

    tlsCertFile: e.TLS_CERT_FILE,
    tlsKeyFile: e.TLS_KEY_FILE,
  };
}

module.exports = { loadConfig };
