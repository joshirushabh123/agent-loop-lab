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

test('price rejects bad input', async () => {
  const res = await request(app).get('/api/price?amount=abc');
  assert.equal(res.status, 400);
});