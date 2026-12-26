const express = require('express');
const pool = require('../config/database');
const { httpError, checkId, checkText, checkOptionalText } = require('../utils/validate');

const router = express.Router();

// JOIN adds the category details to each product
const SELECT_PRODUCTS = `
  SELECT p.*, c.name AS category_name, c.description AS category_description
  FROM products p
  JOIN categories c ON p.category_id = c.id`;

async function validateProduct(body = {}) {
  const name = checkText(body.name, 'name', 150);
  const description = checkOptionalText(body.description, 'description', 1000);
  const image = checkOptionalText(body.image, 'image', 255);
  const { price, stock, category_id } = body;

  if (typeof price !== 'number' || price < 0 || price > 99999999.99) {
    throw httpError(400, 'price must be a number from 0 to 99999999.99');
  }
  if (!Number.isInteger(stock) || stock < 0 || stock > 2147483647) {
    throw httpError(400, 'stock must be a whole number, 0 or more');
  }
  if (!Number.isInteger(category_id) || category_id < 1) {
    throw httpError(400, 'category_id must be a positive integer');
  }

  const [rows] = await pool.execute('SELECT id FROM categories WHERE id = ?', [category_id]);
  if (rows.length === 0) throw httpError(400, 'category_id does not exist');

  return [name, description, price, stock, image, category_id];
}

async function findProduct(id) {
  const [rows] = await pool.execute(`${SELECT_PRODUCTS} WHERE p.id = ?`, [id]);
  if (rows.length === 0) throw httpError(404, 'Product not found');
  return rows[0];
}

// GET /api/products  (optional: ?search=laptop  ?category_id=1)
router.get('/', async (req, res, next) => {
  try {
    const { search, category_id } = req.query;
    const conditions = [];
    const values = [];

    if (search !== undefined) {
      if (typeof search !== 'string') throw httpError(400, 'search must be text');
      conditions.push('p.name LIKE ?');
      values.push(`%${search}%`);
    }
    if (category_id !== undefined) {
      conditions.push('p.category_id = ?');
      values.push(checkId(category_id));
    }

    const where = conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
    const [rows] = await pool.execute(`${SELECT_PRODUCTS}${where} ORDER BY p.id`, values);
    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
});

// GET /api/products/:id
router.get('/:id', async (req, res, next) => {
  try {
    const product = await findProduct(checkId(req.params.id));
    res.json({ success: true, data: product });
  } catch (error) { next(error); }
});

// POST /api/products
router.post('/', async (req, res, next) => {
  try {
    const values = await validateProduct(req.body);
    const [result] = await pool.execute(
      `INSERT INTO products (name, description, price, stock, image, category_id)
       VALUES (?, ?, ?, ?, ?, ?)`, values);
    res.status(201).json({ success: true, data: await findProduct(result.insertId) });
  } catch (error) { next(error); }
});

// PUT /api/products/:id
router.put('/:id', async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    await findProduct(id);
    const values = await validateProduct(req.body);
    await pool.execute(
      `UPDATE products SET name = ?, description = ?, price = ?, stock = ?, image = ?, category_id = ?
       WHERE id = ?`, [...values, id]);
    res.json({ success: true, data: await findProduct(id) });
  } catch (error) { next(error); }
});

// DELETE /api/products/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const id = checkId(req.params.id);
    await findProduct(id);
    await pool.execute('DELETE FROM products WHERE id = ?', [id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) { next(error); }
});

module.exports = router;
