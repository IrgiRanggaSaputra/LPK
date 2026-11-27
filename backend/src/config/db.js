import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import crypto from 'crypto';

dotenv.config();

let dbPool = null;

/**
 * SHA-256 Hashing Helper for passwords.
 */
export const hashPassword = (password) => {
  return crypto.createHash('sha256').update(password).digest('hex');
};

/**
 * Initializes MySQL connection pool and creates schema tables.
 */
export const initDb = async () => {
  try {
    dbPool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '3306'),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'lpk',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test the database connection with retry mechanism for Docker initialization
    let retries = 10;
    while (retries > 0) {
      try {
        const connection = await dbPool.getConnection();
        console.log(`✅ MySQL Database Connected successfully to: ${process.env.DB_NAME || 'lpk'}`);
        connection.release();
        break;
      } catch (err) {
        retries -= 1;
        if (retries === 0) {
          throw err;
        }
        console.log(`⏳ Database not ready yet (${err.message}), retrying in 3 seconds... (${retries} attempts left)`);
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
    }

    // Check if the old structure exists, if so rebuild it for advanced form fields
    let rebuildRegistrations = false;
    try {
      // Test if new field 'gender' exists in registrations
      await dbPool.query("SELECT gender FROM registrations LIMIT 1");
    } catch (err) {
      rebuildRegistrations = true;
    }

    if (rebuildRegistrations) {
      console.log('🔄 Rebuilding registrations table schema with advanced fields...');
      await dbPool.query("DROP TABLE IF EXISTS registrations");
    }

    // Setup tables
    await createTables();

    return dbPool;
  } catch (error) {
    console.error('❌ MySQL Connection failed:', error.message);
    throw error;
  }
};

/**
 * Checks and creates the required database tables dynamically.
 */
