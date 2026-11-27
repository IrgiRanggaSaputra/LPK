import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '../../config/api';
import './FlowSteps.css';

const DEFAULT_STEPS = [
  {
    step_num: "01",
    title: "Pendaftaran & Seleksi Berkas",
    description: "Mengisi formulir pendaftaran online di website ini, dilanjutkan verifikasi berkas administrasi dan wawancara awal di kantor LPK."
  },
  {
    step_num: "02",
    title: "Pelatihan Bahasa & Budaya",
    description: "Mengikuti pendidikan intensif bahasa Jepang (Minna no Nihongo), pengenalan budaya kerja Jepang, serta bimbingan fisik, mental, dan disiplin (FMD)."
  },
  {
    step_num: "03",
    title: "Wawancara dengan Perusahaan (Mensetsu)",
    description: "Peserta dipertemukan langsung dengan pihak perwakilan perusahaan penerima dari Jepang secara online maupun offline (wawancara kerja)."
  },
  {
    step_num: "04",
    title: "Penerbitan COE & Visa Kerja",
    description: "Setelah lulus wawancara, pihak LPK akan mengurus Certificate of Eligibility (COE) ke imigrasi Jepang dan mengajukan visa kerja resmi di Kedutaan."
  },
  {
    step_num: "05",
    title: "Pemberangkatan & Mulai Kerja",
    description: "Pemberangkatan secara berkelompok dari Bandara Soekarno-Hatta menuju Jepang. Peserta dijemput oleh pihak Kumiai dan langsung bekerja."
  }
];

export default function FlowSteps() {
  const [steps, setSteps] = useState(DEFAULT_STEPS);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/flow-steps`)
      .then(res => res.json())
      .then(result => {
        if (result.success && result.data && result.data.length > 0) {
          setSteps(result.data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <section id="alur" className="section container">
      {/* Title */}
      <div className="section-title-wrapper">
        <span className="section-tag">ALUR PROSES</span>
        <h2 className="section-title">Langkah Menuju Karir Sukses</h2>
        <p className="section-subtitle">
          Prosedur transparan dan terstruktur. Kami mendampingi Anda di setiap langkah perjuangan Anda.
        </p>
      </div>

      {/* Timeline Wrapper */}
      <div className="flow-container">
        <div className="flow-timeline-line"></div>
        
        {steps.map((step, idx) => (
          <div key={step.id || idx} className="flow-step-item animate-slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
            <div className="flow-node">
              {idx + 1}
            </div>
            <div className="flow-card">
              <span className="flow-step-num">Langkah {step.step_num || `0${idx + 1}`}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
