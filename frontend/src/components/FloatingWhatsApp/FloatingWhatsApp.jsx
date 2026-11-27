import React, { useState, useEffect } from 'react';
import { MessageSquare } from 'lucide-react';
import { API_BASE_URL } from '../../config/api';
import './FloatingWhatsApp.css';

const DEFAULT_WA = '62895600157209';

export default function FloatingWhatsApp() {
  const [waNumber, setWaNumber] = useState(DEFAULT_WA);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/settings`)
      .then(res => res.json())
      .then(result => {
        if (result.success && result.data && result.data.contact_whatsapp) {
          setWaNumber(result.data.contact_whatsapp);
        }
      })
      .catch(() => {});
  }, []);

  const handleClick = () => {
    const cleanNumber = waNumber.replace(/[^0-9]/g, '');
    const text = encodeURIComponent("Halo Admin LPK KIYORAKA, saya membaca website Anda dan ingin bertanya mengenai pendaftaran magang/kerja ke Jepang.");
    window.open(`https://api.whatsapp.com/send?phone=${cleanNumber}&text=${text}`, '_blank');
  };

  return (
    <div className="floating-wa">
      <div className="floating-wa-badge">Tanya Kami (Online)</div>
      <button
        onClick={handleClick}
        className="floating-wa-btn"
        aria-label="Chat WhatsApp"
      >
        <MessageSquare size={30} />
      </button>
    </div>
  );
}
