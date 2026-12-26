const express = require('express');
const pool = require('../config/database');
const { httpError, checkId, checkText, checkOptionalText } = require('../utils/validate');

const router = express.Router();

function validateCategory(body = {}) {
  return {
    name: checkText(body.name, 'name', 100),
    description: checkOptionalText(body.description, 'description', 1000)
  };
}

async function findCategory(id) {
  const [rows] = await pool.execute('SELECT * FROM categories WHERE id = ?', [id]);
  if (rows.length === 0) throw httpError(404, 'Category not found');
  return rows[0];
}

// GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM categories ORDER BY id');
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
});

// GET /api/categories/:id
router.get('/:id', async (req, res, next) => {
  try {
    const category = await findCategory(checkId(req.params.id));
    res.json({ success: true, data: category });
  } catch (error) { next(error); }
});

// POST /api/categories
router.post('/', async (req, res, next) => {
  try {
    const { name, description } = validateCategory(req.body);
    const [result] = await pool.execute(
      'INSERT INTO categories (name, description) VALUES (?, ?)', [name, description]);
    res.status(201).json({ success: true, data: await findCategory(result.insertId) });
  } catch (error) { next(error); }
});

// PUT /api/categories/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    await findCategory(id);
    const { name, description } = validateCategory(req.body);
    await pool.execute(
      'UPDATE categories SET name = ?, description = ? WHERE id = ?', [name, description, id]);
    res.json({ success: true, data: await findCategory(id) });
  } catch (error) { next(error); }
});

// DELETE /api/categories/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    await findCategory(id);

    const [rows] = await pool.execute(
      'SELECT COUNT(*) AS total FROM products WHERE category_id = ?', [id]);
    if (rows[0].total > 0) throw httpError(409, 'Cannot delete a category that still has products');

    await pool.execute('DELETE FROM categories WHERE id = ?', [id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) { next(error); }
});

module.exports = router;
