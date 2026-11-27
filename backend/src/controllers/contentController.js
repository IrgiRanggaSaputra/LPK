import { getDb } from '../config/db.js';

/**
 * Facilities Controllers
 */
export const getAllFacilities = async (req, res, next) => {
  try {
    const db = getDb();
    const [list] = await db.query('SELECT * FROM facilities ORDER BY order_num ASC, id ASC');
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

export const createFacility = async (req, res, next) => {
  try {
    let { title, description, icon, image_urls, order_num } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Judul fasilitas wajib diisi.' });
    }

    // Collect all uploaded files from upload.fields or upload.array or upload.single
    const files = [];
    if (req.files) {
      if (Array.isArray(req.files)) {
        files.push(...req.files);
      } else {
        if (req.files['facility_images']) files.push(...req.files['facility_images']);
        if (req.files['facility_image']) files.push(...req.files['facility_image']);
      }
    }
    if (req.file) files.push(req.file);

    const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
    const uploadedUrls = files.map(f => {
      const filePath = f.path.replace(/\\/g, '/');
      return baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    });

    let existing = [];
    if (image_urls && typeof image_urls === 'string') {
      existing = image_urls.split(',').map(s => s.trim()).filter(Boolean);
    }

    const finalImageUrls = [...existing, ...uploadedUrls].join(',');

    const db = getDb();
    const [result] = await db.execute(
      `INSERT INTO facilities (title, description, icon, image_urls, order_num) VALUES (?, ?, ?, ?, ?)`,
      [title.trim(), description || '', icon || 'home', finalImageUrls, parseInt(order_num || 0)]
    );

    return res.status(201).json({ success: true, message: 'Fasilitas berhasil ditambahkan!', data: { id: result.insertId } });
  } catch (error) {
    next(error);
  }
};

export const updateFacility = async (req, res, next) => {
  try {
    const { id } = req.params;
    let { title, description, icon, image_urls, order_num } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Judul fasilitas wajib diisi.' });
    }

    // Collect all uploaded files
    const files = [];
    if (req.files) {
      if (Array.isArray(req.files)) {
        files.push(...req.files);
      } else {
        if (req.files['facility_images']) files.push(...req.files['facility_images']);
        if (req.files['facility_image']) files.push(...req.files['facility_image']);
      }
    }
    if (req.file) files.push(req.file);

    const baseUrl = process.env.BASE_URL !== undefined ? process.env.BASE_URL : (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5000');
    const uploadedUrls = files.map(f => {
      const filePath = f.path.replace(/\\/g, '/');
      return baseUrl ? `${baseUrl}/${filePath}` : `/${filePath}`;
    });

    let existing = [];
    if (image_urls !== undefined && typeof image_urls === 'string') {
      existing = image_urls.split(',').map(s => s.trim()).filter(Boolean);
    }

    const finalImageUrls = [...existing, ...uploadedUrls].join(',');

    const db = getDb();
    const [result] = await db.execute(
      `UPDATE facilities SET title = ?, description = ?, icon = ?, image_urls = ?, order_num = ? WHERE id = ?`,
      [title.trim(), description || '', icon || 'home', finalImageUrls, parseInt(order_num || 0), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Fasilitas tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, message: 'Fasilitas berhasil diperbarui!' });
  } catch (error) {
    next(error);
  }
};

export const deleteFacility = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await db.execute('DELETE FROM facilities WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Fasilitas berhasil dihapus!' });
  } catch (error) {
    next(error);
  }
};

/**
 * Flow Steps Controllers
 */
export const getAllFlowSteps = async (req, res, next) => {
  try {
    const db = getDb();
    const [list] = await db.query('SELECT * FROM flow_steps ORDER BY order_num ASC, id ASC');
    return res.status(200).json({ success: true, data: list });
  } catch (error) {
    next(error);
  }
};

export const createFlowStep = async (req, res, next) => {
  try {
    const { step_num, title, description, order_num } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Judul langkah wajib diisi.' });
    }

    const db = getDb();
    const [result] = await db.execute(
      `INSERT INTO flow_steps (step_num, title, description, order_num) VALUES (?, ?, ?, ?)`,
      [step_num || '01', title.trim(), description || '', parseInt(order_num || 0)]
    );

    return res.status(201).json({ success: true, message: 'Langkah alur berhasil ditambahkan!', data: { id: result.insertId } });
  } catch (error) {
    next(error);
  }
};

export const updateFlowStep = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { step_num, title, description, order_num } = req.body;

    const db = getDb();
    const [result] = await db.execute(
      `UPDATE flow_steps SET step_num = ?, title = ?, description = ?, order_num = ? WHERE id = ?`,
      [step_num || '01', title.trim(), description || '', parseInt(order_num || 0), id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Langkah alur tidak ditemukan.' });
    }

    return res.status(200).json({ success: true, message: 'Langkah alur berhasil diperbarui!' });
  } catch (error) {
    next(error);
  }
};

export const deleteFlowStep = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await db.execute('DELETE FROM flow_steps WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Langkah alur berhasil dihapus!' });
  } catch (error) {
    next(error);
  }
};