const createTables = async () => {
  // Users table schema
  const usersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(100) UNIQUE NOT NULL,
      name VARCHAR(100) DEFAULT 'Administrator',
      role VARCHAR(50) DEFAULT 'Admin',
      password VARCHAR(255) NOT NULL,
      token VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Registrations table schema
  const registrationsTable = `
    CREATE TABLE IF NOT EXISTS registrations (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      whatsapp VARCHAR(50) NOT NULL,
      gender VARCHAR(20) NOT NULL,
      birth_place_date VARCHAR(255) NOT NULL,
      age INT NOT NULL,
      marital_status VARCHAR(50) NOT NULL,
      address TEXT NOT NULL,
      height INT NOT NULL,
      weight INT NOT NULL,
      has_tattoo VARCHAR(10) NOT NULL,
      last_education VARCHAR(100) NOT NULL,
      major VARCHAR(100) NOT NULL,
      ijazah_photo VARCHAR(255),
      joining_purpose TEXT NOT NULL,
      has_sim_a VARCHAR(10) NOT NULL,
      sim_a_photo VARCHAR(255),
      studied_japanese VARCHAR(255) NOT NULL,
      has_certificate VARCHAR(255) NOT NULL,
      certificate_photo VARCHAR(255),
      japanese_level VARCHAR(50) NOT NULL,
      desired_job VARCHAR(100) NOT NULL,
      japan_reason TEXT NOT NULL,
      lpk_info_source VARCHAR(255) NOT NULL,
      is_archived TINYINT(1) DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // News table schema
  const newsTable = `
    CREATE TABLE IF NOT EXISTS news (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      content MEDIUMTEXT NOT NULL,
      category VARCHAR(100) NOT NULL,
      image_url VARCHAR(255) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Testimonials table schema
  const testimonialsTable = `
    CREATE TABLE IF NOT EXISTS testimonials (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      city VARCHAR(255) NOT NULL,
      program VARCHAR(255) NOT NULL,
      quote MEDIUMTEXT NOT NULL,
      avatar VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Programs table schema
  const programsTable = `
    CREATE TABLE IF NOT EXISTS programs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      badge VARCHAR(100) NOT NULL,
      title_jp VARCHAR(255) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      detail_1_label VARCHAR(100) NOT NULL,
      detail_1_val VARCHAR(255) NOT NULL,
      detail_2_label VARCHAR(100) NOT NULL,
      detail_2_val VARCHAR(255) NOT NULL,
      detail_3_label VARCHAR(100) NOT NULL,
      detail_3_val VARCHAR(255) NOT NULL,
      detail_4_label VARCHAR(100) NOT NULL,
      detail_4_val VARCHAR(255) NOT NULL,
      image_url VARCHAR(255),
      order_num INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // FAQs table schema
  const faqsTable = `
    CREATE TABLE IF NOT EXISTS faqs (
      id INT AUTO_INCREMENT PRIMARY KEY,
      question VARCHAR(255) NOT NULL,
      answer TEXT NOT NULL,
      order_num INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Site Statistics table schema
  const statisticsTable = `
    CREATE TABLE IF NOT EXISTS site_statistics (
      id INT AUTO_INCREMENT PRIMARY KEY,
      icon VARCHAR(50) NOT NULL,
      number VARCHAR(50) NOT NULL,
      suffix VARCHAR(20) NOT NULL,
      label VARCHAR(100) NOT NULL,
      order_num INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Site Settings table schema
  const settingsTable = `
    CREATE TABLE IF NOT EXISTS site_settings (
      setting_key VARCHAR(100) PRIMARY KEY,
      setting_value TEXT NOT NULL,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Facilities table schema
  const facilitiesTable = `
    CREATE TABLE IF NOT EXISTS facilities (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      icon VARCHAR(50) NOT NULL,
      image_urls TEXT,
      order_num INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  // Flow Steps table schema
  const flowStepsTable = `
    CREATE TABLE IF NOT EXISTS flow_steps (
      id INT AUTO_INCREMENT PRIMARY KEY,
      step_num VARCHAR(20) NOT NULL,
      title VARCHAR(255) NOT NULL,
      description TEXT NOT NULL,
      order_num INT DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
  `;

  try {
    await dbPool.query(usersTable);
    await dbPool.query(registrationsTable);
    await dbPool.query(newsTable);
    await dbPool.query(testimonialsTable);
    await dbPool.query(programsTable);
    await dbPool.query(faqsTable);
    await dbPool.query(statisticsTable);
    await dbPool.query(settingsTable);
    await dbPool.query(facilitiesTable);
    await dbPool.query(flowStepsTable);
    console.log('✅ MySQL tables checked and verified.');

    // Auto-migrate schema: add any missing columns in existing tables
    try {
      // 1. Check and add 'name' column to users table
      const [nameCol] = await dbPool.query(`
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'name'
      `);
      if (nameCol.length === 0) {
        console.log("🔄 Migrating: Adding missing 'name' column to 'users' table...");
        await dbPool.query(`ALTER TABLE users ADD COLUMN name VARCHAR(100) DEFAULT 'Administrator' AFTER username`);
      }

      // 2. Check and add 'role' column to users table
      const [roleCol] = await dbPool.query(`
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'role'
      `);
      if (roleCol.length === 0) {
        console.log("🔄 Migrating: Adding missing 'role' column to 'users' table...");
        await dbPool.query(`ALTER TABLE users ADD COLUMN role VARCHAR(50) DEFAULT 'Admin' AFTER name`);
      }

      // 3. Check and add 'image_urls' column to facilities table
      const [imgUrlsCol] = await dbPool.query(`
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'facilities' AND COLUMN_NAME = 'image_urls'
      `);
      if (imgUrlsCol.length === 0) {
        console.log("🔄 Migrating: Adding missing 'image_urls' column to 'facilities' table...");
        await dbPool.query(`ALTER TABLE facilities ADD COLUMN image_urls TEXT AFTER icon`);
      }

      // 4. Check and add 'is_archived' column to registrations table
      const [archCol] = await dbPool.query(`
        SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS 
        WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'registrations' AND COLUMN_NAME = 'is_archived'
      `);
      if (archCol.length === 0) {
        console.log("🔄 Migrating: Adding missing 'is_archived' column to 'registrations' table...");
        await dbPool.query(`ALTER TABLE registrations ADD COLUMN is_archived TINYINT(1) DEFAULT 0 AFTER lpk_info_source`);
      }

      // 5. Update existing users with default values if null or empty
      await dbPool.query(`UPDATE users SET name = 'Administrator' WHERE name IS NULL OR name = ''`);
      await dbPool.query(`UPDATE users SET role = 'Admin' WHERE role IS NULL OR role = ''`);

      // 5. Upgrade news.content and testimonials.quote to MEDIUMTEXT
      await dbPool.query(`ALTER TABLE news MODIFY COLUMN content MEDIUMTEXT NOT NULL`);
      await dbPool.query(`ALTER TABLE testimonials MODIFY COLUMN quote MEDIUMTEXT NOT NULL`);
      console.log('✅ MySQL schema migrations verified.');
    } catch (migErr) {
      console.warn("⚠️ Schema auto-migration warning:", migErr.message);
    }

    // Seed default admin user if users table is empty
    const [usersCount] = await dbPool.query('SELECT COUNT(*) as count FROM users');
    if (usersCount[0].count === 0) {
      console.log('📝 Seeding default admin user into MySQL...');
      const defaultUser = process.env.ADMIN_USERNAME || 'admin';
      const defaultPass = process.env.ADMIN_PASSWORD || 'lpkadmin123';
      const hashedPass = hashPassword(defaultPass);

      await dbPool.query(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        [defaultUser, hashedPass]
      );
      console.log('✅ Default admin user seeded successfully in database.');
    }

    // Seed dummy news if the table is empty
    const [rows] = await dbPool.query('SELECT COUNT(*) as count FROM news');
    if (rows[0].count === 0) {
      console.log('📝 Seeding initial news data into MySQL...');

      const sampleNews = [
        {
          title: "Tips Lolos Wawancara Kerja (Mensetsu) Perusahaan Jepang",
          content: "Wawancara kerja atau Mensetsu adalah tahapan paling krusial dalam proses kerja ke Jepang. LPK kami melatih Anda teknik menjawab pertanyaan user Jepang secara percaya diri, teknik Ojigi (membungkuk hormat) yang benar, serta sikap tubuh yang menunjukkan kedisplinan tinggi. Kunci utama mensetsu adalah senyuman hangat dan kejujuran.",
          category: "Tips & Trik",
          image_url: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?q=80&w=600&auto=format&fit=crop"
        },
        {
          title: "Pelepasan 15 Alumni LPK Jepang Program Tokutei Ginou Kaigo ke Osaka",
          content: "Hari ini LPK secara resmi melepas keberangkatan 15 alumni perawat lansia (Kaigo) yang akan ditempatkan di Osaka. Kontrak kerja berjalan selama 5 tahun dengan fasilitas tempat tinggal lengkap dan gaji standar UMR Jepang. Selamat bertugas bagi rekan-rekan semua!",
          category: "Pemberitahuan",
          image_url: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?q=80&w=600&auto=format&fit=crop"
        }
      ];

      for (const item of sampleNews) {
        await dbPool.query(
          `INSERT INTO news (title, content, category, image_url) VALUES (?, ?, ?, ?)`,
          [item.title, item.content, item.category, item.image_url]
        );
      }
      console.log('✅ MySQL seeding complete.');
    }

    // Seed dummy testimonials if table is empty
    const [testiCountRows] = await dbPool.query('SELECT COUNT(*) as count FROM testimonials');
    if (testiCountRows[0].count === 0) {
      console.log('📝 Seeding initial testimonials data into MySQL...');
      const sampleTestimonials = [
        {
          name: "Ahmad Fauzi",
          city: "Tokyo, Jepang",
          program: "Alumni Magang Otomotif (2024)",
          quote: "Sangat bersyukur belajar di LPK ini. Pelatihan bahasa dan disiplin fisiknya keras tapi itu yang membuat saya bisa langsung adaptasi dengan cepat di pabrik Tokyo. Gaji lancar dan fasilitas asrama sangat baik.",
          avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
        },
        {
          name: "Rina Kartika",
          city: "Osaka, Jepang",
          program: "Alumni Tokutei Ginou - Care Worker (2025)",
          quote: "Program SSW Kaigo benar-benar mengubah hidup saya. Bimbingan LPK dari persiapan ujian JFT, ujian skill Kaigo, hingga pengurusan visa kerja di Osaka dibimbing sampai tuntas. Sekarang saya bisa bantu ekonomi keluarga di Indonesia.",
          avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop"
        },
        {
          name: "Dian Saputra",
          city: "Nagoya, Jepang",
          program: "Alumni Magang Pengolahan Makanan (2024)",
          quote: "Pilihan terbaik bagi yang mau kerja ke Jepang secara resmi. Sensei di LPK sangat sabar membimbing tata bahasa dan Kaiwa sehari-hari. Dokumen transparan dan tidak ada pungli tersembunyi. Sukses terus untuk LPK!",
          avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop"
        }
      ];

      for (const item of sampleTestimonials) {
        await dbPool.query(
          `INSERT INTO testimonials (name, city, program, quote, avatar) VALUES (?, ?, ?, ?, ?)`,
          [item.name, item.city, item.program, item.quote, item.avatar]
        );
      }
      console.log('✅ MySQL testimonials seeding complete.');
    }

    // Seed programs if empty
    const [progCount] = await dbPool.query('SELECT COUNT(*) as count FROM programs');
    if (progCount[0].count === 0) {
      console.log('📝 Seeding initial programs into MySQL...');
      const samplePrograms = [
        {
          badge: "Magang Kerja",
          title_jp: "技能実習 (GINOU JISSHUSEI)",
          title: "Pemagangan Jepang",
          description: "Program pelatihan kerja praktek di berbagai lini pekerjaan di Jepang untuk meningkatkan keterampilan teknis dan etos kerja standar internasional.",
          detail_1_label: "Lini Kerja",
          detail_1_val: "Pertanian, Konstruksi, Produksi Makanan, Perawatan Mobil, Caregiver",
          detail_2_label: "Syarat Usia",
          detail_2_val: "18 - 26 Tahun",
          detail_3_label: "Durasi",
          detail_3_val: "Kontrak 3 Tahun (Dapat Diperpanjang)",
          detail_4_label: "Estimasi Gaji",
          detail_4_val: "Rp 14 - 18 Juta / Bulan (Bersih)",
          order_num: 1
        },
        {
          badge: "Belajar Bahasa",
          title_jp: "日本語能力試験 (JLPT PREPARATION)",
          title: "Persiapan JLPT",
          description: "Program belajar bahasa Jepang komprehensif bagi peserta yang ingin menguasai bahasa Jepang tingkat dasar hingga menengah tanpa minat pergi ke Jepang.",
          detail_1_label: "Materi",
          detail_1_val: "Tata Bahasa, Kanji, Dokkai & Choukai",
          detail_2_label: "Tingkatan",
          detail_2_val: "Level N5 sampai N3",
          detail_3_label: "Peserta",
          detail_3_val: "Mahasiswa, Karyawan, Umum & Hobi",
          detail_4_label: "Sertifikasi",
          detail_4_val: "Persiapan Ujian Resmi JLPT",
          order_num: 2
        },
        {
          badge: "Ujian Kerja SSW",
          title_jp: "国際交流基金 (JFT-BASIC PREPARATION)",
          title: "Persiapan JFT Basic",
          description: "Bimbingan belajar intensif untuk membantu calon pekerja berkemampuan khusus (Tokutei Ginou / SSW) mendapatkan kompetensi bahasa Jepang standar JFT Basic A2.",
          detail_1_label: "Target",
          detail_1_val: "Kandidat Tokutei Ginou (SSW) Jepang",
          detail_2_label: "Durasi Belajar",
          detail_2_val: "Kelas Intensif 3 - 4 Bulan",
          detail_3_label: "Kurikulum",
          detail_3_val: "Standar Ujian JFT-Basic A2",
          detail_4_label: "Sertifikat",
          detail_4_val: "Dokumen Persyaratan Utama Visa SSW",
          order_num: 3
        }
      ];

      for (const p of samplePrograms) {
        await dbPool.query(
          `INSERT INTO programs (badge, title_jp, title, description, detail_1_label, detail_1_val, detail_2_label, detail_2_val, detail_3_label, detail_3_val, detail_4_label, detail_4_val, order_num) 
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [p.badge, p.title_jp, p.title, p.description, p.detail_1_label, p.detail_1_val, p.detail_2_label, p.detail_2_val, p.detail_3_label, p.detail_3_val, p.detail_4_label, p.detail_4_val, p.order_num]
        );
      }
      console.log('✅ MySQL programs seeding complete.');
    }

    // Seed FAQs if empty
    const [faqCount] = await dbPool.query('SELECT COUNT(*) as count FROM faqs');
    if (faqCount[0].count === 0) {
      console.log('📝 Seeding initial FAQs into MySQL...');
      const sampleFaqs = [
        {
          question: "Apakah LPK ini resmi dan berizin SO?",
          answer: "Ya, LPK kami resmi terdaftar di KEMNAKER RI dengan Nomor Izin LPK: 503/482/LATTAS/2026 dan status Sending Organization (SO) resmi KEP.891/LATTAS/IX/2026. Seluruh proses rekrutmen hingga pemberangkatan dilakukan secara transparan dan sesuai hukum.",
          order_num: 1
        },
        {
          question: "Berapa lama waktu pelatihan bahasa hingga terbang?",
          answer: "Rata-rata pelatihan memakan waktu 4 hingga 6 bulan. Durasi ini mencakup materi bahasa Jepang tingkat dasar (N5/N4), pelatihan fisik, pengenalan etos kerja (FMD), serta persiapan wawancara kerja (Mensetsu) bersama user Jepang.",
          order_num: 2
        },
        {
          question: "Bagaimana jika saya belum bisa berbahasa Jepang sama sekali?",
          answer: "Anda tidak perlu khawatir. Kurikulum LPK kami dirancang untuk pemula yang belajar dari nol (diawali pengenalan huruf Hiragana, Katakana, kosakata dasar, hingga percakapan praktis). Pembelajaran dipandu oleh Sensei ahli.",
          order_num: 3
        },
        {
          question: "Berapa batas usia minimal dan maksimal untuk mendaftar?",
          answer: "Berdasarkan regulasi imigrasi dan program kerja Jepang: Program Magang (Ginou Jisshusei) ditujukan untuk usia 18 - 26 tahun. Sementara Program Keahlian Khusus (Tokutei Ginou / SSW) menerima peserta usia 18 - 30 tahun.",
          order_num: 4
        },
        {
          question: "Apakah biaya pelatihan bisa dicicil?",
          answer: "Benar. Untuk meringankan beban calon peserta dan orang tua, kami menyediakan skema pembayaran biaya diklat yang dapat diangsur beberapa kali selama masa pendidikan berlangsung di LPK.",
          order_num: 5
        }
      ];

      for (const f of sampleFaqs) {
        await dbPool.query(
          `INSERT INTO faqs (question, answer, order_num) VALUES (?, ?, ?)`,
          [f.question, f.answer, f.order_num]
        );
      }
      console.log('✅ MySQL FAQs seeding complete.');
    }

    // Seed site statistics if empty
    const [statCount] = await dbPool.query('SELECT COUNT(*) as count FROM site_statistics');
    if (statCount[0].count === 0) {
      console.log('📝 Seeding site statistics into MySQL...');
      const sampleStats = [
        { icon: "plane", number: "1.250", suffix: "+", label: "Alumni Terbang", order_num: 1 },
        { icon: "building", number: "48", suffix: "+", label: "Mitra Perusahaan", order_num: 2 },
        { icon: "timer", number: "4-6", suffix: "Bulan", label: "Waktu Pelatihan", order_num: 3 },
        { icon: "graduation", number: "100", suffix: "%", label: "Proses Resmi", order_num: 4 }
      ];

      for (const s of sampleStats) {
        await dbPool.query(
          `INSERT INTO site_statistics (icon, number, suffix, label, order_num) VALUES (?, ?, ?, ?, ?)`,
          [s.icon, s.number, s.suffix, s.label, s.order_num]
        );
      }
      console.log('✅ MySQL site statistics seeding complete.');
    }

    // Seed site settings if empty
    const [settingsCount] = await dbPool.query('SELECT COUNT(*) as count FROM site_settings');
    if (settingsCount[0].count === 0) {
      console.log('📝 Seeding site settings into MySQL...');
      const defaultSettings = {
        hero_badge: "Resmi Terakreditasi KEMNAKER RI",
        hero_title: "Raih Karir Global Sejak Usia Muda: Bekerja Resmi di Jepang",
        hero_description: "Program Magang Resmi (Ginou Jisshusei) dan Pekerja Keahlian Khusus (Tokutei Ginou / SSW). Kami membimbing putra-putri Anda dari nol (tanpa dasar bahasa) hingga sukses terbang dan mandiri di Jepang.",
        hero_image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
        hero_card_title: "98% Alumni Lulus",
        hero_card_subtitle: "Terbang & Kerja di Jepang",
        about_title: "Lembaga Pelatihan Kerja Resmi dengan Jaminan Keberangkatan",
        about_description: "LPK Kiyoraka Asia Global mulai berdiri sejak tahun 2018.\nLPK Kiyoraka Asia Global atau lebih dikenal sebagai LPK Kiyoraka berhasil bertahan dari gempuran virus corona yang mewabah mulai dari akhir tahun 2019, setahun setelah LPK Kiyoraka berdiri. Kini setelah wabah berakhir, LPK Kiyoraka siap menerima Peserta yang berminat untuk magang ke jepang atau sekedar belajar bahasa jepang hingga level tertentu.",
        about_badge_title: "TERAKREDITASI",
        about_badge_subtitle: "Sistem Manajemen Mutu",
        about_image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=800&auto=format&fit=crop",
        contact_whatsapp: "62895600157209",
        contact_phone: "+6285121541774",
        contact_email: "kiyorakaglobal@gmail.com",
        contact_address: "Jl. Ciganitri No.80 Ds.Lengkong Kec.Bojongsoang Kab.Bandung, Bandung 40287",
        contact_maps_url: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d17465.07296725593!2d107.6252569267201!3d-6.967355320058008!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68e947377ed12f%3A0xd10aff7364d114a9!2sLPK%20Kiyoraka%20Asia%20Global!5e1!3m2!1sid!2sid!4v1786521973480!5m2!1sid!2sid"
      };

      for (const [key, value] of Object.entries(defaultSettings)) {
        await dbPool.query(
          `INSERT INTO site_settings (setting_key, setting_value) VALUES (?, ?)`,
          [key, value]
        );
      }
      console.log('✅ MySQL site settings seeding complete.');
    }

    // Seed facilities if empty
    const [facCount] = await dbPool.query('SELECT COUNT(*) as count FROM facilities');
    if (facCount[0].count === 0) {
      console.log('📝 Seeding facilities into MySQL...');
      const sampleFacilities = [
        {
          title: "Asrama Pembiasaan Karakter",
          description: "Lebih dari sekadar tempat beristirahat yang bersih dan nyaman. Asrama LPK adalah laboratorium pembiasaan karakter. Di sini, peserta berlatih hidup mandiri, menerapkan budaya kebersihan berkelompok, bangun tepat waktu, dan disiplin merawat lingkungan harian ala Jepang.",
          icon: "home",
          order_num: 1
        },
        {
          title: "Ruang Kelas Audio Visual AC",
          description: "Proses belajar bahasa Jepang menjadi menyenangkan dan efektif. Ruang kelas kami dirancang modern dengan pendingin ruangan (AC), alat bantu audio-visual interaktif untuk melatih pendengaran (Choukai), serta modul belajar terstruktur guna memastikan kelulusan ujian kompetensi bahasa Jepang (JFT/JLPT).",
          icon: "graduation",
          order_num: 2
        },
        {
          title: "Mushola Nyaman & Asri",
          description: "Ketenangan spiritual adalah kunci ketangguhan mental. Kami menyediakan Mushola yang bersih, rapi, dan sejuk di lingkungan LPK untuk memudahkan para peserta melaksanakan ibadah tepat waktu secara berjamaah, menjaga keseimbangan spiritual selama masa pendidikan intensif.",
          icon: "compass",
          order_num: 3
        }
      ];

      for (const f of sampleFacilities) {
        await dbPool.query(
          `INSERT INTO facilities (title, description, icon, order_num) VALUES (?, ?, ?, ?)`,
          [f.title, f.description, f.icon, f.order_num]
        );
      }
      console.log('✅ MySQL facilities seeding complete.');
    }

    // Seed flow steps if empty
    const [stepCount] = await dbPool.query('SELECT COUNT(*) as count FROM flow_steps');
    if (stepCount[0].count === 0) {
      console.log('📝 Seeding flow steps into MySQL...');
      const sampleSteps = [
        {
          step_num: "01",
          title: "Pendaftaran & Seleksi Berkas",
          description: "Mengisi formulir pendaftaran online di website ini, dilanjutkan verifikasi berkas administrasi dan wawancara awal di kantor LPK.",
          order_num: 1
        },
        {
          step_num: "02",
          title: "Pelatihan Bahasa & Budaya",
          description: "Mengikuti pendidikan intensif bahasa Jepang (Minna no Nihongo), pengenalan budaya kerja Jepang, serta bimbingan fisik, mental, dan disiplin (FMD).",
          order_num: 2
        },
        {
          step_num: "03",
          title: "Wawancara dengan Perusahaan (Mensetsu)",
          description: "Peserta dipertemukan langsung dengan pihak perwakilan perusahaan penerima dari Jepang secara online maupun offline (wawancara kerja).",
          order_num: 3
        },
        {
          step_num: "04",
          title: "Penerbitan COE & Visa Kerja",
          description: "Setelah lulus wawancara, pihak LPK akan mengurus Certificate of Eligibility (COE) ke imigrasi Jepang dan mengajukan visa kerja resmi di Kedutaan.",
          order_num: 4
        },
        {
          step_num: "05",
          title: "Pemberangkatan & Mulai Kerja",
          description: "Pemberangkatan secara berkelompok dari Bandara Soekarno-Hatta menuju Jepang. Peserta dijemput oleh pihak Kumiai dan langsung bekerja.",
          order_num: 5
        }
      ];

      for (const s of sampleSteps) {
        await dbPool.query(
          `INSERT INTO flow_steps (step_num, title, description, order_num) VALUES (?, ?, ?, ?)`,
          [s.step_num, s.title, s.description, s.order_num]
        );
      }
      console.log('✅ MySQL flow steps seeding complete.');
    }
  } catch (error) {
    console.error('❌ Failed to verify/create tables in MySQL:', error.message);
    throw error;
  }
};

/**
 * Returns active database connection pool.
 */
export const getDb = () => {
  if (!dbPool) {
    throw new Error('Database not initialized. Call initDb() first.');
  }
  return dbPool;
};
