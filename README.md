# Список дел: Express и база данных

Веб-приложение для ведения списка дел. После ввода токена пользователь видит сведения об авторе и может добавлять, переименовывать, отмечать выполненными и удалять дела. Сервер написан на Node.js и Express, клиент — на React (сборка Vite), данные хранятся в PostgreSQL и сохраняются после перезапуска.


## Версии

| Компонент  | Версия |
|------------|--------|
| Node.js    | 24 LTS (минимум 22.9) |
| PostgreSQL | 17 |
| Express    | 5 |
| React      | 19 |
| Vite       | 7 |


## Структура приложения

```
src/                           сервер
  server.js                      запуск HTTP/HTTPS
  app/
    app.js                       сборка приложения и /api
    app.config.js                переменные окружения (zod)
    errors.middleware.js         ошибки → {"error": "..."}
  tasks/
    tasks.router.js              маршруты /api/tasks
    tasks.schemas.js             схемы запросов (zod)
    tasks.repository.js          запросы к PostgreSQL
  auth.middleware.js             проверка Bearer-токена
  db.error.js                    ошибка БД → 503
client/src/App/                React-клиент, папки повторяют дерево компонентов
  Auth/                          Auth.provider, Auth.context, Auth.constants
  shared/                        Button, Card, TextInput, InlineForm, ErrorMessage
  Screen/
    LoginForm/
    Workspace/
      Api/                       Api.provider, Api.client, Api.error
      AuthorCard/
      RunIdForm/
      Tasks/                     Tasks.context, общая мутация
        AddTaskForm/
        TaskList/
          TaskItem/
            DoneCheckbox/
            TitleEditor/
            DeleteTaskButton/
db/schema.sql   схема таблицы
scripts/        инициализация БД и роль проверяющего
test/           интеграционные тесты API
```

В папке компонента лежат его стили (CSS-модуль), константы и `hooks/` с хуками, которые нужны только ему. Общее для нескольких компонентов поднимается к их ближайшему общему предку. Суффикс в имени файла (`.context`, `.provider`, `.constants`, `.client`, `.middleware`, `.router`, `.repository`) отделяет служебные модули от рабочих.

Сервер отдаёт собранный клиент из `dist/` и API под `/api/`. Каждый запрос API обращается к БД напрямую, кэша нет, поэтому изменения, сделанные в таблице вручную, сразу видны через API. Клиент перечитывает список, когда пользователь возвращается на вкладку.


## Схема данных

Таблица `tasks`:

| Поле         | Тип            | Назначение |
|--------------|----------------|------------|
| `id`         | `uuid`, PK     | назначает сервер (`gen_random_uuid()`) |
| `ownerLogin` | `varchar(64)`  | логин автора из конфигурации |
| `title`      | `varchar(200)` | название, 1–200 символов после `trim` |
| `done`       | `boolean`      | выполнено, по умолчанию `false` |
| `runId`      | `varchar(64)`  | метка запуска, `[A-Za-z0-9_-]{1,64}` |
| `createdAt`  | `timestamptz`  | время создания, в API — UTC ISO 8601 |

Ограничения `CHECK` повторяют правила API, поэтому некорректную строку нельзя записать и напрямую. Индекс по `("ownerLogin", "runId", "createdAt")` ускоряет выборку списка.


## HTTP-интерфейс

| Метод и путь             | Ответ |
|--------------------------|-------|
| `GET /login/`            | `200`, логин текстом, без токена |
| `GET /api/author/`       | `200`, `{"login", "fullName"}` |
| `POST /api/tasks/`       | `201`, созданное дело |
| `GET /api/tasks/?runId=` | `200`, массив дел |
| `GET /api/tasks/:id/`    | `200`, дело |
| `PATCH /api/tasks/:id/`  | `200`, обновлённое дело |
| `DELETE /api/tasks/:id/` | `204` |

Ошибки возвращаются как `{"error": "..."}`: `400` — некорректный запрос, `401` — неверный токен, `404` — дело не найдено, `503` — ошибка БД.

Запрос к API проходит три шага. Сначала проверяется токен: без него дальше ничего не выполняется. Затем тело, параметры и строка запроса сверяются со схемами zod: лишние поля, пустой `PATCH`, `done` не логического типа и неверный `runId` дают `400`. Наконец выполняется параметризованный SQL-запрос, всегда с условием по `ownerLogin`, так что чужие дела недоступны.


