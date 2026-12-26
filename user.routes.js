const express = require('express');
const pool = require('../config/database');
const { httpError, checkId, checkText } = require('../utils/validate');

const router = express.Router();

function validateUser(body = {}) {
  const name = checkText(body.name, 'name', 100);
  const email = checkText(body.email, 'email', 150);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw httpError(400, 'email is not valid');
  return { name, email };
}

async function findUser(id) {
  const [rows] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
  if (rows.length === 0) throw httpError(404, 'User not found');
  return rows[0];
}

// GET /api/users
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM users ORDER BY id');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
});

// GET /api/users/:id
router.get('/:id', async (req, res, next) => {
  try {
    const user = await findUser(checkId(req.params.id));
    res.json({ success: true, data: user });
  } catch (error) { next(error); }
});

// POST /api/users
router.post('/', async (req, res, next) => {
  try {
    const { name, email } = validateUser(req.body);
    const [result] = await pool.execute('INSERT INTO users (name, email) VALUES (?, ?)', [name, email]);
    res.status(201).json({ success: true, data: await findUser(result.insertId) });
  } catch (error) { next(error); }
});

// PUT /api/users/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    await findUser(id);
    const { name, email } = validateUser(req.body);
    await pool.execute('UPDATE users SET name = ?, email = ? WHERE id = ?', [name, email, id]);
    res.json({ success: true, data: await findUser(id) });
  } catch (error) { next(error); }
});

// DELETE /api/users/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    await findUser(id);
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    res.json({ success: true, message: 'User deleted' });
  } catch (error) { next(error); }
});

module.exports = router;
