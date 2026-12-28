import express from 'express';

export const app = express();

const flags = { coupons: process.env.FEATURE_COUPONS === 'on' };

app.get('/health', (req, res) => {
  res.json({ status: 'ok', version: process.env.RENDER_GIT_COMMIT ?? 'local' });
});

export function applyDiscount(amount, percent) {
  return Math.round(amount * (1 - percent / 100) * 100) / 100;
}

app.get('/api/price', (req, res) => {
  const amount = Number(req.query.amount);
  const discount = Number(req.query.discount ?? 0);
  if (!Number.isFinite(amount) || amount < 0 ||
      !Number.isFinite(discount) || discount < 0 || discount > 100) {
    return res.status(400).json({ error: 'amount must be >= 0, discount 0–100' });
  }
  res.json({ amount, discount, total: applyDiscount(amount, discount) });
});

app.get('/name', (req, res) => {
  // Read the flag per request so it can be toggled without reloading the module.
  if (process.env.FEATURE_COUPONS === 'on') {
    res.json({ status: 'ok', name: 'John' });
  } else {
    res.status(404).json({ error: 'Not found' });
  }
});