## Проверка работы с БД

Проверяющий получает логин и пароль роли `todo_reviewer` и подключается к той же базе любым клиентом PostgreSQL. При ручной вставке достаточно указать `ownerLogin`, `title` и `runId`: остальные поля заполнятся значениями по умолчанию.

```sql
INSERT INTO tasks ("ownerLogin", "title", "runId") VALUES ('<MOODLE_LOGIN>', 'Из БД', 'check');
UPDATE tasks SET "done" = true WHERE "runId" = 'check';
DELETE FROM tasks WHERE "runId" = 'check';
```


## Установка

Скопируйте `.env.example` в `.env` и укажите логин, ФИО, токен и строку подключения к БД. Токен удобно сгенерировать командой `openssl rand -hex 32`.

```bash
npm ci
cp .env.example .env
npm run build
```


## Инициализация БД

Первый скрипт создаёт таблицу, второй — роль проверяющего. Эта роль может читать, добавлять, изменять и удалять строки только в `tasks`, а создавать объекты и читать другие таблицы не может.

```bash
npm run db:init
npm run db:reviewer
```


## Запуск

```bash
npm start            # сервер на PORT (по умолчанию 3000)
npm run dev:client   # клиент с горячей перезагрузкой, API проксируется на :3000
npm test             # тесты API на реальной БД
```

Локально всё поднимается в Docker:

```bash
docker compose up -d --build
```

HTTPS обеспечивает Caddy: он сам получает сертификат Let's Encrypt для домена из переменной `DOMAIN`. Другой вариант — задать `TLS_CERT_FILE` и `TLS_KEY_FILE`, тогда сервер сам примет HTTPS.

```bash
DOMAIN=todo.example.ru docker compose --profile https up -d --build
```


### Веб-админка PostgreSQL

На VPS Adminer подключается к сети `exam_proxy`, а Nginx проксирует `/exam/admin/` на `adminer:8080`. Запуск — `docker compose up -d adminer`. Для входа выберите PostgreSQL, сервер `db`, базу `todo` и роль `todo_reviewer`. Пароль берётся из серверного `.env`.

## Размещение БД

Условия сверены по официальным источникам 7 декабря 2026 года.

| Площадка | СУБД и оплата | Хранение и подключение | Практическая проверка | Источник |
|---|---|---|---|---|
| Helios (ИТМО) | Учебный PostgreSQL на кафедральном сервере | Кафедра указывает хост `pg` и базу `studs`. Квота, возможность внешнего подключения и выдачи отдельной роли не установлены. | Подтверждён SSH-доступ к Helios. Подключение приложения к БД не проверялось. | [Кафедра ВТ ИТМО](https://se.ifmo.ru/courses/programming) |
| Рег.облако (Россия) | PostgreSQL 17 в Docker на существующем VPS. VPS тарифицируется почасово, пробное предложение действует до трёх месяцев. | Данные хранятся на диске VPS в томе Docker. Снаружи PostgreSQL доступен через SSH-туннель, порт 5432 привязан к loopback. | Развёрнуто приложение. Проверены чтение и добавление под ролью `todo_reviewer`, изменение и удаление через приложение. | [VPS](https://reg.cloud/services/vps-vds), [цены](https://reg.cloud/support/cloud/billing/stoimost-uslug-iaas-v-publichnom-oblake-reg-ru), [пробный период](https://reg.cloud/services/free-tier/cloud-server) |
| Neon Free | PostgreSQL, постоянный бесплатный тариф без карты | 1 ГБ на проект, 100 CU-часов и 5 ГБ сетевого трафика в месяц. После 5 минут простоя вычисления останавливаются до следующего запроса. Подключение через TLS. | Проверены условия тарифа по документации. Тестовая БД не создавалась. | [Тарифы](https://neon.com/pricing), [подключение](https://neon.com/docs/connect/connect-from-any-app) |

Выбран существующий VPS в Рег.облаке. Express и PostgreSQL работают там в Docker Compose, а Nginx принимает HTTPS. Клиент собран с `APP_BASE=/exam/`. Nginx снимает префикс `/exam/` и передаёт запросы приложению по общей Docker-сети. Отдельная роль PostgreSQL даёт проверяющему доступ к учебной таблице `tasks`.

Публичный адрес приложения — [tenko.space/exam/](https://tenko.space/exam/). Публичные маршруты API и `/login/` доступны с префиксом `/exam`.
