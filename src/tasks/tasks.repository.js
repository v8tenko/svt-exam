'use strict';

const { Pool } = require('pg');

const { DbError } = require('../db.error');

const COLUMNS = '"id", "ownerLogin", "title", "done", "runId", "createdAt"';

function toTask(row) {
  return {
    id: row.id,
    ownerLogin: row.ownerLogin,
    title: row.title,
    done: row.done,
    runId: row.runId,
    createdAt: row.createdAt.toISOString(),
  };
}

function createRepo(connectionString) {
  const pool = new Pool({
    connectionString,
    max: 10,
    connectionTimeoutMillis: 5000,
    query_timeout: 10000,
  });

  pool.on('error', (e) => console.error('pg pool:', e.message));

  async function query(text, params) {
    try {
      return await pool.query(text, params);
    } catch (e) {
      throw new DbError(e);
    }
  }

  return {
    async create(ownerLogin, { title, runId }) {
      const { rows } = await query(
        `INSERT INTO tasks ("ownerLogin", "title", "runId")
         VALUES ($1, $2, $3)
         RETURNING ${COLUMNS}`,
        [ownerLogin, title, runId],
      );

      return toTask(rows[0]);
    },

    async listByRun(ownerLogin, runId) {
      const { rows } = await query(
        `SELECT ${COLUMNS} FROM tasks
         WHERE "ownerLogin" = $1 AND "runId" = $2
         ORDER BY "createdAt", "id"`,
        [ownerLogin, runId],
      );

      return rows.map(toTask);
    },

    async get(ownerLogin, id) {
      const { rows } = await query(
        `SELECT ${COLUMNS} FROM tasks
         WHERE "ownerLogin" = $1 AND "id" = $2`,
        [ownerLogin, id],
      );

      return rows[0] ? toTask(rows[0]) : null;
    },

    async update(ownerLogin, id, { title, done }) {
      const { rows } = await query(
        `UPDATE tasks
         SET "title" = COALESCE($3, "title"),
             "done"  = COALESCE($4, "done")
         WHERE "ownerLogin" = $1 AND "id" = $2
         RETURNING ${COLUMNS}`,
        [ownerLogin, id, title ?? null, done ?? null],
      );

      return rows[0] ? toTask(rows[0]) : null;
    },

    async remove(ownerLogin, id) {
      const { rowCount } = await query(
        'DELETE FROM tasks WHERE "ownerLogin" = $1 AND "id" = $2',
        [ownerLogin, id],
      );

      return rowCount > 0;
    },

    close: () => pool.end(),
  };
}

module.exports = { createRepo };
