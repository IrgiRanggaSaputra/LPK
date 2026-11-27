import React, { useState, useEffect } from 'react';
import { PlaneTakeoff, Building2, Timer, GraduationCap, Award, Users, CheckCircle } from 'lucide-react';
import { API_BASE_URL } from '../../config/api';
import './Statistics.css';

const DEFAULT_STATS = [
  { id: 1, icon: 'plane', number: '1.250', suffix: '+', label: 'Alumni Terbang' },
  { id: 2, icon: 'building', number: '48', suffix: '+', label: 'Mitra Perusahaan' },
  { id: 3, icon: 'timer', number: '4-6', suffix: 'Bulan', label: 'Waktu Pelatihan' },
  { id: 4, icon: 'graduation', number: '100', suffix: '%', label: 'Proses Resmi' }
];

export default function Statistics() {
  const [stats, setStats] = useState(DEFAULT_STATS);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/statistics`)
      .then(res => res.json())
      .then(result => {
        if (result.success && result.data && result.data.length > 0) {
          setStats(result.data);
        }
      })
      .catch(() => {});
  }, []);

  const renderIcon = (iconName) => {
    switch (iconName) {
      case 'plane':
        return <PlaneTakeoff size={36} />;
      case 'building':
        return <Building2 size={36} />;
      case 'timer':
        return <Timer size={36} />;
      case 'graduation':
        return <GraduationCap size={36} />;
      case 'award':
        return <Award size={36} />;
      case 'users':
        return <Users size={36} />;
      default:
        return <CheckCircle size={36} />;
    }
  };

  return (
    <section className="section container animate-slide-up">
      <div className="stats-banner">
        <div className="stats-grid">
          {stats.map((stat, idx) => (
            <div key={stat.id || idx} className="stats-item">
              <div className="stats-icon">
                {renderIcon(stat.icon)}
              </div>
              <div className="stats-number">
                {stat.number}<span>{stat.suffix}</span>
              </div>
              <div className="stats-label">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
