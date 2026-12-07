'use strict';

const createError = require('http-errors');

const { DbError } = require('../db.error');

function isBodyParserError(err) {
  return err.type?.startsWith('entity.') || err.type === 'charset.unsupported';
}

function toResponse(err) {
  if (err instanceof DbError) {
    console.error(err.message);

    return [503, 'база данных недоступна'];
  }

  if (isBodyParserError(err)) {
    return [400, 'некорректное тело запроса'];
  }

  if (createError.isHttpError(err) && err.expose) {
    return [err.status, err.message];
  }

  console.error(err);

  return [500, 'внутренняя ошибка сервера'];
}

function notFoundHandler(req, res, next) {
  next(createError(404, 'не найдено'));
}

function errorHandler(err, req, res, next) {
  const [status, message] = toResponse(err);

  res.status(status).json({ error: message });
}

module.exports = { notFoundHandler, errorHandler };
