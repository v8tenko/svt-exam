'use strict';

const express = require('express');
const createError = require('http-errors');

const schemas = require('./tasks.schemas');

function parse(schema, data) {
  const result = schema.safeParse(data);

  if (!result.success) {
    throw createError(400, result.error.issues[0].message);
  }

  return result.data;
}

function notFound() {
  return createError(404, 'дело не найдено');
}

function createTasksRouter({ repo, owner }) {
  const router = express.Router();

  router.post('/', async (req, res) => {
    const body = parse(schemas.createTask, req.body);

    const task = await repo.create(owner, body);

    res.status(201).json(task);
  });

  router.get('/', async (req, res) => {
    const { runId } = parse(schemas.listQuery, req.query);

    const tasks = await repo.listByRun(owner, runId);

    res.json(tasks);
  });

  router.get('/:id', async (req, res) => {
    const { id } = parse(schemas.taskParams, req.params);

    const task = await repo.get(owner, id);

    if (!task) throw notFound();

    res.json(task);
  });

  router.patch('/:id', async (req, res) => {
    const { id } = parse(schemas.taskParams, req.params);
    const patch = parse(schemas.patchTask, req.body);

    const task = await repo.update(owner, id, patch);

    if (!task) throw notFound();

    res.json(task);
  });

  router.delete('/:id', async (req, res) => {
    const { id } = parse(schemas.taskParams, req.params);

    const removed = await repo.remove(owner, id);

    if (!removed) throw notFound();

    res.status(204).end();
  });

  return router;
}

module.exports = { createTasksRouter };
