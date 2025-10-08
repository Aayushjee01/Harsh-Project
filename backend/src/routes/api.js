import { Router } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import { get, run, all, runInTransaction } from '../db.js';

dotenv.config();

export const router = Router();

function signToken(payload) {
  const secret = process.env.JWT_SECRET || 'devsecret';
  return jwt.sign(payload, secret, { expiresIn: '2h' });
}

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    const secret = process.env.JWT_SECRET || 'devsecret';
    const data = jwt.verify(token, secret);
    req.user = data;
    next();
  } catch (e) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

// POST /api/login
router.post('/login', async (req, res) => {
  const { cardNumber, pin } = req.body || {};
  if (!cardNumber || !pin) return res.status(400).json({ error: 'cardNumber and pin required' });
  try {
    const user = await get('SELECT id, name, balance, pin FROM users WHERE card_number = ?', [cardNumber]);
    if (!user || String(user.pin) !== String(pin)) {
      return res.status(401).json({ error: 'Invalid card or PIN' });
    }
    const token = signToken({ userId: user.id, name: user.name });
    res.json({ token, user: { id: user.id, name: user.name, balance: user.balance } });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/balance/:userId
router.get('/balance/:userId', auth, async (req, res) => {
  const { userId } = req.params;
  if (Number(req.user.userId) !== Number(userId)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const user = await get('SELECT balance, name FROM users WHERE id = ?', [userId]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ balance: user.balance, name: user.name });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/deposit
router.post('/deposit', auth, async (req, res) => {
  const { amount } = req.body || {};
  const userId = req.user.userId;
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return res.status(400).json({ error: 'Invalid amount' });
  try {
    await runInTransaction(async (conn) => {
      await run('UPDATE users SET balance = balance + ? WHERE id = ?', [value, userId], conn);
      await run('INSERT INTO transactions (user_id, type, amount) VALUES (?, ?, ?)', [userId, 'deposit', value], conn);
    });
    const row = await get('SELECT balance FROM users WHERE id = ?', [userId]);
    res.json({ balance: row.balance });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/withdraw
router.post('/withdraw', auth, async (req, res) => {
  const { amount } = req.body || {};
  const userId = req.user.userId;
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) return res.status(400).json({ error: 'Invalid amount' });
  try {
    await runInTransaction(async (conn) => {
      const user = await get('SELECT balance FROM users WHERE id = ?', [userId], conn);
      if (!user) throw new Error('User not found');
      if (Number(user.balance) < value) {
        const err = new Error('Insufficient funds');
        err.status = 400;
        throw err;
      }
      await run('UPDATE users SET balance = balance - ? WHERE id = ?', [value, userId], conn);
      await run('INSERT INTO transactions (user_id, type, amount) VALUES (?, ?, ?)', [userId, 'withdraw', value], conn);
    });
    const row = await get('SELECT balance FROM users WHERE id = ?', [userId]);
    res.json({ balance: row.balance });
  } catch (e) {
    const status = e.status || 500;
    res.status(status).json({ error: e.message || 'Server error' });
  }
});

// GET /api/transactions/:userId
router.get('/transactions/:userId', auth, async (req, res) => {
  const { userId } = req.params;
  if (Number(req.user.userId) !== Number(userId)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const rows = await all(
      'SELECT id, type, amount, date FROM transactions WHERE user_id = ? ORDER BY date DESC, id DESC LIMIT 10',
      [userId]
    );
    res.json({ transactions: rows });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});


