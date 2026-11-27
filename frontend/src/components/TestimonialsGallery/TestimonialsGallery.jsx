import React, { useState, useEffect } from 'react';
import { X, Quote } from 'lucide-react';
import { API_BASE_URL, getMediaUrl } from '../../config/api';
import './TestimonialsGallery.css';

const DEFAULT_TESTIMONIALS = [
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

export default function TestimonialsGallery() {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTesti, setSelectedTesti] = useState(null);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/testimoni?t=${Date.now()}`);
      const result = await response.json();
      if (response.ok && result.success && Array.isArray(result.data) && result.data.length > 0) {
        setTestimonials(result.data);
      } else {
        setTestimonials(DEFAULT_TESTIMONIALS);
      }
    } catch (err) {
      console.error('Failed to load testimonials:', err);
      setTestimonials(DEFAULT_TESTIMONIALS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section section-alt" style={{ overflow: 'hidden' }}>
      <div className="container">
        {/* Title */}
        <div className="section-title-wrapper">
          <span className="section-tag">TESTIMONI</span>
          <h2 className="section-title">Kisah Sukses Alumni Kami</h2>
          <p className="section-subtitle">
            Kebahagiaan terbesar kami adalah melihat para alumni sukses meraih impian dan bekerja dengan nyaman di Jepang.
          </p>
        </div>
      </div>

      {/* Testimonials Marquee Slider */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          <p>Memuat testimoni...</p>
        </div>
      ) : (
        <div className="testi-marquee-container">
          <div className="testi-marquee-track">
            {/* Group 1 */}
            <div className="testi-marquee-group">
              {testimonials.map((testi, idx) => (
                <div key={`g1-${testi.id || idx}`} className="testi-card">
                  <div className="testi-quote">
                    <p className="testi-quote-text">{testi.quote}</p>
                    {testi.quote && testi.quote.length > 150 && (
                      <button 
                        type="button"
                        onClick={() => setSelectedTesti(testi)}
                        className="testi-read-more-btn"
                      >
                        Baca Selengkapnya →
                      </button>
                    )}
                  </div>
                  <div className="testi-profile">
                    <img 
                      src={getMediaUrl(testi.avatar)} 
                      alt={testi.name} 
                      className="testi-avatar"
                    />
                    <div className="testi-info">
                      <h4>{testi.name}</h4>
                      <p style={{ color: 'var(--color-accent-red)', fontWeight: 'bold' }}>{testi.city}</p>
                      <p>{testi.program}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Group 2 (Duplicate for infinite seamless scroll) */}
            <div className="testi-marquee-group">
              {testimonials.map((testi, idx) => (
                <div key={`g2-${testi.id || idx}`} className="testi-card">
                  <div className="testi-quote">
                    <p className="testi-quote-text">{testi.quote}</p>
                    {testi.quote && testi.quote.length > 150 && (
                      <button 
                        type="button"
                        onClick={() => setSelectedTesti(testi)}
                        className="testi-read-more-btn"
                      >
                        Baca Selengkapnya →
                      </button>
                    )}
                  </div>
                  <div className="testi-profile">
                    <img 
                      src={getMediaUrl(testi.avatar)} 
                      alt={testi.name} 
                      className="testi-avatar"
                    />
                    <div className="testi-info">
                      <h4>{testi.name}</h4>
                      <p style={{ color: 'var(--color-accent-red)', fontWeight: 'bold' }}>{testi.city}</p>
                      <p>{testi.program}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Full Testimonial Modal Popup */}
      {selectedTesti && (
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedTesti(null);
          }}
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.75)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 9999,
            padding: '1.25rem'
          }}
        >
          <div className="glass-card animate-scale-up" style={{
            backgroundColor: '#ffffff',
            maxWidth: '650px',
            width: '100%',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '85vh'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1.25rem 1.75rem',
              borderBottom: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary)' }}>
                <Quote size={20} style={{ color: 'var(--color-accent-red)' }} />
                <span style={{ fontWeight: 800, fontSize: '1rem' }}>Kisah Sukses Alumni</span>
              </div>
              <button 
                onClick={() => setSelectedTesti(null)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-text-muted)',
                  cursor: 'pointer',
                  padding: '0.25rem'
                }}
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div style={{ padding: '2rem 1.75rem', overflowY: 'auto', flexGrow: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f1f5f9' }}>
                <img 
                  src={getMediaUrl(selectedTesti.avatar)} 
                  alt={selectedTesti.name} 
                  style={{ width: '64px', height: '64px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-accent-gold)' }}
                />
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-primary)', margin: 0 }}>{selectedTesti.name}</h3>
                  <p style={{ color: 'var(--color-accent-red)', fontWeight: 'bold', fontSize: '0.85rem', margin: '0.2rem 0' }}>{selectedTesti.city}</p>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', margin: 0 }}>{selectedTesti.program}</p>
                </div>
              </div>

              <div style={{ color: '#334155', fontSize: '1rem', lineHeight: '1.8', fontStyle: 'italic', wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                "{selectedTesti.quote}"
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1rem 1.75rem',
              borderTop: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc',
              display: 'flex',
              justifyContent: 'flex-end'
            }}>
              <button 
                onClick={() => setSelectedTesti(null)}
                className="btn btn-secondary btn-sm"
              >
                Tutup Bacaan
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
