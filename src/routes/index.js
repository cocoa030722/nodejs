const { Router } = require('express');
const db = require('../config/database');

const router = Router();

router.get('/health', async (_req, res) => {
  const result = { status: 'ok', db: 'unknown', timestamp: new Date().toISOString() };
  try {
    const { error } = await db.getClient().from('test').select('id').limit(1);
    result.db = error ? 'error' : 'ok';
    if (error) result.dbError = error.message;
  } catch (err) {
    result.db = 'error';
    result.dbError = err.message;
  }
  res.json(result);
});

// Read all
router.get('/test', async (req, res, next) => {
  try {
    const { data, error } = await db.getClient().from('test').select('*').order('id', { ascending: true });
    if (error) throw error;
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// Create
router.post('/test', async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'text는 필수입니다.' });
    const { data, error } = await db.getClient().from('test').insert({ text: text.trim() }).select().single();
    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
});

// Update
router.put('/test/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { text } = req.body;
    if (!text || !text.trim()) return res.status(400).json({ error: 'text는 필수입니다.' });
    const { data, error } = await db.getClient().from('test').update({ text: text.trim() }).eq('id', id).select().single();
    if (error) throw error;
    if (!data) return res.status(404).json({ error: '행을 찾을 수 없습니다.' });
    res.json(data);
  } catch (err) {
    next(err);
  }
});

// Delete
router.delete('/test/:id', async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const { error } = await db.getClient().from('test').delete().eq('id', id);
    if (error) throw error;
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
