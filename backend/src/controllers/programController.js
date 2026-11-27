import { getDb } from '../config/db.js';

/**
 * Get all programs
 */
export const getAllPrograms = async (req, res, next) => {
  try {
    const db = getDb();
    const [list] = await db.query('SELECT * FROM programs ORDER BY order_num ASC, id ASC');
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

/**
 * Get program by ID
 */
export const getProgramById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const [rows] = await db.execute('SELECT * FROM programs WHERE id = ?', [id]);
    if (!rows[0]) {
      return res.status(404).json({ success: false, message: 'Program tidak ditemukan.' });
    }
    return res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * Create a new program (Admin)
 */
export const createProgram = async (req, res, next) => {
  try {
    const {
      badge, title_jp, title, description,
      detail_1_label, detail_1_val,
      detail_2_label, detail_2_val,
      detail_3_label, detail_3_val,
      detail_4_label, detail_4_val,
      order_num, image_url
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Nama program wajib diisi.' });
    }

    let finalImageUrl = image_url || '';
    if (req.file) {
      const filePath = req.file.path.replace(/\\/g, '/');
      const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
      finalImageUrl = baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }

    const db = getDb();
    const [result] = await db.execute(
      `INSERT INTO programs (
        badge, title_jp, title, description,
        detail_1_label, detail_1_val,
        detail_2_label, detail_2_val,
        detail_3_label, detail_3_val,
        detail_4_label, detail_4_val,
        image_url, order_num
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        badge || 'Program',
        title_jp || '',
        title.trim(),
        description || '',
        detail_1_label || '',
        detail_1_val || '',
        detail_2_label || '',
        detail_2_val || '',
        detail_3_label || '',
        detail_3_val || '',
        detail_4_label || '',
        detail_4_val || '',
        finalImageUrl,
        parseInt(order_num || 0)
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Program berhasil ditambahkan!',
      data: { id: result.insertId }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update program (Admin)
 */
export const updateProgram = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      badge, title_jp, title, description,
      detail_1_label, detail_1_val,
      detail_2_label, detail_2_val,
      detail_3_label, detail_3_val,
      detail_4_label, detail_4_val,
      order_num, image_url
    } = req.body;

    const db = getDb();
    const [existing] = await db.execute('SELECT * FROM programs WHERE id = ?', [id]);
    if (!existing[0]) {
      return res.status(404).json({ success: false, message: 'Program tidak ditemukan.' });
    }

    let finalImageUrl = image_url !== undefined ? image_url : existing[0].image_url;
    if (req.file) {
      const filePath = req.file.path.replace(/\\/g, '/');
      const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
      finalImageUrl = baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }

    await db.execute(
      `UPDATE programs SET 
        badge = ?, title_jp = ?, title = ?, description = ?,
        detail_1_label = ?, detail_1_val = ?,
        detail_2_label = ?, detail_2_val = ?,
        detail_3_label = ?, detail_3_val = ?,
        detail_4_label = ?, detail_4_val = ?,
        image_url = ?, order_num = ?
       WHERE id = ?`,
      [
        badge || existing[0].badge,
        title_jp !== undefined ? title_jp : existing[0].title_jp,
        title || existing[0].title,
        description !== undefined ? description : existing[0].description,
        detail_1_label !== undefined ? detail_1_label : existing[0].detail_1_label,
        detail_1_val !== undefined ? detail_1_val : existing[0].detail_1_val,
        detail_2_label !== undefined ? detail_2_label : existing[0].detail_2_label,
        detail_2_val !== undefined ? detail_2_val : existing[0].detail_2_val,
        detail_3_label !== undefined ? detail_3_label : existing[0].detail_3_label,
        detail_3_val !== undefined ? detail_3_val : existing[0].detail_3_val,
        detail_4_label !== undefined ? detail_4_label : existing[0].detail_4_label,
        detail_4_val !== undefined ? detail_4_val : existing[0].detail_4_val,
        finalImageUrl,
        order_num !== undefined ? parseInt(order_num) : existing[0].order_num,
        id
      ]
    );

    return res.status(200).json({
      success: true,
      message: 'Program berhasil diperbarui!'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete program (Admin)
 */
export const deleteProgram = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    const [result] = await db.execute('DELETE FROM programs WHERE id = ?', [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Program tidak ditemukan.' });
    }
    return res.status(200).json({ success: true, message: 'Program berhasil dihapus!' });
  } catch (error) {
    next(error);
  }
};
