'use strict';

const crypto = require('node:crypto');
const createError = require('http-errors');

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest();
}

function extractBearerToken(header = '') {
  const [scheme, token, ...rest] = header.trim().split(/\s+/);

  const isBearer = scheme?.toLowerCase() === 'bearer';
  const isSingleToken = Boolean(token) && rest.length === 0;

  return isBearer && isSingleToken ? token : null;
}

function bearerAuth(expectedToken) {
  const expected = sha256(expectedToken);

  return (req, res, next) => {
    const token = extractBearerToken(req.get('authorization'));

    const valid = token !== null && crypto.timingSafeEqual(sha256(token), expected);

    if (!valid) {
      res.set('WWW-Authenticate', 'Bearer');

      return next(createError(401, 'неверный или отсутствующий токен'));
    }

    next();
  };
}

module.exports = { bearerAuth };
