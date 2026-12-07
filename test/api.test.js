'use strict';

const { describe, test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');

const { createApp } = require('../src/app/app');
const { createRepo } = require('../src/tasks/tasks.repository');

const config = {
  login: 'test_user',
  fullName: 'Тестов Тест Тестович',
  token: 'test-token-0123456789',
  trustProxy: 0,
};

const runId = `test-${Date.now()}`;

const MISSING_ID = '00000000-0000-4000-8000-000000000000';

let repo;
let app;

function authed(method, url) {
  return request(app)[method](url).set('Authorization', `Bearer ${config.token}`);
}

async function createTask(title = 'Задача') {
  const res = await authed('post', '/api/tasks/').send({ title, runId });

  return res.body;
}

before(() => {
  repo = createRepo(process.env.DATABASE_URL);

  app = createApp({ config, repo, logger: false });
});

after(() => repo.close());

describe('публичная часть', () => {
  test('GET /login/ отдаёт логин текстом', async () => {
    const res = await request(app).get('/login/').expect(200);

    assert.match(res.type, /text\/plain/);
    assert.equal(res.text, config.login);
  });
});

describe('авторизация', () => {
  test('без токена — 401', async () => {
    await request(app)
      .get('/api/author/')
      .expect(401, { error: 'неверный или отсутствующий токен' });
  });

  test('неверный токен — 401', async () => {
    await request(app)
      .get('/api/author/')
      .set('Authorization', 'Bearer wrong')
      .expect(401);
  });

  test('токен без схемы Bearer — 401', async () => {
    await request(app)
      .get('/api/author/')
      .set('Authorization', config.token)
      .expect(401);
  });

  test('GET /api/author/ с токеном', async () => {
    await authed('get', '/api/author/')
      .expect(200, { login: config.login, fullName: config.fullName });
  });
});

describe('жизненный цикл дела', () => {
  let task;

  test('POST создаёт дело', async () => {
    const res = await authed('post', '/api/tasks/')
      .send({ title: '  Купить молоко  ', runId })
      .expect(201);

    task = res.body;

    assert.equal(task.title, 'Купить молоко');
    assert.equal(task.done, false);
    assert.equal(task.ownerLogin, config.login);
    assert.equal(task.runId, runId);

    assert.match(task.id, /^[0-9a-f-]{36}$/);
    assert.match(task.createdAt, /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  });

  test('GET по runId возвращает дело', async () => {
    const res = await authed('get', `/api/tasks/?runId=${runId}`).expect(200);

    assert.deepEqual(res.body, [task]);
  });

  test('GET по id возвращает дело', async () => {
    await authed('get', `/api/tasks/${task.id}/`).expect(200, task);
  });

  test('PATCH меняет название и отметку', async () => {
    const res = await authed('patch', `/api/tasks/${task.id}/`)
      .send({ title: 'Купить кефир', done: true })
      .expect(200);

    assert.equal(res.body.title, 'Купить кефир');
    assert.equal(res.body.done, true);
  });

  test('DELETE удаляет дело', async () => {
    await authed('delete', `/api/tasks/${task.id}/`).expect(204, '');

    await authed('get', `/api/tasks/${task.id}/`).expect(404);
  });
});

describe('пустые и отсутствующие данные', () => {
  test('неизвестный runId — пустой массив', async () => {
    await authed('get', '/api/tasks/?runId=nothing-here-42').expect(200, []);
  });

  test('GET несуществующего дела — 404', async () => {
    await authed('get', `/api/tasks/${MISSING_ID}/`)
      .expect(404, { error: 'дело не найдено' });
  });

  test('DELETE несуществующего дела — 404', async () => {
    await authed('delete', `/api/tasks/${MISSING_ID}/`).expect(404);
  });
});

describe('валидация POST', () => {
  const cases = {
    'пустое тело': {},
    'нет runId': { title: 'x' },
    'title из пробелов': { title: '   ', runId },
    'title длиннее 200': { title: 'x'.repeat(201), runId },
    'неверный runId': { title: 'x', runId: 'плохой id' },
    'лишнее поле': { title: 'x', runId, extra: 1 },
    'title не строка': { title: 1, runId },
    'массив вместо объекта': [],
  };

  for (const [name, body] of Object.entries(cases)) {
    test(`${name} — 400`, async () => {
      const res = await authed('post', '/api/tasks/').send(body).expect(400);

      assert.equal(typeof res.body.error, 'string');
    });
  }

  test('битый JSON — 400', async () => {
    await authed('post', '/api/tasks/')
      .set('Content-Type', 'application/json')
      .send('{bad')
      .expect(400);
  });
});

describe('валидация GET', () => {
  test('без runId — 400', async () => {
    await authed('get', '/api/tasks/').expect(400);
  });

  test('runId с пробелом — 400', async () => {
    await authed('get', '/api/tasks/?runId=a%20b').expect(400);
  });

  test('id не UUID — 400', async () => {
    await authed('get', '/api/tasks/not-a-uuid/').expect(400);
  });
});

describe('валидация PATCH', () => {
  let url;

  before(async () => {
    const task = await createTask();

    url = `/api/tasks/${task.id}/`;
  });

  after(async () => {
    await authed('delete', url);
  });

  test('пустой PATCH — 400', async () => {
    await authed('patch', url).send({}).expect(400);
  });

  test('done строкой — 400', async () => {
    await authed('patch', url).send({ done: 'true' }).expect(400);
  });

  test('лишнее поле — 400', async () => {
    await authed('patch', url).send({ done: true, runId: 'x' }).expect(400);
  });
});

describe('недоступная БД', () => {
  test('ошибка БД — 503', async () => {
    const deadRepo = createRepo('postgres://nobody:nothing@127.0.0.1:1/none');

    const deadApp = createApp({ config, repo: deadRepo, logger: false });

    await request(deadApp)
      .get(`/api/tasks/?runId=${runId}`)
      .set('Authorization', `Bearer ${config.token}`)
      .expect(503, { error: 'база данных недоступна' });

    await deadRepo.close();
  });
});
