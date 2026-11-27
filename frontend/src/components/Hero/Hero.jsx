import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, CheckCircle } from 'lucide-react';
import { API_BASE_URL, getMediaUrl } from '../../config/api';
import './Hero.css';

const DEFAULT_HERO = {
  hero_badge: 'Resmi Terakreditasi KEMNAKER RI',
  hero_title: 'Raih Karir Global Sejak Usia Muda: Bekerja Resmi di Jepang',
  hero_description: 'Program Magang Resmi (Ginou Jisshusei) dan Pekerja Keahlian Khusus (Tokutei Ginou / SSW). Kami membimbing putra-putri Anda dari nol (tanpa dasar bahasa) hingga sukses terbang dan mandiri di Jepang.',
  hero_image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop',
  hero_bg_image: 'https://images.unsplash.com/photo-1542051841857-5f90071e7989?q=80&w=1920&auto=format&fit=crop',
  hero_card_title: '98% Alumni Lulus',
  hero_card_subtitle: 'Terbang & Kerja di Jepang'
};

export default function Hero() {
  const navigate = useNavigate();
  const [content, setContent] = useState(DEFAULT_HERO);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/settings`)
      .then(res => res.json())
      .then(result => {
        if (result.success && result.data) {
          setContent(prev => ({ ...prev, ...result.data }));
        }
      })
      .catch(() => {});
  }, []);

  const handleRegisterClick = () => {
    navigate('/daftar');
  };

  const heroBg = content.hero_bg_image ? getMediaUrl(content.hero_bg_image) : DEFAULT_HERO.hero_bg_image;

  return (
    <section 
      id="hero" 
      className="hero"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(15, 44, 89, 0.92) 0%, rgba(8, 27, 59, 0.96) 100%), url(${heroBg})`,
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center center',
        backgroundSize: 'cover'
      }}
    >
      <div className="container">
        <div className="hero-grid">
          {/* Left Column: Headline and CTA */}
          <div className="hero-content animate-slide-up">
            <div className="hero-badge">
              <span style={{ display: 'inline-block', width: '8px', height: '8px', backgroundColor: 'var(--color-accent-red)', borderRadius: '50%' }}></span>
              {content.hero_badge || DEFAULT_HERO.hero_badge}
            </div>
            
            <h1 className="hero-title">
              {content.hero_title || DEFAULT_HERO.hero_title}
            </h1>
            
            <p className="hero-description">
              {content.hero_description || DEFAULT_HERO.hero_description}
            </p>
            
            <div className="hero-actions">
              <button onClick={handleRegisterClick} className="btn btn-primary btn-lg">
                <Send size={18} />
                Daftar Sekarang
              </button>
              <a href="#program" className="btn btn-outline" style={{ color: 'var(--color-bg-white)', borderColor: 'var(--color-bg-white)' }}>
                Pelajari Program
              </a>
            </div>
          </div>

          {/* Right Column: Visual Component */}
          <div className="hero-image-container animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="hero-image-wrapper">
              <img 
                src={getMediaUrl(content.hero_image) || DEFAULT_HERO.hero_image} 
                alt="Pelatihan LPK Jepang" 
              />
              
              {/* Floating trust card */}
              <div className="hero-floating-card animate-float">
                <div className="hero-floating-icon">
                  <CheckCircle size={24} />
                </div>
                <div className="hero-floating-text">
                  <h4>{content.hero_card_title || DEFAULT_HERO.hero_card_title}</h4>
                  <p>{content.hero_card_subtitle || DEFAULT_HERO.hero_card_subtitle}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
