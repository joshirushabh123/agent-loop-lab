import { test } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app, applyDiscount } from '../src/app.js';

test('health returns ok', async () => {
  const res = await request(app).get('/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
});

test('applyDiscount takes a percentage off', () => {
  assert.equal(applyDiscount(100, 20), 80);
  assert.equal(applyDiscount(19.99, 0), 19.99);
});

test('price applies percentage discount', async () => {
  const res = await request(app).get('/api/price?amount=100&discount=20');
  assert.equal(res.status, 200);
  assert.equal(res.body.total, 80);
});

test('price rejects discount over 100', async () => {
  const res = await request(app).get('/api/price?amount=100&discount=101');
  assert.equal(res.status, 400);
});

test('price without discount param returns the full amount', async () => {
  const res = await request(app).get('/api/price?amount=19.99');
  assert.equal(res.status, 200);
  assert.equal(res.body.total, 19.99);
});

test('price rejects bad input', async () => {
  const res = await request(app).get('/api/price?amount=abc');
  assert.equal(res.status, 400);
});

// Set FEATURE_COUPONS for one test and restore the previous value afterwards.
async function withCouponsFlag(value, fn) {
  const prev = process.env.FEATURE_COUPONS;
  if (value === undefined) delete process.env.FEATURE_COUPONS;
  else process.env.FEATURE_COUPONS = value;
  try {
    await fn();
  } finally {
    if (prev === undefined) delete process.env.FEATURE_COUPONS;
    else process.env.FEATURE_COUPONS = prev;
  }
}

test('name is returned when feature flag is on', () =>
  withCouponsFlag('on', async () => {
    const res = await request(app).get('/name');
    assert.equal(res.status, 200);
    assert.equal(res.body.name, 'John');
  }));

test('name returns 404 when feature flag is off', () =>
  withCouponsFlag('off', async () => {
    const res = await request(app).get('/name');
    assert.equal(res.status, 404);
  }));

test('name returns 404 when feature flag is unset', () =>
  withCouponsFlag(undefined, async () => {
    const res = await request(app).get('/name');
    assert.equal(res.status, 404);
  }));
