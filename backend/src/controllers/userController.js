import { getDb, hashPassword } from '../config/db.js';

/**
 * Self-healing helper to ensure 'name' and 'role' columns exist in users table
 */
const ensureUserColumnsExist = async (db) => {
  try {
    const [nameCol] = await db.query(`
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'name'
    `);
    if (nameCol.length === 0) {
      await db.query(`ALTER TABLE users ADD COLUMN name VARCHAR(100) DEFAULT 'Administrator' AFTER username`);
    }

    const [roleCol] = await db.query(`
      SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'
    `);
    if (roleCol.length === 0) {
      await db.query(`ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'Admin' AFTER name`);
    }
  } catch (err) {
    console.warn('⚠️ ensureUserColumnsExist warning:', err.message);
  }
};

/**
 * Get all admin users list
 */
export const getAllUsers = async (req, res, next) => {
  try {
    const db = getDb();
    await ensureUserColumnsExist(db);
    const [users] = await db.query(
      'SELECT id, username, COALESCE(name, "Administrator") as name, COALESCE(role, "Admin") as role, created_at FROM users ORDER BY id ASC'
    );
    return res.status(200).json({
      success: true,
      data: users
    });
  } catch (error) {
    // If somehow name or role is still missing, fallback to querying basic columns
    if (error.code === 'ER_BAD_FIELD_ERROR' || error.message.includes("Unknown column")) {
      try {
        const db = getDb();
        const [users] = await db.query(
          'SELECT id, username, created_at FROM users ORDER BY id ASC'
        );
        const mapped = users.map(u => ({ ...u, name: 'Administrator', role: 'Admin' }));
        return res.status(200).json({
          success: true,
          data: mapped
        });
      } catch (innerErr) {
        return next(innerErr);
      }
    }
    next(error);
  }
};

/**
 * Create a new admin user
 */
export const createUser = async (req, res, next) => {
  try {
    const { username, name, role, password } = req.body;

    if (!username || !username.trim()) {
      return res.status(400).json({ success: false, message: 'Username wajib diisi.' });
    }
    if (!password || password.trim().length < 5) {
      return res.status(400).json({ success: false, message: 'Password minimal 5 karakter.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanName = name && name.trim() ? name.trim() : username.trim();
    const cleanRole = role && role.trim() ? role.trim() : 'Admin';

    const db = getDb();
    await ensureUserColumnsExist(db);

    // Check if username already exists
    const [existing] = await db.execute('SELECT id FROM users WHERE username = ?', [cleanUsername]);
    if (existing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Username '${cleanUsername}' sudah digunakan, silakan pilih username lain.`
      });
    }

    const hashedPassword = hashPassword(password.trim());

    const [result] = await db.execute(
      'INSERT INTO users (username, name, role, password) VALUES (?, ?, ?, ?)',
      [cleanUsername, cleanName, cleanRole, hashedPassword]
    );

    return res.status(201).json({
      success: true,
      message: 'Pengguna admin berhasil ditambahkan!',
      data: {
        id: result.insertId,
        username: cleanUsername,
        name: cleanName,
        role: cleanRole
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update an existing admin user
 */
export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { username, name, role, password } = req.body;

    if (!username || !username.trim()) {
      return res.status(400).json({ success: false, message: 'Username wajib diisi.' });
    }

    const cleanUsername = username.trim().toLowerCase();
    const cleanName = name && name.trim() ? name.trim() : username.trim();
    const cleanRole = role && role.trim() ? role.trim() : 'Admin';

    const db = getDb();
    await ensureUserColumnsExist(db);

    // Check user exists
    const [existing] = await db.execute('SELECT id FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan.' });
    }

    // Check username uniqueness if changed
    const [conflict] = await db.execute('SELECT id FROM users WHERE username = ? AND id != ?', [cleanUsername, id]);
    if (conflict.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Username '${cleanUsername}' sudah digunakan oleh akun lain.`
      });
    }

    if (password && password.trim()) {
      if (password.trim().length < 5) {
        return res.status(400).json({ success: false, message: 'Password minimal 5 karakter.' });
      }
      const hashedPassword = hashPassword(password.trim());
      await db.execute(
        'UPDATE users SET username = ?, name = ?, role = ?, password = ? WHERE id = ?',
        [cleanUsername, cleanName, cleanRole, hashedPassword, id]
      );
    } else {
      await db.execute(
        'UPDATE users SET username = ?, name = ?, role = ? WHERE id = ?',
        [cleanUsername, cleanName, cleanRole, id]
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Data pengguna admin berhasil diperbarui!',
      data: {
        id: parseInt(id),
        username: cleanUsername,
        name: cleanName,
        role: cleanRole
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete an admin user
 */
export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();

    // Check total users count
    const [countRows] = await db.query('SELECT COUNT(*) as count FROM users');
    if (countRows[0].count <= 1) {
      return res.status(400).json({
        success: false,
        message: 'Tidak dapat menghapus satu-satunya akun admin yang tersisa.'
      });
    }

    // Check if trying to delete current logged in account
    if (req.user && String(req.user.id) === String(id)) {
      return res.status(400).json({
        success: false,
        message: 'Anda tidak dapat menghapus akun Anda sendiri yang sedang aktif digunakan.'
      });
    }

    await db.execute('DELETE FROM users WHERE id = ?', [id]);

    return res.status(200).json({
      success: true,
      message: 'Pengguna admin berhasil dihapus!'
    });
  } catch (error) {
    next(error);
  }
};
