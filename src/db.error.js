'use strict';

class DbError extends Error {
  constructor(cause) {
    super(`Ошибка БД: ${cause?.message}`, { cause });
    this.name = 'DbError';
  }
}

module.exports = { DbError };
