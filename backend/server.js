const express = require('express');
const cors    = require('cors');
const path    = require('path');
const db      = require('./db');
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../frontend/public')));

// ── Helpers ───────────────────────────────────────────────────
function validateItems(items) {
  const errors = [];
  if (!Array.isArray(items) || items.length === 0) {
    errors.push('At least one item is required.');
    return errors;
  }
  items.forEach((item, i) => {
    const n = i + 1;
    if (!item.item_name || String(item.item_name).trim() === '')
      errors.push(`Item ${n}: name is required.`);
    if (!item.item_type_id || isNaN(Number(item.item_type_id)))
      errors.push(`Item ${n}: valid item type is required.`);
  });
  return errors;
}

// ── GET /api/item-types ───────────────────────────────────────
app.get('/api/item-types', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM item_types ORDER BY type_name');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch item types.' });
  }
});

// ── GET /api/items ────────────────────────────────────────────
//   Returns all items with JOIN to item_types and purchases
app.get('/api/items', async (req, res) => {
  try {
    const sql = `
      SELECT
        i.id,
        i.purchase_id,
        i.item_name,
        it.type_name          AS item_type,
        p.purchase_date,
        i.stock_available,
        i.created_at
      FROM items i
      JOIN item_types it  ON i.item_type_id  = it.id
      JOIN purchases  p   ON i.purchase_id   = p.id
      ORDER BY p.purchase_date DESC, i.id DESC
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch items.' });
  }
});

// ── GET /api/purchases ────────────────────────────────────────
//   Grouped view: each purchase with its items
app.get('/api/purchases', async (req, res) => {
  try {
    const [purchases] = await db.query(
      'SELECT * FROM purchases ORDER BY purchase_date DESC, id DESC'
    );
    if (purchases.length === 0) return res.json([]);

    const purchaseIds = purchases.map(p => p.id);
    const [items] = await db.query(
      `SELECT i.*, it.type_name AS item_type
       FROM items i
       JOIN item_types it ON i.item_type_id = it.id
       WHERE i.purchase_id IN (?)
       ORDER BY i.id ASC`,
      [purchaseIds]
    );

    const result = purchases.map(p => ({
      ...p,
      items: items.filter(item => item.purchase_id === p.id),
    }));
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch purchases.' });
  }
});

// ── POST /api/purchases ───────────────────────────────────────
//   Create one purchase with multiple items
app.post('/api/purchases', async (req, res) => {
  const { purchase_date, items } = req.body;

  // Validate date
  if (!purchase_date || isNaN(Date.parse(purchase_date))) {
    return res.status(400).json({ error: 'Valid purchase date is required.' });
  }

  // Validate items
  const itemErrors = validateItems(items);
  if (itemErrors.length > 0) {
    return res.status(400).json({ errors: itemErrors });
  }

  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();

    // Insert purchase
    const [purchaseResult] = await conn.query(
      'INSERT INTO purchases (purchase_date) VALUES (?)',
      [purchase_date]
    );
    const purchaseId = purchaseResult.insertId;

    // Insert items
    for (const item of items) {
      await conn.query(
        'INSERT INTO items (purchase_id, item_name, item_type_id, stock_available) VALUES (?, ?, ?, ?)',
        [
          purchaseId,
          String(item.item_name).trim(),
          Number(item.item_type_id),
          item.stock_available ? 1 : 0,
        ]
      );
    }

    await conn.commit();
    res.status(201).json({ message: 'Purchase saved.', purchase_id: purchaseId });
  } catch (err) {
    await conn.rollback();
    console.error(err);
    res.status(500).json({ error: 'Failed to save purchase.' });
  } finally {
    conn.release();
  }
});

// ── PUT /api/items/:id ────────────────────────────────────────
app.put('/api/items/:id', async (req, res) => {
  const { id } = req.params;
  const { item_name, item_type_id, stock_available } = req.body;

  if (!item_name || String(item_name).trim() === '')
    return res.status(400).json({ error: 'Item name is required.' });
  if (!item_type_id || isNaN(Number(item_type_id)))
    return res.status(400).json({ error: 'Valid item type is required.' });

  try {
    await db.query(
      'UPDATE items SET item_name=?, item_type_id=?, stock_available=? WHERE id=?',
      [String(item_name).trim(), Number(item_type_id), stock_available ? 1 : 0, id]
    );
    res.json({ message: 'Item updated.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update item.' });
  }
});

// ── DELETE /api/items/:id ─────────────────────────────────────
app.delete('/api/items/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM items WHERE id=?', [id]);
    res.json({ message: 'Item deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete item.' });
  }
});

// ── DELETE /api/purchases/:id ─────────────────────────────────
app.delete('/api/purchases/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await db.query('DELETE FROM purchases WHERE id=?', [id]);
    res.json({ message: 'Purchase deleted.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete purchase.' });
  }
});

// ── Fallback SPA route ────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/public/index.html'));
});

app.listen(PORT, () =>
  console.log(`✅  Server running on http://localhost:${PORT}`)
);
