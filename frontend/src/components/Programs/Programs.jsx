import React, { useState, useEffect } from 'react';
import { Calendar, Wallet, GraduationCap, Clock, BookOpen, Briefcase, Award } from 'lucide-react';
import { API_BASE_URL, getMediaUrl } from '../../config/api';
import './Programs.css';

// Default Fallback SVGs
const PemaganganSvg = () => (
  <svg viewBox="0 0 400 240" className="program-img" style={{ display: 'block', backgroundColor: '#f8fafc' }}>
    <defs>
      <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" style={{ stopColor: '#0F2C59', stopOpacity: 1 }} />
        <stop offset="100%" style={{ stopColor: '#1A3E75', stopOpacity: 1 }} />
      </linearGradient>
    </defs>
    <rect width="400" height="240" fill="#f8fafc" />
    <circle cx="200" cy="120" r="80" fill="url(#grad1)" opacity="0.08" />
    <path d="M 120,180 L 200,90 L 280,180 Z" fill="#e2e8f0" />
    <path d="M 173,120 L 200,90 L 227,120 Z" fill="#f1f5f9" />
    <circle cx="200" cy="80" r="30" fill="#D80032" opacity="0.15" />
    <g transform="translate(140, 110)" stroke="#0F2C59" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <circle cx="30" cy="30" r="15" />
      <path d="M30,10 L30,15 M30,45 L30,50 M10,30 L15,30 M45,30 L50,30" />
    </g>
    <g transform="translate(210, 110)" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M30,50 L30,20 C30,20 15,15 15,30" />
      <circle cx="30" cy="15" r="3" fill="#10B981" />
    </g>
  </svg>
);

const JlptSvg = () => (
  <svg viewBox="0 0 400 240" className="program-img" style={{ display: 'block', backgroundColor: '#f8fafc' }}>
    <rect width="400" height="240" fill="#f8fafc" />
    <circle cx="200" cy="120" r="80" fill="#D80032" opacity="0.05" />
    <g transform="translate(165, 55)" stroke="#e2e8f0" strokeWidth="3" fill="none">
      <path d="M 10,10 L 60,10 M 15,20 L 55,20 M 25,20 L 25,60 M 45,20 L 45,60" />
    </g>
    <g transform="translate(140, 110)" stroke="#0F2C59" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <path d="M10,40 C20,35 50,35 60,40 L60,10 C50,5 20,5 10,10 Z" fill="#ffffff" />
      <path d="M110,40 C100,35 70,35 60,40 L60,10 C70,5 100,5 110,10 Z" fill="#ffffff" />
      <path d="M 60,10 L 60,40" />
    </g>
  </svg>
);

const JftSvg = () => (
  <svg viewBox="0 0 400 240" className="program-img" style={{ display: 'block', backgroundColor: '#f8fafc' }}>
    <rect width="400" height="240" fill="#f8fafc" />
    <circle cx="200" cy="120" r="80" fill="#C5A880" opacity="0.08" />
    <g transform="translate(125, 70)" stroke="#0F2C59" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none">
      <rect x="20" y="10" width="110" height="70" rx="4" fill="#ffffff" />
      <path d="M10,85 H140 L130,95 H20 Z" fill="#e2e8f0" />
    </g>
  </svg>
);

const DEFAULT_PROGRAMS = [
  {
    id: 1,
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
    detail_4_val: "Rp 14 - 18 Juta / Bulan (Bersih)"
  },
  {
    id: 2,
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
    detail_4_val: "Persiapan Ujian Resmi JLPT"
  },
  {
    id: 3,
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
    detail_4_val: "Dokumen Persyaratan Utama Visa SSW"
  }
];

export default function Programs({ onSelectProgram }) {
  const [programs, setPrograms] = useState(DEFAULT_PROGRAMS);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/programs`)
      .then(res => res.json())
      .then(result => {
        if (result.success && result.data && result.data.length > 0) {
          setPrograms(result.data);
        }
      })
      .catch(() => {});
  }, []);

  const handleProgramSelect = (programName) => {
    onSelectProgram(programName);
  };

  const renderIllustration = (program, idx) => {
    if (program.image_url) {
      return (
        <img 
          src={getMediaUrl(program.image_url)} 
          alt={program.title} 
          className="program-img" 
          style={{ width: '100%', height: '240px', objectFit: 'cover' }} 
        />
      );
    }
    if (idx === 0) return <PemaganganSvg />;
    if (idx === 1) return <JlptSvg />;
    return <JftSvg />;
  };

  return (
    <section id="program" className="section section-alt">
      <div className="container">
        {/* Title */}
        <div className="section-title-wrapper">
          <span className="section-tag">PROGRAM KAMI</span>
          <h2 className="section-title">Program Pelatihan & Keberangkatan</h2>
          <p className="section-subtitle">
            Pilih program yang paling sesuai dengan cita-cita dan kebutuhan Anda. Kami membimbing Anda dari nol hingga sukses.
          </p>
        </div>

        {/* Programs Grid */}
        <div className="programs-grid">
          {programs.map((program, idx) => (
            <div key={program.id || idx} className="program-card">
              <span className="program-badge">
                {program.badge || 'Program'}
              </span>
              
              {renderIllustration(program, idx)}

              <div className="program-content">
                {program.title_jp && (
                  <span className="program-title-jp">{program.title_jp}</span>
                )}
                <h3 className="program-title">{program.title}</h3>
                <p className="program-desc">
                  {program.description}
                </p>

                <ul className="program-details">
                  {program.detail_1_label && (
                    <li className="program-details-item">
                      <Briefcase className="program-details-icon" />
                      <span><strong>{program.detail_1_label}</strong>: {program.detail_1_val}</span>
                    </li>
                  )}
                  {program.detail_2_label && (
                    <li className="program-details-item">
                      <Calendar className="program-details-icon" />
                      <span><strong>{program.detail_2_label}</strong>: {program.detail_2_val}</span>
                    </li>
                  )}
                  {program.detail_3_label && (
                    <li className="program-details-item">
                      <Clock className="program-details-icon" />
                      <span><strong>{program.detail_3_label}</strong>: {program.detail_3_val}</span>
                    </li>
                  )}
                  {program.detail_4_label && (
                    <li className="program-details-item">
                      <Wallet className="program-details-icon" />
                      <span><strong>{program.detail_4_label}</strong>: {program.detail_4_val}</span>
                    </li>
                  )}
                </ul>

                <div className="program-footer">
                  <button
                    onClick={() => handleProgramSelect(program.title)}
                    className="btn btn-secondary"
                    style={{ width: '100%' }}
                  >
                    Pilih {program.title}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
