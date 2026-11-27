import React, { useState, useEffect } from 'react';
import { Calendar, User, BookOpen, X } from 'lucide-react';
import { API_BASE_URL, getMediaUrl } from '../../config/api';
import './NewsSection.css';

export default function NewsSection() {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState(null); // Article loaded into modal

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/berita`);
      const result = await response.json();
      if (response.ok && result.success) {
        setNews(result.data);
      }
    } catch (err) {
      console.error('Failed to load news for landing page:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section id="berita" className="section container">
      {/* Title */}
      <div className="section-title-wrapper">
        <span className="section-tag">BERITA & INFORMASI</span>
        <h2 className="section-title">Kabar Terbaru LPK Jepang</h2>
        <p className="section-subtitle">
          Ikuti terus perkembangan, kegiatan harian, tips belajar bahasa, serta pengumuman keberangkatan alumni magang di Jepang.
        </p>
      </div>

      {loading ? (
        // Loading Cards Skeleton
        <div className="news-grid">
          {[1, 2, 3].map((n) => (
            <div key={n} className="news-card" style={{ opacity: 0.6 }}>
              <div style={{ width: '100%', height: '200px', backgroundColor: '#e2e8f0' }}></div>
              <div className="news-card-body">
                <div style={{ width: '40%', height: '14px', backgroundColor: '#e2e8f0', marginBottom: '0.75rem' }}></div>
                <div style={{ width: '90%', height: '20px', backgroundColor: '#e2e8f0', marginBottom: '0.75rem' }}></div>
                <div style={{ width: '100%', height: '40px', backgroundColor: '#e2e8f0' }}></div>
              </div>
            </div>
          ))}
        </div>
      ) : news.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
          <p>Belum ada artikel berita yang diterbitkan saat ini.</p>
        </div>
      ) : (
        <div className="news-grid">
          {news.map((item) => (
            <div key={item.id} className="news-card animate-slide-up">
              <div 
                className="news-card-img-wrapper" 
                onClick={() => setSelectedArticle(item)}
                style={{ cursor: 'pointer' }}
                title={`Baca: ${item.title}`}
              >
                <img src={getMediaUrl(item.image_url)} alt={item.title} className="news-card-img" />
              </div>
              <div className="news-card-body">
                <span className="news-card-tag">{item.category}</span>
                <h3 
                  className="news-card-title"
                  onClick={() => setSelectedArticle(item)}
                  style={{ cursor: 'pointer' }}
                  title={item.title}
                >
                  {item.title}
                </h3>
                <p className="news-card-text">{item.content}</p>
                
                <button 
                  onClick={() => setSelectedArticle(item)}
                  className="btn btn-outline news-card-btn" 
                >
                  <BookOpen size={14} />
                  Baca Selengkapnya
                </button>
              </div>
              <div className="news-card-footer">
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <Calendar size={13} />
                  {new Date(item.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
                  <User size={13} />
                  Admin LPK
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal overlay to read full news article */}
      {selectedArticle && (
        <div 
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedArticle(null);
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
            maxWidth: '780px',
            width: '100%',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh'
          }}>
            {/* Modal Image Header - Uncropped Full View */}
            <div style={{
              position: 'relative',
              width: '100%',
              minHeight: '220px',
              maxHeight: '440px',
              backgroundColor: '#0a0f1d',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden'
            }}>
              <img 
                src={getMediaUrl(selectedArticle.image_url)} 
                alt={selectedArticle.title} 
                style={{
                  maxWidth: '100%',
                  maxHeight: '440px',
                  width: 'auto',
                  height: 'auto',
                  objectFit: 'contain',
                  display: 'block',
                  margin: '0 auto'
                }}
              />
              <button 
                onClick={() => setSelectedArticle(null)}
                style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  backgroundColor: 'rgba(0,0,0,0.65)',
                  border: 'none',
                  borderRadius: '50%',
                  color: '#fff',
                  width: '38px',
                  height: '38px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer',
                  zIndex: 2,
                  transition: 'background-color 0.2s ease'
                }}
                aria-label="Tutup"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Content body - Shows 100% of the news article cleanly */}
            <div className="news-modal-scroll" style={{ padding: '2rem 2.5rem', overflowY: 'auto', flexGrow: 1 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                <span className="news-card-tag" style={{ margin: 0 }}>{selectedArticle.category}</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.825rem', color: 'var(--color-text-muted)' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Calendar size={13} />
                    {new Date(selectedArticle.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}>
                    <User size={13} />
                    Admin LPK
                  </span>
                </div>
              </div>
              
              <h2 style={{ fontSize: '1.6rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '1.5rem', lineHeight: '1.35' }}>
                {selectedArticle.title}
              </h2>
              
              <div className="news-modal-paragraphs">
                {selectedArticle.content ? (
                  selectedArticle.content.split(/\n+/).map((para, idx) => (
                    <p key={idx} className="news-modal-p">
                      {para.trim()}
                    </p>
                  ))
                ) : (
                  <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>Konten berita tidak tersedia.</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{ padding: '1.25rem 2.5rem', borderTop: '1px solid var(--color-border)', display: 'flex', justifyContent: 'flex-end', backgroundColor: '#f8fafc' }}>
              <button 
                onClick={() => setSelectedArticle(null)}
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
