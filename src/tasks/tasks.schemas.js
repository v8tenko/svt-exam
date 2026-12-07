'use strict';

const { z } = require('zod');

const title = z
  .string({ error: 'title должен быть строкой' })
  .trim()
  .min(1, 'title не может быть пустым')
  .max(200, 'title длиннее 200 символов');

const runId = z
  .string({ error: 'runId должен быть строкой' })
  .regex(/^[A-Za-z0-9_-]{1,64}$/, 'runId должен соответствовать [A-Za-z0-9_-]{1,64}');

const done = z.boolean({ error: 'done должен быть true или false' });

const createTask = z.strictObject({ title, runId });

const patchTask = z
  .strictObject({
    title: title.optional(),
    done: done.optional(),
  })
  .refine((body) => Object.keys(body).length > 0, 'пустой PATCH');

const listQuery = z.object({ runId });

const taskParams = z.object({
  id: z.guid('id должен быть UUID').transform((s) => s.toLowerCase()),
});

module.exports = { createTask, patchTask, listQuery, taskParams };
