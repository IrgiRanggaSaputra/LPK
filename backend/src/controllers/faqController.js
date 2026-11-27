import { getDb } from '../config/db.js';

/**
 * Get all FAQs
 */
export const getAllFaqs = async (req, res, next) => {
  try {
    const db = getDb();
    const [list] = await db.query('SELECT * FROM faqs ORDER BY order_num ASC, id ASC');
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

/**
 * Get FAQ by ID
 */
export const getFaqById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const [rows] = await db.execute('SELECT * FROM faqs WHERE id = ?', [id]);
    if (!rows[0]) {
      return res.status(404).json({ success: false, message: 'FAQ tidak ditemukan.' });
    }
    return res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * Create FAQ (Admin)
 */
export const createFaq = async (req, res, next) => {
  try {
    const { question, answer, order_num } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ success: false, message: 'Pertanyaan FAQ wajib diisi.' });
    }
    if (!answer || !answer.trim()) {
      return res.status(400).json({ success: false, message: 'Jawaban FAQ wajib diisi.' });
    }

    const db = getDb();
    const [result] = await db.execute(
      'INSERT INTO faqs (question, answer, order_num) VALUES (?, ?, ?)',
      [question.trim(), answer.trim(), parseInt(order_num || 0)]
    );

    return res.status(201).json({
      success: true,
      message: 'FAQ berhasil ditambahkan!',
      data: { id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update FAQ (Admin)
 */
export const updateFaq = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { question, answer, order_num } = req.body;

    if (!question || !question.trim()) {
      return res.status(400).json({ success: false, message: 'Pertanyaan FAQ wajib diisi.' });
    }
    if (!answer || !answer.trim()) {
      return res.status(400).json({ success: false, message: 'Jawaban FAQ wajib diisi.' });
    }

    const db = getDb();
    const [result] = await db.execute(
      'UPDATE faqs SET question = ?, answer = ?, order_num = ? WHERE id = ?',
      [question.trim(), answer.trim(), parseInt(order_num || 0), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'FAQ tidak ditemukan.' });
    }

    return res.status(200).json({
      success: true,
      message: 'FAQ berhasil diperbarui!'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete FAQ (Admin)
 */
export const deleteFaq = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const [result] = await db.execute('DELETE FROM faqs WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'FAQ tidak ditemukan.' });
    }
    return res.status(200).json({ success: true, message: 'FAQ berhasil dihapus!' });
  } catch (error) {
    next(error);
  }
};
