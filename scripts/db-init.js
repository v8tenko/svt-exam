'use strict';

const fs = require('node:fs');
const path = require('node:path');

const { Client } = require('pg');

const SCHEMA_FILE = path.join(__dirname, '..', 'db', 'schema.sql');

async function main() {
  const sql = fs.readFileSync(SCHEMA_FILE, 'utf8');

  const client = new Client({ connectionString: process.env.DATABASE_URL });

  await client.connect();

  try {
    await client.query(sql);

    console.log('Схема готова: таблица tasks');
  } finally {
    await client.end();
  }
}

main().catch((e) => {
  console.error(e.message);

  process.exit(1);
});
