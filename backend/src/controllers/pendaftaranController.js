import transporter from '../config/mailConfig.js';
import { generateWaUrl } from '../utils/waFormatter.js';
import { getDb } from '../config/db.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Handle advanced candidate registration and file uploads.
 */
export const register = async (req, res, next) => {
  try {
    // 1. Extract non-file text parameters
    const {
      name, whatsapp, gender, birth_place_date, age, marital_status, address,
      height, weight, has_tattoo, last_education, major, joining_purpose,
      has_sim_a, studied_japanese, has_certificate, japanese_level,
      desired_job, japan_reason, lpk_info_source
    } = req.body;

    // 2. Validate mandatory fields
    if (!name || !name.trim()) return res.status(400).json({ success: false, message: 'Nama lengkap wajib diisi.' });
    if (!whatsapp || !whatsapp.trim()) return res.status(400).json({ success: false, message: 'Nomor WhatsApp wajib diisi.' });
    if (!gender) return res.status(400).json({ success: false, message: 'Jenis kelamin wajib dipilih.' });
    if (!birth_place_date || !birth_place_date.trim()) return res.status(400).json({ success: false, message: 'Tempat tanggal lahir wajib diisi.' });
    if (!age || isNaN(age)) return res.status(400).json({ success: false, message: 'Usia wajib diisi dengan angka.' });
    if (!marital_status) return res.status(400).json({ success: false, message: 'Status perkawinan wajib dipilih.' });
    if (!address || !address.trim()) return res.status(400).json({ success: false, message: 'Alamat rumah wajib diisi.' });
    if (!height || isNaN(height)) return res.status(400).json({ success: false, message: 'Tinggi badan wajib diisi dengan angka.' });
    if (!weight || isNaN(weight)) return res.status(400).json({ success: false, message: 'Berat badan wajib diisi dengan angka.' });
    if (!has_tattoo) return res.status(400).json({ success: false, message: 'Pernyataan tato wajib diisi.' });
    if (!last_education) return res.status(400).json({ success: false, message: 'Pendidikan terakhir wajib dipilih.' });
    if (!major || !major.trim()) return res.status(400).json({ success: false, message: 'Jurusan pendidikan wajib diisi.' });
    if (!joining_purpose || !joining_purpose.trim()) return res.status(400).json({ success: false, message: 'Tujuan bergabung wajib diisi.' });
    if (!has_sim_a) return res.status(400).json({ success: false, message: 'Pernyataan kepemilikan SIM A wajib diisi.' });
    if (!studied_japanese) return res.status(400).json({ success: false, message: 'Pernyataan belajar bahasa Jepang wajib diisi.' });
    if (!has_certificate) return res.status(400).json({ success: false, message: 'Pernyataan sertifikat wajib diisi.' });
    if (!japanese_level) return res.status(400).json({ success: false, message: 'Level bahasa Jepang wajib dipilih.' });
    if (!desired_job || !desired_job.trim()) return res.status(400).json({ success: false, message: 'Job yang diinginkan wajib diisi.' });
    if (!japan_reason || !japan_reason.trim()) return res.status(400).json({ success: false, message: 'Alasan ke Jepang wajib diisi.' });
    if (!lpk_info_source) return res.status(400).json({ success: false, message: 'Informasi sumber LPK wajib diisi.' });

    // 3. Extract uploaded files paths (saved on server)
    const files = req.files || {};
    const ijazah_photo = files['ijazah_photo'] ? files['ijazah_photo'][0].path.replace(/\\/g, '/') : null;
    const sim_a_photo = files['sim_a_photo'] ? files['sim_a_photo'][0].path.replace(/\\/g, '/') : null;
    const certificate_photo = files['certificate_photo'] ? files['certificate_photo'][0].path.replace(/\\/g, '/') : null;

    // Validate if ijazah upload is missing
    if (!ijazah_photo) {
      return res.status(400).json({ success: false, message: 'Upload foto Ijazah Terakhir wajib diunggah.' });
    }

    const payload = [
      name.trim(), whatsapp.trim(), gender, birth_place_date.trim(), parseInt(age),
      marital_status, address.trim(), parseInt(height), parseInt(weight), has_tattoo,
      last_education, major.trim(), ijazah_photo, joining_purpose.trim(), has_sim_a,
      sim_a_photo, studied_japanese.trim(), has_certificate, certificate_photo,
      japanese_level, desired_job.trim(), japan_reason.trim(), lpk_info_source
    ];

    // 4. Save to Database
    const db = getDb();
    const [result] = await db.execute(`
      INSERT INTO registrations (
        name, whatsapp, gender, birth_place_date, age, marital_status, address,
        height, weight, has_tattoo, last_education, major, ijazah_photo, joining_purpose,
        has_sim_a, sim_a_photo, studied_japanese, has_certificate, certificate_photo,
        japanese_level, desired_job, japan_reason, lpk_info_source
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, payload);

    const registrationId = result.insertId;

    // 5. Generate WA link (uses simple info: name, age, whatsapp, desired_job)
    const waUrl = generateWaUrl({
      name: name.trim(),
      age: parseInt(age),
      whatsapp: whatsapp.trim(),
      program: desired_job.trim()
    });

    // 6. Send notification Email to admin
    const isSmtpConfigured = process.env.SMTP_USER && 
                             process.env.SMTP_PASS && 
                             process.env.SMTP_USER !== 'your_email@gmail.com';
    
    if (isSmtpConfigured) {
      try {
        const mailOptions = {
          from: `"Sistem LPK" <${process.env.SMTP_USER}>`,
          to: process.env.ADMIN_EMAIL || 'admin_lpk@example.com',
          subject: `🇯🇵 Registrasi Lengkap Baru: ${name.trim()}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 650px; margin: auto; border: 1px solid #e0e0e0; padding: 25px; border-radius: 8px;">
              <h2 style="color: #0F2C59; border-bottom: 2px solid #D80032; padding-bottom: 10px;">Formulir Pendaftaran Lengkap</h2>
              <p>Telah masuk data pendaftaran lengkap calon magang Jepang baru dari website:</p>
              
              <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                <tr style="background-color: #f8f9fa;">
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; width: 40%;">Nama Lengkap</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${name}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">WhatsApp</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${whatsapp}</td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Usia / JK</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${age} Tahun / ${gender}</td>
                </tr>
                <tr>
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Pendidikan / Jurusan</td>
                  <td style="padding: 8px; border: 1px solid #ddd;">${last_education} (${major})</td>
                </tr>
                <tr style="background-color: #f8f9fa;">
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold;">Job Yang Diinginkan</td>
                  <td style="padding: 8px; border: 1px solid #ddd; font-weight: bold; color: #D80032;">${desired_job}</td>
                </tr>
              </table>
              <p style="margin-top: 15px;">
                Buka panel admin LPK di <a href="http://localhost:3000/admin" target="_blank">Dashboard Admin</a> untuk melihat berkas unggahan dan resume lengkap.
              </p>
            </div>
          `
        };
        await transporter.sendMail(mailOptions);
      } catch (err) {
        console.error('⚠️ Failed to send detail email:', err.message);
      }
    }

    return res.status(201).json({
      success: true,
      message: 'Pendaftaran berhasil disimpan ke database!',
      id: registrationId,
      waUrl
    });

  } catch (error) {
    next(error);
  }
};

/**
 * Get all registrations from MySQL (Admin panel).
 */
export const getRegistrations = async (req, res, next) => {
  try {
    const db = getDb();
    const [list] = await db.query('SELECT * FROM registrations ORDER BY created_at DESC');
    
    return res.status(200).json({
      success: true,
      data: list
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reset / Truncate all registrations (Admin).
 * Clears all rows and resets AUTO_INCREMENT to 1.
 */
export const resetRegistrations = async (req, res, next) => {
  try {
    const db = getDb();
    await db.query('TRUNCATE TABLE registrations');
    return res.status(200).json({
      success: true,
      message: 'Seluruh data calon peserta berhasil di-reset dan nomor urut diulang dari awal.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete a single registration by ID (Admin).
 */
export const deleteRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();
    await db.execute('DELETE FROM registrations WHERE id = ?', [id]);
    return res.status(200).json({
      success: true,
      message: 'Data calon peserta berhasil dihapus.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle Archive status of a registration (Admin).
 * Archives or restores a candidate.
 */
export const toggleArchiveRegistration = async (req, res, next) => {
  try {
    const { id } = req.params;
    const db = getDb();

    // Fetch existing status
    const [rows] = await db.execute('SELECT id, name, is_archived FROM registrations WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Data pendaftar tidak ditemukan.' });
    }

    const currentStatus = Boolean(rows[0].is_archived);
    const newStatus = currentStatus ? 0 : 1;

    await db.execute('UPDATE registrations SET is_archived = ? WHERE id = ?', [newStatus, id]);

    return res.status(200).json({
      success: true,
      message: newStatus === 1 ? `Data "${rows[0].name}" berhasil dipindahkan ke Arsip.` : `Data "${rows[0].name}" berhasil dipulihkan dari Arsip.`,
      is_archived: newStatus
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Export registrations list as CSV file.
 * Cleanly formatted with UTF-8 BOM, semicolon delimiter for Indonesian/Global Excel,
 * proper text formatting for WhatsApp numbers (preserving leading 0), clean dates, and full file URLs.
 */
export const exportCsv = async (req, res, next) => {
  try {
    const db = getDb();
    const { status } = req.query; // 'active', 'archived', or all

    let query = 'SELECT * FROM registrations';
    const params = [];
    if (status === 'active') {
      query += ' WHERE is_archived = 0';
    } else if (status === 'archived') {
      query += ' WHERE is_archived = 1';
    }
    query += ' ORDER BY created_at DESC';

    const [list] = await db.query(query, params);

    const host = req.get('host');
    const protocol = req.protocol;
    const baseUrl = process.env.BASE_URL || `${protocol}://${host}`;

    // Standard CSV Cell escaping
    const escapeCell = (val) => {
      if (val === null || val === undefined) return '""';
      let str = String(val).replace(/\r?\n/g, ' ').replace(/"/g, '""');
      return `"${str}"`;
    };

    // Format phone number specifically for Excel so it retains leading '0' without scientific notation
    const formatPhone = (val) => {
      if (!val) return '""';
      const cleanPhone = String(val).replace(/\r?\n/g, '').trim();
      return `"=""${cleanPhone}"""`;
    };

    // Format date in clean YYYY-MM-DD HH:mm:ss format
    const formatDate = (val) => {
      if (!val) return '""';
      try {
        const d = new Date(val);
        if (isNaN(d.getTime())) return `"${val}"`;
        const pad = (n) => String(n).padStart(2, '0');
        const formatted = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
        return `"${formatted}"`;
      } catch (e) {
        return `"${val}"`;
      }
    };

    const formatFileUrl = (path) => {
      if (!path) return '""';
      const cleanPath = String(path).replace(/\\/g, '/');
      const fullUrl = cleanPath.startsWith('http') ? cleanPath : `${baseUrl}/${cleanPath}`;
      return `"${fullUrl}"`;
    };

    const headers = [
      "No",
      "ID Pendaftaran",
      "Status Arsip",
      "Nama Lengkap",
      "Nomor WhatsApp",
      "Jenis Kelamin",
      "Tempat & Tanggal Lahir",
      "Usia (Tahun)",
      "Status Pernikahan",
      "Alamat Lengkap",
      "Tinggi Badan (cm)",
      "Berat Badan (kg)",
      "Memiliki Tato",
      "Pendidikan Terakhir",
      "Jurusan / Sekolah",
      "Link Berkas Ijazah",
      "Tujuan Bergabung LPK",
      "Punya SIM A",
      "Link Foto SIM A",
      "Pernah Belajar Bahasa Jepang",
      "Punya Sertifikat Bahasa",
      "Link Foto Sertifikat",
      "Level Bahasa Jepang",
      "Job / Posisi Yang Diinginkan",
      "Alasan Ingin Bekerja di Jepang",
      "Sumber Informasi LPK",
      "Tanggal & Waktu Mendaftar"
    ];

    // Prepend UTF-8 Byte Order Mark (\uFEFF) and sep=; so Excel automatically identifies columns and UTF-8
    let csvContent = '\uFEFFsep=;\r\n';
    csvContent += headers.map(h => `"${h}"`).join(';') + '\r\n';

    let index = 1;
    for (const item of list) {
      const row = [
        index++,
        item.id,
        item.is_archived ? '"Diarsipkan"' : '"Aktif"',
        escapeCell(item.name),
        formatPhone(item.whatsapp),
        escapeCell(item.gender),
        escapeCell(item.birth_place_date),
        item.age || '-',
        escapeCell(item.marital_status),
        escapeCell(item.address),
        item.height || '-',
        item.weight || '-',
        escapeCell(item.has_tattoo),
        escapeCell(item.last_education),
        escapeCell(item.major),
        formatFileUrl(item.ijazah_photo),
        escapeCell(item.joining_purpose),
        escapeCell(item.has_sim_a),
        formatFileUrl(item.sim_a_photo),
        escapeCell(item.studied_japanese),
        escapeCell(item.has_certificate),
        formatFileUrl(item.certificate_photo),
        escapeCell(item.japanese_level),
        escapeCell(item.desired_job),
        escapeCell(item.japan_reason),
        escapeCell(item.lpk_info_source),
        formatDate(item.created_at)
      ];
      csvContent += row.join(';') + '\r\n';
    }

    const filename = `data_pendaftar_lpk_${new Date().toISOString().slice(0, 10)}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    return res.status(200).send(csvContent);

  } catch (error) {
    next(error);
  }
};
