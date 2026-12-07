'use strict';

const { Client } = require('pg');

function readSettings() {
  const login = process.env.REVIEWER_LOGIN || 'todo_reviewer';
  const password = process.env.REVIEWER_PASSWORD;

  if (!password || password.length < 12) {
    throw new Error('REVIEWER_PASSWORD не задан или короче 12 символов');
  }

  return { login, password };
}

async function inspect(client, login) {
  const { rows } = await client.query(
    `SELECT current_database() AS db,
            EXISTS (SELECT 1 FROM pg_roles WHERE rolname = $1) AS exists`,
    [login],
  );

  return rows[0];
}

async function upsertRole(client, role, password, exists) {
  const verb = exists ? 'ALTER' : 'CREATE';

  await client.query(`
    ${verb} ROLE ${role}
      LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT
      CONNECTION LIMIT 5
      PASSWORD ${client.escapeLiteral(password)}
  `);
}

async function grantTasksAccess(client, role, db) {
  await client.query(`GRANT CONNECT ON DATABASE ${db} TO ${role}`);

  await client.query(`GRANT USAGE ON SCHEMA public TO ${role}`);
  await client.query(`REVOKE CREATE ON SCHEMA public FROM ${role}`);

  await client.query(`GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.tasks TO ${role}`);
}

async function main() {
  const { login, password } = readSettings();

  const client = new Client({ connectionString: process.env.DATABASE_URL });

  await client.connect();

  try {
    const info = await inspect(client, login);

    const role = client.escapeIdentifier(login);
    const db = client.escapeIdentifier(info.db);

    await upsertRole(client, role, password, info.exists);
    await grantTasksAccess(client, role, db);

    console.log(`Роль ${login} ${info.exists ? 'обновлена' : 'создана'}, права на public.tasks выданы`);
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e.message);

  process.exit(1);
});
