import { getDb } from '../config/db.js';

/**
 * Get all site settings as a key-value dictionary
 */
export const getAllSettings = async (req, res, next) => {
  try {
    const db = getDb();
    const [rows] = await db.query('SELECT setting_key, setting_value FROM site_settings');
    const settings = {};
    rows.forEach(r => {
      settings[r.setting_key] = r.setting_value;
    });
    return res.status(200).json({ success: true, data: settings });
  } catch (error) {
    next(error);
  }
};

/**
 * Bulk or single update settings (Admin)
 */
export const updateSettings = async (req, res, next) => {
  try {
    const db = getDb();
    const body = req.body || {};

    // Check if hero image was uploaded
    if (req.files && req.files['hero_image']) {
      const filePath = req.files['hero_image'][0].path.replace(/\\/g, '/');
      const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
      body.hero_image = baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }

    // Check if about image was uploaded
    if (req.files && req.files['about_image']) {
      const filePath = req.files['about_image'][0].path.replace(/\\/g, '/');
      const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
      body.about_image = baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }

    // Check if hero background image was uploaded
    if (req.files && req.files['hero_bg_image']) {
      const filePath = req.files['hero_bg_image'][0].path.replace(/\\/g, '/');
      const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
      body.hero_bg_image = baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    }

    // Update or insert each key
    for (const [key, val] of Object.entries(body)) {
      if (typeof val === 'string' || typeof val === 'number') {
        await db.execute(
          `INSERT INTO site_settings (setting_key, setting_value) 
           VALUES (?, ?) 
           ON DUPLICATE KEY UPDATE setting_value = ?`,
          [key, String(val), String(val)]
        );
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Pengaturan website berhasil disimpan!'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all site statistics
 */
export const getAllStatistics = async (req, res, next) => {
  try {
    const db = getDb();
    const [list] = await db.query('SELECT * FROM site_statistics ORDER BY order_num ASC, id ASC');
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

/**
 * Update statistic item (Admin)
 */
export const updateStatistic = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { icon, number, suffix, label, order_num } = req.body;

    const db = getDb();
    const [result] = await db.execute(
      `UPDATE site_statistics SET icon = ?, number = ?, suffix = ?, label = ?, order_num = ? WHERE id = ?`,
      [icon || 'plane', number || '0', suffix || '', label || '', parseInt(order_num || 0), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Data statistik tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, message: 'Statistik berhasil diperbarui!' });
  } catch (error) {
    next(error);
  }
};

/**
 * Create statistic item (Admin)
 */
export const createStatistic = async (req, res, next) => {
  try {
    const { icon, number, suffix, label, order_num } = req.body;
    const db = getDb();
    const [result] = await db.execute(
      `INSERT INTO site_statistics (icon, number, suffix, label, order_num) VALUES (?, ?, ?, ?, ?)`,
      [icon || 'plane', number || '0', suffix || '', label || '', parseInt(order_num || 0)]
    );
    return res.status(201).json({ success: true, message: 'Statistik berhasil ditambahkan!', data: { id: result.insertId } });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete statistic item (Admin)
 */
export const deleteStatistic = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await db.execute('DELETE FROM site_statistics WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Statistik berhasil dihapus!' });
  } catch (error) {
    next(error);
  }
};
