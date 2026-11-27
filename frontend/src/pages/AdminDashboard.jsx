import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import logoImg from '../images/kiyoraka.png';
import { API_BASE_URL, getMediaUrl } from '../config/api';
import {
  Newspaper,
  Users,
  FileText,
  Trash2,
  Edit3,
  Plus,
  ExternalLink,
  Check,
  Loader2,
  LogOut,
  Calendar,
  AlertCircle,
  Download,
  Eye,
  X,
  Printer,
  FileSpreadsheet,
  GraduationCap,
  HelpCircle,
  Building2,
  ListOrdered,
  Settings,
  Save,
  Phone,
  MapPin,
  Mail,
  Globe,
  Upload,
  Image as ImageIcon,
  Menu,
  Archive,
  ArchiveRestore,
  Search,
  Filter,
  RotateCcw
} from 'lucide-react';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('news'); // 'news', 'registrants', 'testimonials', 'programs', 'faqs', 'facilities', 'flow', 'settings'
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const getActiveTabTitle = (tab) => {
    switch (tab) {
      case 'news': return 'Kelola Berita & Informasi';
      case 'registrants': return 'Daftar Calon Peserta & CV';
      case 'programs': return 'Kelola Program Pelatihan';
      case 'faqs': return 'Kelola Tanya Jawab (FAQ)';
      case 'testimonials': return 'Kelola Testimoni Alumni';
      case 'facilities': return 'Kelola Fasilitas Belajar & Asrama';
      case 'flow': return 'Kelola Alur Proses Keberangkatan';
      case 'settings': return 'Pengaturan Konten & Kontak Website';
      case 'users': return 'Manajemen Akun Pengguna Admin';
      default: return 'Admin Dashboard';
    }
  };

  // Global UI feedback states
  const [notification, setNotification] = useState({ type: '', message: '' });
  const [btnLoading, setBtnLoading] = useState(false);

  /* ==========================================================================
     NEWS STATE
     ========================================================================== */
  const [newsList, setNewsList] = useState([]);
  const [newsLoading, setNewsLoading] = useState(false);
  const [newsFormData, setNewsFormData] = useState({
    title: '',
    content: '',
    category: 'Tips & Trik',
    image_url: ''
  });
  const [editingId, setEditingId] = useState(null);
  const [newsFile, setNewsFile] = useState(null);
  const newsFileRef = useRef(null);
  const [previewNewsArticle, setPreviewNewsArticle] = useState(null);

  /* ==========================================================================
     REGISTRANTS STATE
     ========================================================================== */
  const [registrantsList, setRegistrantsList] = useState([]);
  const [registrantsLoading, setRegistrantsLoading] = useState(false);
  const [selectedRegistrant, setSelectedRegistrant] = useState(null);
  const [candidateSearch, setCandidateSearch] = useState('');
  const [candidateJobFilter, setCandidateJobFilter] = useState('all');
  const [candidateArchiveTab, setCandidateArchiveTab] = useState('active'); // 'active', 'archived', 'all'

  /* ==========================================================================
     TESTIMONIALS STATE
     ========================================================================== */
  const [testimonialsList, setTestimonialsList] = useState([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(false);
  const [testimonialFormData, setTestimonialFormData] = useState({
    name: '',
    city: '',
    program: '',
    quote: '',
    avatar: ''
  });
  const [editingTestimonialId, setEditingTestimonialId] = useState(null);
  const [testimonialFile, setTestimonialFile] = useState(null);
  const testimonialFileRef = useRef(null);
  const [previewTestimonial, setPreviewTestimonial] = useState(null);

  /* ==========================================================================
     USERS STATE (ADMIN MANAGEMENT)
     ========================================================================== */
  const [usersList, setUsersList] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userFormData, setUserFormData] = useState({
    username: '',
    name: '',
    role: 'Admin',
    password: ''
  });
  const [editingUserId, setEditingUserId] = useState(null);
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);

  /* ==========================================================================
     PROGRAMS STATE
     ========================================================================== */
  const [programsList, setProgramsList] = useState([]);
  const [programsLoading, setProgramsLoading] = useState(false);
  const [programFormData, setProgramFormData] = useState({
    badge: 'Magang Kerja',
    title_jp: '',
    title: '',
    description: '',
    detail_1_label: 'Lini Kerja',
    detail_1_val: '',
    detail_2_label: 'Syarat Usia',
    detail_2_val: '',
    detail_3_label: 'Durasi',
    detail_3_val: '',
    detail_4_label: 'Estimasi Gaji',
    detail_4_val: '',
    image_url: '',
    order_num: 0
  });
  const [editingProgramId, setEditingProgramId] = useState(null);
  const [programFile, setProgramFile] = useState(null);
  const programFileRef = useRef(null);

  /* ==========================================================================
     FAQS STATE
     ========================================================================== */
  const [faqsList, setFaqsList] = useState([]);
  const [faqsLoading, setFaqsLoading] = useState(false);
  const [faqFormData, setFaqFormData] = useState({
    question: '',
    answer: '',
    order_num: 0
  });
  const [editingFaqId, setEditingFaqId] = useState(null);

  /* ==========================================================================
     FACILITIES STATE
     ========================================================================== */
  const [facilitiesList, setFacilitiesList] = useState([]);
  const [facilitiesLoading, setFacilitiesLoading] = useState(false);
  const [facilityFormData, setFacilityFormData] = useState({
    title: '',
    description: '',
    icon: 'home',
    image_urls: '',
    order_num: 0
  });
  const [editingFacilityId, setEditingFacilityId] = useState(null);
  const [facilityFiles, setFacilityFiles] = useState([]);
  const facilityFileRef = useRef(null);

  /* ==========================================================================
     FLOW STEPS STATE
     ========================================================================== */
  const [flowStepsList, setFlowStepsList] = useState([]);
  const [flowStepsLoading, setFlowStepsLoading] = useState(false);
  const [flowStepFormData, setFlowStepFormData] = useState({
    step_num: '01',
    title: '',
    description: '',
    order_num: 0
  });
  const [editingFlowStepId, setEditingFlowStepId] = useState(null);

  /* ==========================================================================
     SITE SETTINGS & STATISTICS STATE
     ========================================================================== */
  const [settingsData, setSettingsData] = useState({
    hero_badge: '',
    hero_title: '',
    hero_description: '',
    hero_card_title: '',
    hero_card_subtitle: '',
    about_title: '',
    about_description: '',
    about_badge_title: '',
    about_badge_subtitle: '',
    contact_whatsapp: '',
    contact_phone: '',
    contact_email: '',
    contact_address: '',
    contact_maps_url: ''
  });
  const [statisticsList, setStatisticsList] = useState([]);
  const [heroImageFile, setHeroImageFile] = useState(null);
  const [aboutImageFile, setAboutImageFile] = useState(null);
  const [heroBgImageFile, setHeroBgImageFile] = useState(null);
  const heroImageFileRef = useRef(null);
  const aboutImageFileRef = useRef(null);
  const heroBgImageFileRef = useRef(null);

  // Authentication check & initial data load
  useEffect(() => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      navigate('/admin/login');
    } else {
      fetchNews();
      fetchRegistrants();
      fetchTestimonials();
      fetchPrograms();
      fetchFaqs();
      fetchFacilities();
      fetchFlowSteps();
      fetchSettings();
      fetchStatistics();
      fetchUsers();
    }
  }, [navigate]);

  const triggerNotification = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => {
      setNotification({ type: '', message: '' });
    }, 4000);
  };

  const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  const handleAuthError = () => {
    localStorage.removeItem('adminToken');
    triggerNotification('error', 'Sesi Anda telah berakhir. Harap login kembali.');
    setTimeout(() => {
      navigate('/admin/login');
    }, 1500);
  };

  /* ==========================================================================
     NEWS CRUD
     ========================================================================== */
  const fetchNews = async () => {
    setNewsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/berita`);
      const result = await response.json();
      if (response.ok && result.success) {
        setNewsList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setNewsLoading(false);
    }
  };

  const handleNewsSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!newsFormData.title.trim() || !newsFormData.content.trim()) {
      triggerNotification('error', 'Judul dan konten berita wajib diisi.');
      setBtnLoading(false);
      return;
    }

    try {
      const isEdit = editingId !== null;
      const url = isEdit
        ? `${API_BASE_URL}/api/berita/${editingId}`
        : `${API_BASE_URL}/api/berita`;

      const method = isEdit ? 'PUT' : 'POST';
      const data = new FormData();
      data.append('title', newsFormData.title);
      data.append('content', newsFormData.content);
      data.append('category', newsFormData.category);
      data.append('image_url', newsFormData.image_url);
      if (newsFile) data.append('news_image', newsFile);

      const headers = {};
      const token = localStorage.getItem('adminToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(url, { method, headers, body: data });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'Berita berhasil diperbarui!' : 'Berita berhasil diterbitkan!');
        setNewsFormData({ title: '', content: '', category: 'Tips & Trik', image_url: '' });
        setEditingId(null);
        setNewsFile(null);
        if (newsFileRef.current) newsFileRef.current.value = "";
        fetchNews();
      } else {
        triggerNotification('error', result.message || 'Gagal menyimpan berita.');
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menghubungi server.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleEditClick = (article) => {
    setEditingId(article.id);
    setNewsFormData({
      title: article.title,
      content: article.content,
      category: article.category,
      image_url: article.image_url
    });
    setNewsFile(null);
    if (newsFileRef.current) newsFileRef.current.value = "";
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setNewsFormData({ title: '', content: '', category: 'Tips & Trik', image_url: '' });
    setNewsFile(null);
    if (newsFileRef.current) newsFileRef.current.value = "";
  };

  const handleDeleteClick = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus berita ini?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/berita/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Berita berhasil dihapus.');
        fetchNews();
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================================================================
     TESTIMONIALS CRUD
     ========================================================================== */
  const fetchTestimonials = async () => {
    setTestimonialsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/testimoni`);
      const result = await response.json();
      if (response.ok && result.success) {
        setTestimonialsList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setTestimonialsLoading(false);
    }
  };

  const handleTestimonialSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!testimonialFormData.name.trim() || !testimonialFormData.quote.trim()) {
      triggerNotification('error', 'Nama alumni dan isi kutipan testimoni wajib diisi.');
      setBtnLoading(false);
      return;
    }

    try {
      const isEdit = editingTestimonialId !== null;
      const url = isEdit
        ? `${API_BASE_URL}/api/testimoni/${editingTestimonialId}`
        : `${API_BASE_URL}/api/testimoni`;

      const method = isEdit ? 'PUT' : 'POST';
      const data = new FormData();
      data.append('name', (testimonialFormData.name || '').trim());
      data.append('city', (testimonialFormData.city || '').trim());
      data.append('program', (testimonialFormData.program || '').trim());
      data.append('quote', (testimonialFormData.quote || '').trim());
      data.append('avatar', (testimonialFormData.avatar || '').trim());
      if (testimonialFile) data.append('avatar_image', testimonialFile);

      const headers = {};
      const token = localStorage.getItem('adminToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(url, { method, headers, body: data });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'Testimoni berhasil diperbarui!' : 'Testimoni berhasil ditambahkan!');
        setTestimonialFormData({ name: '', city: '', program: '', quote: '', avatar: '' });
        setEditingTestimonialId(null);
        setTestimonialFile(null);
        if (testimonialFileRef.current) testimonialFileRef.current.value = "";
        fetchTestimonials();
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menghubungi server.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleTestimonialEditClick = (testi) => {
    setEditingTestimonialId(testi.id);
    setTestimonialFormData({
      name: testi.name || '',
      city: testi.city || '',
      program: testi.program || '',
      quote: testi.quote || '',
      avatar: testi.avatar || ''
    });
    setTestimonialFile(null);
    if (testimonialFileRef.current) testimonialFileRef.current.value = "";
  };

  const handleTestimonialCancelEdit = () => {
    setEditingTestimonialId(null);
    setTestimonialFormData({ name: '', city: '', program: '', quote: '', avatar: '' });
    setTestimonialFile(null);
    if (testimonialFileRef.current) testimonialFileRef.current.value = "";
  };

  const handleTestimonialDeleteClick = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus testimoni ini?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/testimoni/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Testimoni berhasil dihapus.');
        fetchTestimonials();
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================================================================
     REGISTRANTS LISTING & EXPORTS
     ========================================================================== */
  const fetchRegistrants = async () => {
    setRegistrantsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/pendaftar`, {
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        setRegistrantsList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRegistrantsLoading(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const token = localStorage.getItem('adminToken');
      const statusQuery = candidateArchiveTab !== 'all' ? `?status=${candidateArchiveTab}` : '';
      const response = await fetch(`${API_BASE_URL}/api/pendaftar/export/csv${statusQuery}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.status === 401) return handleAuthError();
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `laporan_pendaftar_${candidateArchiveTab}_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      triggerNotification('success', 'File CSV berhasil diunduh!');
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal mengekspor data CSV.');
    }
  };

  const handleToggleArchive = async (id, name, isCurrentlyArchived) => {
    const actionWord = isCurrentlyArchived ? 'memulihkan' : 'mengarsipkan';
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/api/pendaftar/${id}/archive`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', result.message);
        setRegistrantsList(prev => prev.map(item => item.id === id ? { ...item, is_archived: result.is_archived } : item));
        if (selectedRegistrant && selectedRegistrant.id === id) {
          setSelectedRegistrant(prev => ({ ...prev, is_archived: result.is_archived }));
        }
      } else {
        triggerNotification('error', result.message || `Gagal ${actionWord} data pendaftar.`);
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', `Terjadi kesalahan sistem saat ${actionWord} data.`);
    }
  };

  const handleResetRegistrants = async () => {
    if (!window.confirm(`⚠️ PERINGATAN:\nApakah Anda yakin ingin MENGHAPUS SEMUA (${registrantsList.length}) data calon peserta?\n\nTindakan ini akan mengosongkan seluruh formulir pendaftaran dan mengulang nomor urut ID dari #1.`)) {
      return;
    }

    try {
      setBtnLoading(true);
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/api/pendaftar/reset`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Seluruh data calon peserta berhasil di-reset!');
        fetchRegistrants();
      } else {
        triggerNotification('error', result.message || 'Gagal mereset data pendaftar.');
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Terjadi kesalahan sistem saat mereset data.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleDeleteSingleRegistrant = async (id, name) => {
    if (!window.confirm(`Hapus data pendaftaran atas nama "${name}"?`)) return;
    try {
      const token = localStorage.getItem('adminToken');
      const response = await fetch(`${API_BASE_URL}/api/pendaftar/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Data pendaftar berhasil dihapus.');
        fetchRegistrants();
      } else {
        triggerNotification('error', result.message || 'Gagal menghapus pendaftar.');
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menghapus pendaftar.');
    }
  };

  const handlePrintPdf = (candidate) => {
    const printWindow = window.open('', '_blank', 'width=850,height=950');
    if (!printWindow) return alert('Gagal membuka jendela cetak. Pastikan pop-up diizinkan.');

    const ijazahUrl = candidate.ijazah_photo ? getMediaUrl(candidate.ijazah_photo) : '';
    const simUrl = candidate.sim_a_photo ? getMediaUrl(candidate.sim_a_photo) : '';
    const certUrl = candidate.certificate_photo ? getMediaUrl(candidate.certificate_photo) : '';

    printWindow.document.write(`
      <html>
        <head>
          <title>CV Pendaftar - ${candidate.name}</title>
          <style>
            body { font-family: 'Arial', sans-serif; color: #1e293b; padding: 40px; line-height: 1.6; }
            .header { border-bottom: 3px solid #D80032; padding-bottom: 12px; margin-bottom: 25px; display: flex; justify-content: space-between; align-items: center; }
            .header h1 { color: #0F2C59; margin: 0 0 5px 0; font-size: 24px; font-weight: 800; }
            .section-title { background: #0F2C59; color: #fff; padding: 6px 12px; font-size: 13px; font-weight: bold; margin-top: 18px; margin-bottom: 10px; border-radius: 3px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 10px; font-size: 12px; }
            td { padding: 6px 8px; border-bottom: 1px solid #e2e8f0; }
            td.label { width: 35%; font-weight: bold; color: #475569; background: #f8fafc; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <h1>LPK KIYORAKA ASIA GLOBAL</h1>
              <p>Formulir Biodata Resmi & CV Calon Tenaga Kerja Jepang</p>
            </div>
            <div style="text-align: right; font-size: 11px;">
              <b>No. Registrasi:</b> #${candidate.id}<br/>
              <b>Tanggal:</b> ${new Date(candidate.created_at).toLocaleDateString('id-ID')}
            </div>
          </div>
          <div class="section-title">I. DATA PRIBADI & FISIK</div>
          <table>
            <tr><td class="label">Nama Lengkap</td><td><b>${candidate.name}</b></td></tr>
            <tr><td class="label">Nomor WhatsApp</td><td>${candidate.whatsapp}</td></tr>
            <tr><td class="label">Jenis Kelamin</td><td>${candidate.gender}</td></tr>
            <tr><td class="label">TTL / Usia</td><td>${candidate.birth_place_date} (${candidate.age} Tahun)</td></tr>
            <tr><td class="label">Status Perkawinan</td><td>${candidate.marital_status}</td></tr>
            <tr><td class="label">Tinggi / Berat Badan</td><td>${candidate.height} cm / ${candidate.weight} kg</td></tr>
            <tr><td class="label">Bertato?</td><td>${candidate.has_tattoo}</td></tr>
            <tr><td class="label">Alamat Lengkap</td><td>${candidate.address}</td></tr>
          </table>
          <div class="section-title">II. PENDIDIKAN & KEAHLIAN</div>
          <table>
            <tr><td class="label">Pendidikan Terakhir / Jurusan</td><td>${candidate.last_education} - ${candidate.major}</td></tr>
            <tr><td class="label">Memiliki SIM A</td><td>${candidate.has_sim_a}</td></tr>
            <tr><td class="label">Belajar Bahasa Jepang</td><td>${candidate.studied_japanese} (Level: ${candidate.japanese_level})</td></tr>
            <tr><td class="label">Memiliki Sertifikat</td><td>${candidate.has_certificate}</td></tr>
            <tr><td class="label">Job yang Diminati</td><td><b>${candidate.desired_job}</b></td></tr>
            <tr><td class="label">Tujuan / Alasan</td><td>${candidate.japan_reason}</td></tr>
          </table>
          <div class="section-title">III. DOKUMEN LAMPIRAN</div>
          <p style="font-size: 11px;">
            ${ijazahUrl ? `<a href="${ijazahUrl}" target="_blank">Lihat Ijazah</a> | ` : ''}
            ${simUrl ? `<a href="${simUrl}" target="_blank">Lihat SIM A</a> | ` : ''}
            ${certUrl ? `<a href="${certUrl}" target="_blank">Lihat Sertifikat</a>` : ''}
          </p>
          <script>
            window.onload = function() { window.print(); window.onafterprint = function() { window.close(); }; }
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleWaContact = (phone, name, program) => {
    const cleanPhone = phone.replace(/[^0-9]/g, '');
    const message = encodeURIComponent(`Halo ${name},\n\nKami dari *LPK Jepang Resmi* ingin menindaklanjuti formulir pendaftaran Anda untuk program *${program}*. Apakah Anda memiliki waktu untuk wawancara seleksi administrasi awal?`);
    window.open(`https://api.whatsapp.com/send?phone=${cleanPhone}&text=${message}`, '_blank');
  };

  /* ==========================================================================
     PROGRAMS CRUD
     ========================================================================== */
  const fetchPrograms = async () => {
    setProgramsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/programs`);
      const result = await response.json();
      if (response.ok && result.success) {
        setProgramsList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setProgramsLoading(false);
    }
  };

  const handleProgramSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!programFormData.title.trim()) {
      triggerNotification('error', 'Nama program wajib diisi.');
      setBtnLoading(false);
      return;
    }

    try {
      const isEdit = editingProgramId !== null;
      const url = isEdit
        ? `${API_BASE_URL}/api/programs/${editingProgramId}`
        : `${API_BASE_URL}/api/programs`;

      const method = isEdit ? 'PUT' : 'POST';
      const data = new FormData();
      Object.keys(programFormData).forEach(k => {
        data.append(k, programFormData[k]);
      });
      if (programFile) data.append('image', programFile);

      const headers = {};
      const token = localStorage.getItem('adminToken');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(url, { method, headers, body: data });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'Program berhasil diperbarui!' : 'Program berhasil ditambahkan!');
        setProgramFormData({
          badge: 'Magang Kerja',
          title_jp: '',
          title: '',
          description: '',
          detail_1_label: 'Lini Kerja',
          detail_1_val: '',
          detail_2_label: 'Syarat Usia',
          detail_2_val: '',
          detail_3_label: 'Durasi',
          detail_3_val: '',
          detail_4_label: 'Estimasi Gaji',
          detail_4_val: '',
          image_url: '',
          order_num: 0
        });
        setEditingProgramId(null);
        setProgramFile(null);
        if (programFileRef.current) programFileRef.current.value = "";
        fetchPrograms();
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menyimpan program.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleProgramEditClick = (p) => {
    setEditingProgramId(p.id);
    setProgramFormData({
      badge: p.badge || 'Magang Kerja',
      title_jp: p.title_jp || '',
      title: p.title || '',
      description: p.description || '',
      detail_1_label: p.detail_1_label || '',
      detail_1_val: p.detail_1_val || '',
      detail_2_label: p.detail_2_label || '',
      detail_2_val: p.detail_2_val || '',
      detail_3_label: p.detail_3_label || '',
      detail_3_val: p.detail_3_val || '',
      detail_4_label: p.detail_4_label || '',
      detail_4_val: p.detail_4_val || '',
      image_url: p.image_url || '',
      order_num: p.order_num || 0
    });
    setProgramFile(null);
    if (programFileRef.current) programFileRef.current.value = "";
  };

  const handleProgramCancelEdit = () => {
    setEditingProgramId(null);
    setProgramFormData({
      badge: 'Magang Kerja',
      title_jp: '',
      title: '',
      description: '',
      detail_1_label: 'Lini Kerja',
      detail_1_val: '',
      detail_2_label: 'Syarat Usia',
      detail_2_val: '',
      detail_3_label: 'Durasi',
      detail_3_val: '',
      detail_4_label: 'Estimasi Gaji',
      detail_4_val: '',
      image_url: '',
      order_num: 0
    });
    setProgramFile(null);
    if (programFileRef.current) programFileRef.current.value = "";
  };

  const handleProgramDeleteClick = async (id) => {
    if (!window.confirm('Yakin ingin menghapus program ini?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/programs/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Program berhasil dihapus.');
        fetchPrograms();
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================================================================
     FAQS CRUD
     ========================================================================== */
  const fetchFaqs = async () => {
    setFaqsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/faqs`);
      const result = await response.json();
      if (response.ok && result.success) {
        setFaqsList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFaqsLoading(false);
    }
  };

  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!faqFormData.question.trim() || !faqFormData.answer.trim()) {
      triggerNotification('error', 'Pertanyaan dan jawaban FAQ wajib diisi.');
      setBtnLoading(false);
      return;
    }

    try {
      const isEdit = editingFaqId !== null;
      const url = isEdit ? `${API_BASE_URL}/api/faqs/${editingFaqId}` : `${API_BASE_URL}/api/faqs`;
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(faqFormData)
      });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'FAQ berhasil diperbarui!' : 'FAQ berhasil ditambahkan!');
        setFaqFormData({ question: '', answer: '', order_num: 0 });
        setEditingFaqId(null);
        fetchFaqs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBtnLoading(false);
    }
  };

  const handleFaqEditClick = (f) => {
    setEditingFaqId(f.id);
    setFaqFormData({ question: f.question, answer: f.answer, order_num: f.order_num || 0 });
  };

  const handleFaqCancelEdit = () => {
    setEditingFaqId(null);
    setFaqFormData({ question: '', answer: '', order_num: 0 });
  };

  const handleFaqDeleteClick = async (id) => {
    if (!window.confirm('Yakin ingin menghapus FAQ ini?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/faqs/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'FAQ berhasil dihapus.');
        fetchFaqs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================================================================
     FACILITIES CRUD
     ========================================================================== */
  const fetchFacilities = async () => {
    setFacilitiesLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/facilities`);
      const result = await response.json();
      if (response.ok && result.success) {
        setFacilitiesList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFacilitiesLoading(false);
    }
  };

  const handleRemoveExistingFacilityImage = (imgIdx) => {
    const current = facilityFormData.image_urls ? facilityFormData.image_urls.split(',').map(s => s.trim()).filter(Boolean) : [];
    const updated = current.filter((_, idx) => idx !== imgIdx);
    setFacilityFormData(prev => ({ ...prev, image_urls: updated.join(',') }));
  };

  const handleRemoveNewFacilityFile = (fileIdx) => {
    setFacilityFiles(prev => prev.filter((_, idx) => idx !== fileIdx));
  };

  const handleFacilitySubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!facilityFormData.title.trim()) {
      triggerNotification('error', 'Judul fasilitas wajib diisi.');
      setBtnLoading(false);
      return;
    }

    try {
      const isEdit = editingFacilityId !== null;
      const url = isEdit ? `${API_BASE_URL}/api/facilities/${editingFacilityId}` : `${API_BASE_URL}/api/facilities`;
      const method = isEdit ? 'PUT' : 'POST';

      const data = new FormData();
      data.append('title', facilityFormData.title);
      data.append('description', facilityFormData.description || '');
      data.append('icon', facilityFormData.icon || 'home');
      data.append('order_num', facilityFormData.order_num || 0);
      data.append('image_urls', facilityFormData.image_urls || '');

      // Append each selected file for multiple upload
      facilityFiles.forEach((file) => {
        data.append('facility_images', file);
      });

      const token = localStorage.getItem('adminToken');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(url, {
        method,
        headers,
        body: data
      });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'Fasilitas berhasil diperbarui!' : 'Fasilitas berhasil ditambahkan!');
        setFacilityFormData({ title: '', description: '', icon: 'home', image_urls: '', order_num: 0 });
        setFacilityFiles([]);
        if (facilityFileRef.current) facilityFileRef.current.value = '';
        setEditingFacilityId(null);
        fetchFacilities();
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menyimpan fasilitas.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleFacilityEditClick = (fac) => {
    setEditingFacilityId(fac.id);
    setFacilityFormData({
      title: fac.title,
      description: fac.description,
      icon: fac.icon || 'home',
      image_urls: fac.image_urls || '',
      order_num: fac.order_num || 0
    });
    setFacilityFiles([]);
    if (facilityFileRef.current) facilityFileRef.current.value = '';
  };

  const handleFacilityCancelEdit = () => {
    setEditingFacilityId(null);
    setFacilityFormData({ title: '', description: '', icon: 'home', image_urls: '', order_num: 0 });
    setFacilityFiles([]);
    if (facilityFileRef.current) facilityFileRef.current.value = '';
  };

  const handleFacilityDeleteClick = async (id) => {
    if (!window.confirm('Yakin ingin menghapus fasilitas ini?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/facilities/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Fasilitas berhasil dihapus.');
        fetchFacilities();
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================================================================
     FLOW STEPS CRUD
     ========================================================================== */
  const fetchFlowSteps = async () => {
    setFlowStepsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/flow-steps`);
      const result = await response.json();
      if (response.ok && result.success) {
        setFlowStepsList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setFlowStepsLoading(false);
    }
  };

  const handleFlowStepSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!flowStepFormData.title.trim()) {
      triggerNotification('error', 'Judul alur langkah wajib diisi.');
      setBtnLoading(false);
      return;
    }

    try {
      const isEdit = editingFlowStepId !== null;
      const url = isEdit ? `${API_BASE_URL}/api/flow-steps/${editingFlowStepId}` : `${API_BASE_URL}/api/flow-steps`;
      const method = isEdit ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(flowStepFormData)
      });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'Langkah alur berhasil diperbarui!' : 'Langkah alur berhasil ditambahkan!');
        setFlowStepFormData({ step_num: '01', title: '', description: '', order_num: 0 });
        setEditingFlowStepId(null);
        fetchFlowSteps();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setBtnLoading(false);
    }
  };

  const handleFlowStepEditClick = (step) => {
    setEditingFlowStepId(step.id);
    setFlowStepFormData({
      step_num: step.step_num || '01',
      title: step.title,
      description: step.description,
      order_num: step.order_num || 0
    });
  };

  const handleFlowStepCancelEdit = () => {
    setEditingFlowStepId(null);
    setFlowStepFormData({ step_num: '01', title: '', description: '', order_num: 0 });
  };

  const handleFlowStepDeleteClick = async (id) => {
    if (!window.confirm('Yakin ingin menghapus langkah ini?')) return;
    try {
      const response = await fetch(`${API_BASE_URL}/api/flow-steps/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Langkah berhasil dihapus.');
        fetchFlowSteps();
      }
    } catch (err) {
      console.error(err);
    }
  };

  /* ==========================================================================
     SETTINGS & STATISTICS
     ========================================================================== */
  const fetchSettings = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/settings`);
      const result = await response.json();
      if (response.ok && result.success && result.data) {
        setSettingsData(prev => ({ ...prev, ...result.data }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/statistics`);
      const result = await response.json();
      if (response.ok && result.success) {
        setStatisticsList(result.data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSettingsSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    try {
      const data = new FormData();
      Object.keys(settingsData).forEach(k => {
        data.append(k, settingsData[k]);
      });
      if (heroImageFile) data.append('hero_image', heroImageFile);
      if (aboutImageFile) data.append('about_image', aboutImageFile);
      if (heroBgImageFile) data.append('hero_bg_image', heroBgImageFile);

      const token = localStorage.getItem('adminToken');
      const headers = {};
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const response = await fetch(`${API_BASE_URL}/api/settings`, {
        method: 'PUT',
        headers,
        body: data
      });
      if (response.status === 401) return handleAuthError();

      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Pengaturan & konten website berhasil diperbarui!');
        fetchSettings();
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal memperbarui pengaturan website.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleStatChange = (id, field, value) => {
    setStatisticsList(prev => prev.map(s => s.id === id ? { ...s, [field]: value } : s));
  };

  const handleSaveStat = async (stat) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/statistics/${stat.id}`, {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(stat)
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', `Statistik "${stat.label}" berhasil disimpan!`);
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menyimpan statistik.');
    }
  };

  /* ==========================================================================
     USER MANAGEMENT CRUD
     ========================================================================== */
  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/api/users`, {
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        setUsersList(result.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUsersLoading(false);
    }
  };

  const handleUserSubmit = async (e) => {
    e.preventDefault();
    setBtnLoading(true);

    if (!userFormData.username || !userFormData.username.trim()) {
      triggerNotification('error', 'Username wajib diisi.');
      setBtnLoading(false);
      return;
    }

    const isEdit = editingUserId !== null;
    if (!isEdit && (!userFormData.password || userFormData.password.trim().length < 5)) {
      triggerNotification('error', 'Password minimal 5 karakter untuk pengguna baru.');
      setBtnLoading(false);
      return;
    }

    try {
      const url = isEdit
        ? `${API_BASE_URL}/api/users/${editingUserId}`
        : `${API_BASE_URL}/api/users`;

      const method = isEdit ? 'PUT' : 'POST';
      const payload = {
        username: userFormData.username.trim(),
        name: userFormData.name ? userFormData.name.trim() : userFormData.username.trim(),
        role: userFormData.role || 'Admin',
        password: userFormData.password && userFormData.password.trim() ? userFormData.password.trim() : undefined
      };

      const response = await fetch(url, {
        method,
        headers: getAuthHeaders(),
        body: JSON.stringify(payload)
      });

      if (response.status === 401) return handleAuthError();
      const result = await response.json();

      if (response.ok && result.success) {
        triggerNotification('success', isEdit ? 'Pengguna berhasil diperbarui!' : 'Pengguna berhasil ditambahkan!');
        setUserFormData({ username: '', name: '', role: 'Admin', password: '' });
        setEditingUserId(null);
        setIsUserModalOpen(false);
        fetchUsers();
      } else {
        triggerNotification('error', result.message || 'Gagal menyimpan pengguna.');
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menghubungi server.');
    } finally {
      setBtnLoading(false);
    }
  };

  const handleUserEditClick = (user) => {
    setEditingUserId(user.id);
    setUserFormData({
      username: user.username,
      name: user.name || '',
      role: user.role || 'Admin',
      password: ''
    });
    setIsUserModalOpen(true);
  };

  const handleUserDeleteClick = async (user) => {
    if (usersList.length <= 1) {
      triggerNotification('error', 'Tidak dapat menghapus satu-satunya akun admin yang tersisa.');
      return;
    }
    if (!window.confirm(`Apakah Anda yakin ingin menghapus akun pengguna '${user.username}'?`)) return;

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/${user.id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
      });
      if (response.status === 401) return handleAuthError();
      const result = await response.json();
      if (response.ok && result.success) {
        triggerNotification('success', 'Akun pengguna berhasil dihapus.');
        fetchUsers();
      } else {
        triggerNotification('error', result.message || 'Gagal menghapus pengguna.');
      }
    } catch (err) {
      console.error(err);
      triggerNotification('error', 'Gagal menghubungi server.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    navigate('/admin/login');
  };

  // Dynamic Candidate Calculations (Active vs Archive, Search & Filter)
  const activeRegistrants = registrantsList.filter(r => !r.is_archived);
  const archivedRegistrants = registrantsList.filter(r => Boolean(r.is_archived));
  const uniqueCandidateJobs = Array.from(new Set(registrantsList.map(r => r.desired_job).filter(Boolean))).sort();

  const filteredRegistrants = registrantsList.filter((item) => {
    // 1. Archive Tab Filter
    const isArchived = Boolean(item.is_archived);
    if (candidateArchiveTab === 'active' && isArchived) return false;
    if (candidateArchiveTab === 'archived' && !isArchived) return false;

    // 2. Job Filter
    if (candidateJobFilter !== 'all' && item.desired_job !== candidateJobFilter) {
      return false;
    }

    // 3. Search Query
    if (candidateSearch.trim()) {
      const q = candidateSearch.toLowerCase().trim();
      const matchId = String(item.id).includes(q) || `#${item.id}`.includes(q);
      const matchName = item.name ? item.name.toLowerCase().includes(q) : false;
      const matchWa = item.whatsapp ? item.whatsapp.toLowerCase().includes(q) : false;
      const matchJob = item.desired_job ? item.desired_job.toLowerCase().includes(q) : false;
      const matchEdu = item.last_education ? item.last_education.toLowerCase().includes(q) : false;
      const matchMajor = item.major ? item.major.toLowerCase().includes(q) : false;
      const matchAddr = item.address ? item.address.toLowerCase().includes(q) : false;
      const matchCity = item.birth_place_date ? item.birth_place_date.toLowerCase().includes(q) : false;
      return matchId || matchName || matchWa || matchJob || matchEdu || matchMajor || matchAddr || matchCity;
    }

    return true;
  });

  return (
    <div className="admin-layout">

      {/* Mobile Backdrop Overlay */}
      {sidebarOpen && (
        <div 
          className="admin-sidebar-backdrop" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Side Navbar */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="admin-sidebar-header">
          <a href="/" className="admin-sidebar-brand">
            <img src={logoImg} alt="Logo LPK Kiyoraka" className="admin-sidebar-logo" />
            <div className="admin-sidebar-brand-text">
              <span>LPK KIYORAKA</span>
              <small>Admin Panel</small>
            </div>
          </a>
          <button 
            className="admin-sidebar-close-btn" 
            onClick={() => setSidebarOpen(false)}
            aria-label="Tutup Menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="admin-sidebar-nav">
          <span className="admin-sidebar-section-title">MENU UTAMA</span>
          
          <button 
            onClick={() => { setActiveTab('news'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'news' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <Newspaper size={18} />
            </div>
            <span className="admin-nav-item-text">Kelola Berita</span>
            {newsList.length > 0 && <span className="admin-nav-badge">{newsList.length}</span>}
          </button>

          <button 
            onClick={() => { setActiveTab('registrants'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'registrants' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <Users size={18} />
            </div>
            <span className="admin-nav-item-text">Daftar Pendaftar</span>
            {registrantsList.length > 0 && (
              <span className="admin-nav-badge red">
                {activeRegistrants.length}
              </span>
            )}
          </button>

          <button 
            onClick={() => { setActiveTab('programs'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'programs' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <GraduationCap size={18} />
            </div>
            <span className="admin-nav-item-text">Kelola Program</span>
            {programsList.length > 0 && <span className="admin-nav-badge">{programsList.length}</span>}
          </button>

          <button 
            onClick={() => { setActiveTab('faqs'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'faqs' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <HelpCircle size={18} />
            </div>
            <span className="admin-nav-item-text">Kelola FAQ</span>
            {faqsList.length > 0 && <span className="admin-nav-badge">{faqsList.length}</span>}
          </button>

          <button 
            onClick={() => { setActiveTab('testimonials'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'testimonials' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <FileText size={18} />
            </div>
            <span className="admin-nav-item-text">Kelola Testimoni</span>
            {testimonialsList.length > 0 && <span className="admin-nav-badge">{testimonialsList.length}</span>}
          </button>

          <span className="admin-sidebar-section-title" style={{ marginTop: '1.25rem' }}>PENGATURAN KONTEN</span>

          <button 
            onClick={() => { setActiveTab('facilities'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'facilities' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <Building2 size={18} />
            </div>
            <span className="admin-nav-item-text">Kelola Fasilitas</span>
          </button>

          <button 
            onClick={() => { setActiveTab('flow'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'flow' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <ListOrdered size={18} />
            </div>
            <span className="admin-nav-item-text">Kelola Alur</span>
          </button>

          <button 
            onClick={() => { setActiveTab('settings'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'settings' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <Settings size={18} />
            </div>
            <span className="admin-nav-item-text">Konten & Kontak Web</span>
          </button>

          <span className="admin-sidebar-section-title" style={{ marginTop: '1.25rem' }}>PENGGUNA & SISTEM</span>

          <button 
            onClick={() => { setActiveTab('users'); setSidebarOpen(false); }} 
            className={`admin-nav-item ${activeTab === 'users' ? 'active' : ''}`}
          >
            <div className="admin-nav-item-icon">
              <Users size={18} />
            </div>
            <span className="admin-nav-item-text">Manajemen User</span>
            {usersList.length > 0 && <span className="admin-nav-badge">{usersList.length}</span>}
          </button>
        </div>

        {/* Sidebar Footer */}
        <div className="admin-sidebar-footer">
          <a href="/" target="_blank" rel="noreferrer" className="admin-sidebar-footer-link">
            <Globe size={16} />
            <span>Lihat Website</span>
          </a>
          <button onClick={handleLogout} className="admin-sidebar-logout-btn">
            <LogOut size={16} />
            <span>Keluar / Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="admin-main-wrapper">
        {/* Topbar */}
        <header className="admin-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button 
              className="admin-mobile-menu-btn" 
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka Menu"
            >
              <Menu size={22} />
            </button>
            <div className="admin-current-page-title">
              <h2>{getActiveTabTitle(activeTab)}</h2>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <span className="admin-user-pill">
              <span className="admin-user-dot"></span>
              Admin LPK
            </span>
            <a href="/" target="_blank" rel="noreferrer" className="btn btn-outline btn-mini" style={{ borderColor: 'var(--color-border)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <Globe size={13} />
              Website
            </a>
            <button onClick={handleLogout} className="btn btn-primary btn-mini" style={{ backgroundColor: 'var(--color-accent-red)', borderColor: 'var(--color-accent-red)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
              <LogOut size={13} />
              Logout
            </button>
          </div>
        </header>

        <main className="admin-main">
          {/* Banner notification */}
          {notification.message && (
            <div className={`form-status ${notification.type === 'success' ? 'success' : 'error'}`} style={{ marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={18} />
              <p>{notification.message}</p>
            </div>
          )}

          {/* Stats Summary Cards */}
          <div className="admin-stats-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', marginBottom: '2rem' }}>
            <div className="admin-stat-card">
              <div className="admin-stat-icon">
                <Users size={22} />
              </div>
              <div className="admin-stat-info">
                <h3>{registrantsList.length}</h3>
                <p>Total Pendaftar</p>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon red">
                <Newspaper size={22} />
              </div>
              <div className="admin-stat-info">
                <h3>{newsList.length}</h3>
                <p>Total Berita</p>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon gold">
                <GraduationCap size={22} />
              </div>
              <div className="admin-stat-info">
                <h3>{programsList.length}</h3>
                <p>Program Aktif</p>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon">
                <HelpCircle size={22} />
              </div>
              <div className="admin-stat-info">
                <h3>{faqsList.length}</h3>
                <p>Total FAQ</p>
              </div>
            </div>

            <div className="admin-stat-card">
              <div className="admin-stat-icon gold">
                <FileText size={22} />
              </div>
              <div className="admin-stat-info">
                <h3>{testimonialsList.length}</h3>
                <p>Testimoni</p>
              </div>
            </div>
          </div>

        {/* ====================================================================
           TAB 1: NEWS CRUD
           ==================================================================== */}
        {activeTab === 'news' && (
          <div className="admin-workspace-grid">
            <div className="admin-card">
              <h2>{editingId ? 'Edit Artikel Berita' : 'Tulis Berita Baru'}</h2>
              <p className="admin-card-subtitle">
                {editingId ? 'Modifikasi konten berita di bawah ini lalu klik Simpan.' : 'Artikel ini akan langsung ditayangkan di bagian Berita website.'}
              </p>

              <form onSubmit={handleNewsSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="title">Judul Berita</label>
                  <input
                    type="text"
                    id="title"
                    className="form-control"
                    placeholder="Contoh: Tips Lolos Wawancara Kerja Mensetsu Jepang"
                    value={newsFormData.title}
                    onChange={(e) => setNewsFormData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="category">Kategori Berita</label>
                  <select
                    id="category"
                    className="form-control"
                    value={newsFormData.category}
                    onChange={(e) => setNewsFormData(prev => ({ ...prev, category: e.target.value }))}
                  >
                    <option value="Tips & Trik">Tips & Trik</option>
                    <option value="Pemberitahuan">Pemberitahuan</option>
                    <option value="Keberangkatan">Keberangkatan</option>
                    <option value="Kegiatan Siswa">Kegiatan Siswa</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Gambar Utama Berita</label>
                  <div style={{ backgroundColor: 'var(--color-bg-alt)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Pilihan 1: Upload File Gambar (Max 3MB)</span>
                    <input
                      type="file"
                      ref={newsFileRef}
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={(e) => setNewsFile(e.target.files[0] || null)}
                      className="form-control"
                      style={{ padding: '0.4rem' }}
                    />
                    <div style={{ margin: '0.75rem 0', textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>— ATAU —</div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Pilihan 2: Gunakan URL Gambar Eksternal</span>
                    <input
                      type="url"
                      id="image_url"
                      className="form-control"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={newsFormData.image_url}
                      onChange={(e) => setNewsFormData(prev => ({ ...prev, image_url: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="content">Isi Konten Berita</label>
                  <textarea
                    id="content"
                    rows="7"
                    className="form-control"
                    placeholder="Tuliskan isi berita secara lengkap di sini..."
                    value={newsFormData.content}
                    onChange={(e) => setNewsFormData(prev => ({ ...prev, content: e.target.value }))}
                  ></textarea>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                    {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingId ? 'Simpan Perubahan' : 'Terbitkan Berita')}
                  </button>
                  {editingId && (
                    <button type="button" onClick={handleCancelEdit} className="btn btn-outline" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Right Side: News List */}
            <div className="admin-card">
              <h2>Daftar Berita ({newsList.length})</h2>
              <p className="admin-card-subtitle">Semua berita yang sedang tayang di website.</p>

              {newsLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
                </div>
              ) : newsList.length === 0 ? (
                <div className="empty-state">
                  <Newspaper size={48} className="empty-state-icon" />
                  <p>Belum ada berita yang diterbitkan.</p>
                </div>
              ) : (
                <div className="admin-news-list">
                  {newsList.map((article) => (
                    <div key={article.id} className="admin-news-item">
                      <div className="admin-news-img-wrap">
                        <img src={getMediaUrl(article.image_url)} alt={article.title} className="admin-news-img" />
                      </div>
                      <div className="admin-news-details">
                        <div className="admin-news-meta">
                          <span className="admin-news-tag">{article.category}</span>
                          <span className="admin-news-date">
                            {new Date(article.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                          </span>
                        </div>
                        <h4 className="admin-news-title" title={article.title}>{article.title}</h4>
                        <p className="admin-news-excerpt">{article.content}</p>
                        <div className="admin-actions">
                          <button 
                            type="button" 
                            onClick={() => setPreviewNewsArticle(article)} 
                            className="btn btn-outline btn-mini"
                            title="Pratinjau isi lengkap berita"
                          >
                            <Eye size={12} /> Lihat
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleEditClick(article)} 
                            className="btn btn-outline btn-mini"
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleDeleteClick(article.id)} 
                            className="btn btn-outline btn-mini btn-danger-mini"
                          >
                            <Trash2 size={12} /> Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
           TAB 2: REGISTRANTS LISTING
           ==================================================================== */}
        {activeTab === 'registrants' && (
          <div className="admin-card">
            {/* Header: Title & Action buttons */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2>
                  Daftar Calon Peserta ({candidateArchiveTab === 'active' ? activeRegistrants.length : candidateArchiveTab === 'archived' ? archivedRegistrants.length : registrantsList.length})
                </h2>
                <p className="admin-card-subtitle" style={{ marginBottom: 0 }}>
                  Kelola dan pantau seluruh formulir pendaftaran calon peserta magang/kerja Jepang dari website.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <button 
                  onClick={handleExportCsv} 
                  className="btn btn-secondary" 
                  disabled={registrantsList.length === 0}
                  style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}
                  title="Unduh data ke format Excel/CSV"
                >
                  <FileSpreadsheet size={16} /> Unduh CSV {candidateArchiveTab === 'archived' ? '(Arsip)' : candidateArchiveTab === 'active' ? '(Aktif)' : ''}
                </button>
                {registrantsList.length > 0 && (
                  <button 
                    onClick={handleResetRegistrants} 
                    className="btn btn-outline" 
                    disabled={btnLoading}
                    style={{ 
                      borderColor: 'var(--color-accent-red)', 
                      color: 'var(--color-accent-red)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: '0.5rem', 
                      fontSize: '0.85rem' 
                    }}
                    title="Kosongkan tabel pendaftar dan reset ID ke #1"
                  >
                    <Trash2 size={15} /> Reset Semua Pendaftar
                  </button>
                )}
              </div>
            </div>

            {/* Filter & Search Box */}
            <div className="registrant-filter-box">
              {/* Tabs: Calon Aktif vs Di-Arsipkan vs Semua */}
              <div className="registrant-tabs-container">
                <button
                  type="button"
                  className={`registrant-tab-btn ${candidateArchiveTab === 'active' ? 'active' : ''}`}
                  onClick={() => setCandidateArchiveTab('active')}
                >
                  <Users size={16} />
                  Calon Peserta Aktif
                  <span className="registrant-tab-badge">{activeRegistrants.length}</span>
                </button>
                <button
                  type="button"
                  className={`registrant-tab-btn ${candidateArchiveTab === 'archived' ? 'active' : ''}`}
                  onClick={() => setCandidateArchiveTab('archived')}
                >
                  <Archive size={16} />
                  Data Diarsipkan
                  <span className="registrant-tab-badge">{archivedRegistrants.length}</span>
                </button>
                <button
                  type="button"
                  className={`registrant-tab-btn ${candidateArchiveTab === 'all' ? 'active' : ''}`}
                  onClick={() => setCandidateArchiveTab('all')}
                >
                  Semua Data
                  <span className="registrant-tab-badge">{registrantsList.length}</span>
                </button>
              </div>

              {/* Controls Row: Search Input + Job Filter Dropdown + Reset Filter Button */}
              <div className="registrant-controls-row">
                {/* Search Box */}
                <div className="registrant-search-wrap">
                  <Search size={18} className="registrant-search-icon" />
                  <input
                    type="text"
                    className="registrant-search-input"
                    placeholder="Cari berdasarkan nama, WhatsApp, ID, pendidikan, kota..."
                    value={candidateSearch}
                    onChange={(e) => setCandidateSearch(e.target.value)}
                  />
                  {candidateSearch && (
                    <button
                      type="button"
                      className="registrant-search-clear"
                      onClick={() => setCandidateSearch('')}
                      title="Hapus pencarian"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>

                {/* Filter per Bagian Job yang Diminati */}
                <div className="registrant-filter-select-wrap">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: '#64748b', fontSize: '0.85rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    <Filter size={15} /> Job:
                  </div>
                  <select
                    className="registrant-filter-select"
                    value={candidateJobFilter}
                    onChange={(e) => setCandidateJobFilter(e.target.value)}
                  >
                    <option value="all">
                      Semua Bidang Job ({candidateArchiveTab === 'active' ? activeRegistrants.length : candidateArchiveTab === 'archived' ? archivedRegistrants.length : registrantsList.length})
                    </option>
                    {uniqueCandidateJobs.map((job) => {
                      const count = registrantsList.filter((r) => {
                        if (candidateArchiveTab === 'active' && r.is_archived) return false;
                        if (candidateArchiveTab === 'archived' && !r.is_archived) return false;
                        return r.desired_job === job;
                      }).length;
                      return (
                        <option key={job} value={job}>
                          {job} ({count})
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Reset Filter Button */}
                {(candidateSearch || candidateJobFilter !== 'all') && (
                  <button
                    type="button"
                    onClick={() => {
                      setCandidateSearch('');
                      setCandidateJobFilter('all');
                    }}
                    className="btn btn-outline"
                    style={{ fontSize: '0.825rem', display: 'inline-flex', alignItems: 'center', gap: '0.4rem', padding: '0.55rem 0.85rem' }}
                    title="Kembalikan semua filter ke awal"
                  >
                    <RotateCcw size={14} /> Reset Filter
                  </button>
                )}
              </div>
            </div>

            {registrantsLoading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
              </div>
            ) : registrantsList.length === 0 ? (
              <div className="empty-state">
                <Users size={48} className="empty-state-icon" />
                <p>Belum ada pendaftaran masuk dari website.</p>
              </div>
            ) : filteredRegistrants.length === 0 ? (
              <div className="empty-state">
                <Search size={44} className="empty-state-icon" />
                <p style={{ fontWeight: 600, fontSize: '1rem', color: '#1e293b', marginBottom: '0.5rem' }}>
                  Tidak ada pendaftar yang cocok
                </p>
                <p style={{ fontSize: '0.875rem', color: '#64748b', maxWidth: '420px', margin: '0 auto 1.25rem' }}>
                  Tidak ditemukan data untuk pencarian "{candidateSearch}" {candidateJobFilter !== 'all' ? `dengan filter job "${candidateJobFilter}"` : ''} di kategori {candidateArchiveTab === 'active' ? 'Calon Aktif' : candidateArchiveTab === 'archived' ? 'Arsip' : 'Semua Data'}.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCandidateSearch('');
                    setCandidateJobFilter('all');
                  }}
                  className="btn btn-secondary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem' }}
                >
                  <RotateCcw size={14} /> Bersihkan Filter
                </button>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th className="col-id">ID</th>
                      <th className="col-date">Tanggal</th>
                      <th className="col-name">Nama Lengkap</th>
                      <th className="col-whatsapp">WhatsApp</th>
                      <th className="col-age-gender">Usia / JK</th>
                      <th className="col-job">Job Diminati</th>
                      {candidateArchiveTab === 'all' && (
                        <th className="col-status">Status</th>
                      )}
                      <th className="col-actions">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRegistrants.map((row) => (
                      <tr key={row.id}>
                        <td className="col-id">
                          <span className="badge-id">#{row.id}</span>
                        </td>
                        <td className="col-date">
                          {row.created_at ? new Date(row.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                        </td>
                        <td className="col-name">
                          <strong>{row.name}</strong>
                        </td>
                        <td className="col-whatsapp">
                          {row.whatsapp}
                        </td>
                        <td className="col-age-gender">
                          {row.age ? `${row.age} Thn / ${row.gender || '-'}` : (row.gender || '-')}
                        </td>
                        <td className="col-job">
                          <span className="badge-program">{row.desired_job}</span>
                        </td>
                        {candidateArchiveTab === 'all' && (
                          <td className="col-status">
                            <span className={`badge-status ${row.is_archived ? 'archived' : 'active'}`}>
                              {row.is_archived ? 'Diarsipkan' : 'Aktif'}
                            </span>
                          </td>
                        )}
                        <td className="col-actions">
                          <div className="admin-table-actions">
                            <button 
                              onClick={() => setSelectedRegistrant(row)} 
                              className="btn btn-primary btn-mini" 
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                              title="Lihat profil pendaftar dan berkas CV"
                            >
                              <Eye size={13} /> Detail & CV
                            </button>
                            <button
                              onClick={() => handleToggleArchive(row.id, row.name, Boolean(row.is_archived))}
                              className={`btn btn-outline btn-mini ${row.is_archived ? 'btn-restore-mini' : 'btn-archive-mini'}`}
                              title={row.is_archived ? 'Pulihkan data ini ke calon peserta aktif' : 'Pindahkan data ini ke arsip'}
                              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                            >
                              {row.is_archived ? <ArchiveRestore size={12} /> : <Archive size={12} />}
                              {row.is_archived ? 'Pulihkan' : 'Arsip'}
                            </button>
                            <button 
                              onClick={() => handleDeleteSingleRegistrant(row.id, row.name)} 
                              className="btn btn-outline btn-mini btn-danger-mini"
                              title="Hapus permanen data ini"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ====================================================================
           TAB 3: PROGRAMS CRUD
           ==================================================================== */}
        {activeTab === 'programs' && (
          <div className="admin-workspace-grid">
            <div className="admin-card">
              <h2>{editingProgramId ? 'Edit Program Pelatihan' : 'Tambah Program Baru'}</h2>
              <p className="admin-card-subtitle">
                {editingProgramId ? 'Perbarui informasi program pelatihan.' : 'Program ini akan muncul di bagian Program Pelatihan & Keberangkatan.'}
              </p>

              <form onSubmit={handleProgramSubmit}>
                <div className="form-group">
                  <label className="form-label">Nama Program</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Tokutei Ginou Kaigo (Caregiver)"
                    value={programFormData.title}
                    onChange={(e) => setProgramFormData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Badge Kategori</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Magang Kerja / Keahlian Khusus"
                      value={programFormData.badge}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, badge: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Judul Kanji / Huruf Jepang (Opsional)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: 特定技能 (TOKUTEI GINOU)"
                      value={programFormData.title_jp}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, title_jp: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Singkat Program</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    placeholder="Jelaskan gambaran umum program ini..."
                    value={programFormData.description}
                    onChange={(e) => setProgramFormData(prev => ({ ...prev, description: e.target.value }))}
                  ></textarea>
                </div>

                {/* 4 Detail Highlights */}
                <h4 style={{ fontSize: '0.95rem', color: 'var(--color-primary)', marginTop: '1.25rem', marginBottom: '0.75rem', fontWeight: 800 }}>
                  4 Poin Detail Program:
                </h4>
                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Label Detail 1</label>
                    <input
                      type="text"
                      className="form-control"
                      value={programFormData.detail_1_label}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_1_label: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nilai Detail 1</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Pertanian, Pengolahan Makanan"
                      value={programFormData.detail_1_val}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_1_val: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Label Detail 2</label>
                    <input
                      type="text"
                      className="form-control"
                      value={programFormData.detail_2_label}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_2_label: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nilai Detail 2</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Usia 18 - 28 Tahun"
                      value={programFormData.detail_2_val}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_2_val: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Label Detail 3</label>
                    <input
                      type="text"
                      className="form-control"
                      value={programFormData.detail_3_label}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_3_label: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nilai Detail 3</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Kontrak 3 - 5 Tahun"
                      value={programFormData.detail_3_val}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_3_val: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Label Detail 4</label>
                    <input
                      type="text"
                      className="form-control"
                      value={programFormData.detail_4_label}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_4_label: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nilai Detail 4</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Contoh: Rp 16 - 22 Juta / Bulan"
                      value={programFormData.detail_4_val}
                      onChange={(e) => setProgramFormData(prev => ({ ...prev, detail_4_val: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Upload Foto / Banner Program (Opsional)</label>
                  <input
                    type="file"
                    ref={programFileRef}
                    accept="image/*"
                    onChange={(e) => setProgramFile(e.target.files[0] || null)}
                    className="form-control"
                    style={{ padding: '0.4rem' }}
                  />
                  <small style={{ color: 'var(--color-text-muted)' }}>Jika dikosongkan, ilustrasi kartu standar akan digunakan otomatis.</small>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                    {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingProgramId ? 'Simpan Perubahan' : 'Tambah Program')}
                  </button>
                  {editingProgramId && (
                    <button type="button" onClick={handleProgramCancelEdit} className="btn btn-outline" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of Programs */}
            <div className="admin-card">
              <h2>Program Tersedia ({programsList.length})</h2>
              <p className="admin-card-subtitle">Semua program yang dapat dipilih oleh calon peserta.</p>

              {programsLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
                </div>
              ) : programsList.length === 0 ? (
                <div className="empty-state">
                  <GraduationCap size={48} className="empty-state-icon" />
                  <p>Belum ada program pelatihan.</p>
                </div>
              ) : (
                <div className="admin-news-list">
                  {programsList.map((p) => (
                    <div key={p.id} className="admin-news-item" style={{ flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <span className="admin-news-tag" style={{ backgroundColor: 'rgba(15, 44, 89, 0.1)', color: 'var(--color-primary)' }}>{p.badge}</span>
                          <h4 style={{ fontSize: '1.1rem', margin: '0.25rem 0' }}>{p.title}</h4>
                          {p.title_jp && <small style={{ color: 'var(--color-text-muted)', display: 'block' }}>{p.title_jp}</small>}
                        </div>
                        <div className="admin-actions">
                          <button onClick={() => handleProgramEditClick(p)} className="btn btn-outline btn-mini">
                            <Edit3 size={12} /> Edit
                          </button>
                          <button onClick={() => handleProgramDeleteClick(p.id)} className="btn btn-outline btn-mini" style={{ borderColor: 'var(--color-accent-red)', color: 'var(--color-accent-red)' }}>
                            <Trash2 size={12} /> Hapus
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>{p.description}</p>
                      <div style={{ fontSize: '0.8rem', backgroundColor: '#f8fafc', padding: '8px 12px', borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                        <div><strong>{p.detail_1_label}:</strong> {p.detail_1_val}</div>
                        <div><strong>{p.detail_4_label}:</strong> {p.detail_4_val}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
           TAB 4: FAQS CRUD
           ==================================================================== */}
        {activeTab === 'faqs' && (
          <div className="admin-workspace-grid">
            <div className="admin-card">
              <h2>{editingFaqId ? 'Edit Tanya Jawab (FAQ)' : 'Tambah FAQ Baru'}</h2>
              <p className="admin-card-subtitle">
                {editingFaqId ? 'Perbarui pertanyaan atau jawaban FAQ.' : 'Pertanyaan baru akan tampil di accordion FAQ website.'}
              </p>

              <form onSubmit={handleFaqSubmit}>
                <div className="form-group">
                  <label className="form-label">Pertanyaan FAQ</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Berapa lama waktu pelatihan hingga terbang?"
                    value={faqFormData.question}
                    onChange={(e) => setFaqFormData(prev => ({ ...prev, question: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Jawaban FAQ</label>
                  <textarea
                    rows="6"
                    className="form-control"
                    placeholder="Tuliskan jawaban yang jelas dan informatif..."
                    value={faqFormData.answer}
                    onChange={(e) => setFaqFormData(prev => ({ ...prev, answer: e.target.value }))}
                  ></textarea>
                </div>

                <div className="form-group">
                  <label className="form-label">Urutan Tampil (Angka)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={faqFormData.order_num}
                    onChange={(e) => setFaqFormData(prev => ({ ...prev, order_num: e.target.value }))}
                  />
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                    {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingFaqId ? 'Simpan Perubahan' : 'Tambah FAQ')}
                  </button>
                  {editingFaqId && (
                    <button type="button" onClick={handleFaqCancelEdit} className="btn btn-outline" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of FAQs */}
            <div className="admin-card">
              <h2>Daftar FAQ ({faqsList.length})</h2>
              <p className="admin-card-subtitle">Daftar pertanyaan yang tampil di beranda.</p>

              {faqsLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
                </div>
              ) : faqsList.length === 0 ? (
                <div className="empty-state">
                  <HelpCircle size={48} className="empty-state-icon" />
                  <p>Belum ada FAQ yang dibuat.</p>
                </div>
              ) : (
                <div className="admin-news-list">
                  {faqsList.map((f, idx) => (
                    <div key={f.id} className="admin-news-item" style={{ flexDirection: 'column', gap: '0.5rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <h4 style={{ fontSize: '1rem', margin: 0, color: 'var(--color-primary)' }}>
                          {idx + 1}. {f.question}
                        </h4>
                        <div className="admin-actions">
                          <button onClick={() => handleFaqEditClick(f)} className="btn btn-outline btn-mini">
                            <Edit3 size={12} /> Edit
                          </button>
                          <button onClick={() => handleFaqDeleteClick(f.id)} className="btn btn-outline btn-mini" style={{ borderColor: 'var(--color-accent-red)', color: 'var(--color-accent-red)' }}>
                            <Trash2 size={12} /> Hapus
                          </button>
                        </div>
                      </div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', margin: 0 }}>{f.answer}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
           TAB 5: TESTIMONIALS CRUD
           ==================================================================== */}
        {activeTab === 'testimonials' && (
          <div className="admin-workspace-grid">
            <div className="admin-card">
              <h2>{editingTestimonialId ? 'Edit Testimoni Alumni' : 'Tambah Testimoni Baru'}</h2>
              <p className="admin-card-subtitle">
                {editingTestimonialId ? 'Perbarui cerita pengalaman alumni.' : 'Testimoni ini akan langsung muncul di galeri testimoni beranda.'}
              </p>

              <form onSubmit={handleTestimonialSubmit}>
                <div className="form-group">
                  <label className="form-label" htmlFor="t_name">Nama Lengkap Alumni</label>
                  <input
                    type="text"
                    id="t_name"
                    className="form-control"
                    placeholder="Contoh: Ahmad Fauzi"
                    value={testimonialFormData.name}
                    onChange={(e) => setTestimonialFormData(prev => ({ ...prev, name: e.target.value }))}
                  />
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label" htmlFor="t_city">Kota Penempatan di Jepang</label>
                    <input
                      type="text"
                      id="t_city"
                      className="form-control"
                      placeholder="Contoh: Tokyo, Jepang"
                      value={testimonialFormData.city}
                      onChange={(e) => setTestimonialFormData(prev => ({ ...prev, city: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="t_prog">Program & Tahun</label>
                    <input
                      type="text"
                      id="t_prog"
                      className="form-control"
                      placeholder="Contoh: Alumni Magang Otomotif (2024)"
                      value={testimonialFormData.program}
                      onChange={(e) => setTestimonialFormData(prev => ({ ...prev, program: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Foto Profil / Avatar Alumni</label>
                  <div style={{ backgroundColor: 'var(--color-bg-alt)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Pilihan 1: Upload Foto Avatar</span>
                    <input
                      type="file"
                      ref={testimonialFileRef}
                      accept="image/*"
                      onChange={(e) => setTestimonialFile(e.target.files[0] || null)}
                      className="form-control"
                      style={{ padding: '0.4rem' }}
                    />
                    <div style={{ margin: '0.75rem 0', textAlign: 'center', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>— ATAU —</div>
                    <span style={{ fontSize: '0.85rem', fontWeight: 'bold', display: 'block', marginBottom: '0.4rem', color: 'var(--color-primary)' }}>Pilihan 2: Gunakan URL Foto Eksternal</span>
                    <input
                      type="url"
                      className="form-control"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={testimonialFormData.avatar}
                      onChange={(e) => setTestimonialFormData(prev => ({ ...prev, avatar: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="t_quote">Isi Kutipan Testimoni</label>
                  <textarea
                    id="t_quote"
                    rows="5"
                    className="form-control"
                    placeholder="Ceritakan pengalaman belajar di LPK dan kehidupan kerja di Jepang..."
                    value={testimonialFormData.quote}
                    onChange={(e) => setTestimonialFormData(prev => ({ ...prev, quote: e.target.value }))}
                  ></textarea>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                    {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingTestimonialId ? 'Simpan Perubahan' : 'Terbitkan Testimoni')}
                  </button>
                  {editingTestimonialId && (
                    <button type="button" onClick={handleTestimonialCancelEdit} className="btn btn-outline" style={{ borderColor: 'var(--color-border)', color: 'var(--color-text-muted)' }}>
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of Testimonials */}
            <div className="admin-card">
              <h2>Daftar Testimoni ({testimonialsList.length})</h2>
              <p className="admin-card-subtitle">Testimoni yang tampil di galeri beranda.</p>

              {testimonialsLoading ? (
                <div style={{ textAlign: 'center', padding: '3rem' }}>
                  <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
                </div>
              ) : testimonialsList.length === 0 ? (
                <div className="empty-state">
                  <FileText size={48} className="empty-state-icon" />
                  <p>Belum ada testimoni yang diterbitkan.</p>
                </div>
              ) : (
                <div className="admin-news-list">
                  {testimonialsList.map((testi) => (
                    <div key={testi.id} className="admin-news-item">
                      <div className="admin-testi-avatar-wrap">
                        <img 
                          src={getMediaUrl(testi.avatar)} 
                          alt={testi.name} 
                          className="admin-testi-avatar" 
                        />
                      </div>
                      <div className="admin-news-details">
                        <div className="admin-news-meta">
                          <span className="admin-news-tag">{testi.city || 'Alumni'}</span>
                          <span className="admin-news-date">{testi.program}</span>
                        </div>
                        <h4 className="admin-news-title">{testi.name}</h4>
                        <p className="admin-news-excerpt">"{testi.quote}"</p>
                        <div className="admin-actions">
                          <button 
                            type="button" 
                            onClick={() => setPreviewTestimonial(testi)} 
                            className="btn btn-outline btn-mini"
                            title="Pratinjau isi lengkap testimoni"
                          >
                            <Eye size={12} /> Lihat
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleTestimonialEditClick(testi)} 
                            className="btn btn-outline btn-mini"
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                          <button 
                            type="button" 
                            onClick={() => handleTestimonialDeleteClick(testi.id)} 
                            className="btn btn-outline btn-mini btn-danger-mini"
                          >
                            <Trash2 size={12} /> Hapus
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
           TAB 6: FACILITIES CRUD
           ==================================================================== */}
        {activeTab === 'facilities' && (
          <div className="admin-workspace-grid">
            <div className="admin-card">
              <h2>{editingFacilityId ? 'Edit Fasilitas' : 'Tambah Fasilitas Baru'}</h2>
              <p className="admin-card-subtitle">Kelola fasilitas belajar dan asrama LPK.</p>

              <form onSubmit={handleFacilitySubmit}>
                <div className="form-group">
                  <label className="form-label">Nama Fasilitas</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Asrama Pembiasaan Karakter"
                    value={facilityFormData.title}
                    onChange={(e) => setFacilityFormData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Ikon Fasilitas</label>
                  <select
                    className="form-control"
                    value={facilityFormData.icon}
                    onChange={(e) => setFacilityFormData(prev => ({ ...prev, icon: e.target.value }))}
                  >
                    <option value="home">Rumah / Asrama (Home)</option>
                    <option value="graduation">Kelas / Pendidikan (Graduation)</option>
                    <option value="compass">Tempat Ibadah / Arah (Compass)</option>
                    <option value="building">Gedung / Laboratorium (Building)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Fasilitas</label>
                  <textarea
                    rows="4"
                    className="form-control"
                    placeholder="Jelaskan kenyamanan dan perlengkapan yang tersedia..."
                    value={facilityFormData.description}
                    onChange={(e) => setFacilityFormData(prev => ({ ...prev, description: e.target.value }))}
                  ></textarea>
                </div>

                {/* Upload Foto Fasilitas (Mendukung upload banyak foto untuk Autoplay) */}
                <div className="form-group">
                  <label className="form-label">
                    Foto Fasilitas (Mendukung upload banyak foto untuk Autoplay di Landing Page)
                  </label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', backgroundColor: '#f8fafc', padding: '1rem', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                        Pilihan 1: Upload File Gambar (Bisa pilih beberapa foto sekaligus)
                      </span>
                      <input
                        type="file"
                        ref={facilityFileRef}
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setFacilityFiles(prev => [...prev, ...Array.from(e.target.files)]);
                          }
                        }}
                        className="form-control"
                        style={{ padding: '0.4rem', backgroundColor: '#fff' }}
                      />
                      <small style={{ color: '#64748b', fontSize: '0.75rem', display: 'block', marginTop: '0.25rem' }}>
                        💡 Tekan & tahan <b>Ctrl</b> (atau <b>Shift</b>) saat memilih file untuk memilih lebih dari 1 foto sekaligus.
                      </small>
                    </div>

                    {/* Preview Foto Baru Yang Dipilih */}
                    {facilityFiles.length > 0 && (
                      <div style={{ marginTop: '0.25rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0F2C59', display: 'block', marginBottom: '0.35rem' }}>
                          Foto Baru Dipilih ({facilityFiles.length} foto siap diunggah):
                        </span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.5rem' }}>
                          {facilityFiles.map((file, idx) => (
                            <div key={idx} style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '2px solid #2563eb', height: '65px' }}>
                              <img 
                                src={URL.createObjectURL(file)} 
                                alt={`New upload ${idx}`} 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveNewFacilityFile(idx)}
                                title="Hapus foto ini dari antrean"
                                style={{
                                  position: 'absolute',
                                  top: '2px',
                                  right: '2px',
                                  backgroundColor: 'rgba(216, 0, 50, 0.9)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '50%',
                                  width: '18px',
                                  height: '18px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  padding: 0
                                }}
                              >
                                <X size={11} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Preview Foto Aktif yang sudah tersimpan */}
                    {facilityFormData.image_urls && facilityFormData.image_urls.trim() && (
                      <div style={{ marginTop: '0.25rem' }}>
                        <span style={{ fontSize: '0.8rem', fontWeight: 700, color: '#0F2C59', display: 'block', marginBottom: '0.35rem' }}>
                          Foto Aktif di Website ({facilityFormData.image_urls.split(',').map(s => s.trim()).filter(Boolean).length} foto):
                        </span>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))', gap: '0.5rem' }}>
                          {facilityFormData.image_urls.split(',').map(s => s.trim()).filter(Boolean).map((imgUrl, idx) => (
                            <div key={idx} style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', border: '1px solid #cbd5e1', height: '65px' }}>
                              <img 
                                src={getMediaUrl(imgUrl)} 
                                alt={`Active ${idx}`} 
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              />
                              <button
                                type="button"
                                onClick={() => handleRemoveExistingFacilityImage(idx)}
                                title="Hapus foto ini dari galeri"
                                style={{
                                  position: 'absolute',
                                  top: '2px',
                                  right: '2px',
                                  backgroundColor: 'rgba(216, 0, 50, 0.9)',
                                  color: '#fff',
                                  border: 'none',
                                  borderRadius: '50%',
                                  width: '18px',
                                  height: '18px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  cursor: 'pointer',
                                  padding: 0
                                }}
                              >
                                <X size={11} />
                              </button>
                            </div>
                          ))}
                        </div>
                        <small style={{ color: '#64748b', fontSize: '0.725rem', display: 'block', marginTop: '0.25rem' }}>
                          Klik ikon ✕ merah pada foto di atas untuk menghapus foto tertentu.
                        </small>
                      </div>
                    )}

                    <div style={{ textAlign: 'center', fontSize: '0.75rem', color: '#94a3b8', fontWeight: 600 }}>— ATAU —</div>

                    <div>
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.35rem' }}>
                        Pilihan 2: Gunakan URL Foto Eksternal (Pisahkan tanda koma untuk banyak foto)
                      </span>
                      <input
                        type="text"
                        className="form-control"
                        placeholder="https://..., https://..."
                        value={facilityFormData.image_urls}
                        onChange={(e) => setFacilityFormData(prev => ({ ...prev, image_urls: e.target.value }))}
                        style={{ backgroundColor: '#fff' }}
                      />
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                    {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingFacilityId ? 'Simpan Perubahan' : 'Tambah Fasilitas')}
                  </button>
                  {editingFacilityId && (
                    <button type="button" onClick={handleFacilityCancelEdit} className="btn btn-outline">
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of Facilities */}
            <div className="admin-card">
              <h2>Daftar Fasilitas ({facilitiesList.length})</h2>
              <p className="admin-card-subtitle">Fasilitas yang ditampilkan pada website dengan fitur rotasi autoplay.</p>

              <div className="admin-news-list">
                {facilitiesList.map((fac) => {
                  const images = fac.image_urls ? fac.image_urls.split(',').map(s => s.trim()).filter(Boolean) : [];
                  return (
                    <div key={fac.id} className="admin-news-item" style={{ gap: '1rem', alignItems: 'center' }}>
                      <div style={{ position: 'relative', width: '90px', height: '65px', flexShrink: 0 }}>
                        {images.length > 0 ? (
                          <img 
                            src={getMediaUrl(images[0])} 
                            alt={fac.title} 
                            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '6px', border: '1px solid #e2e8f0' }} 
                          />
                        ) : (
                          <div style={{ width: '100%', height: '100%', backgroundColor: '#f1f5f9', borderRadius: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: '0.75rem', textAlign: 'center', padding: '0.25rem', border: '1px dashed #cbd5e1' }}>
                            Default Foto
                          </div>
                        )}
                        {images.length > 1 && (
                          <span style={{
                            position: 'absolute',
                            bottom: '3px',
                            right: '3px',
                            backgroundColor: 'rgba(15, 44, 89, 0.88)',
                            color: '#fff',
                            fontSize: '0.65rem',
                            padding: '1px 5px',
                            borderRadius: '4px',
                            fontWeight: 700
                          }}>
                            {images.length} Foto
                          </span>
                        )}
                      </div>
                      <div style={{ flexGrow: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem' }}>
                          <div>
                            <h4 style={{ margin: 0, fontSize: '1.05rem', color: 'var(--color-primary)' }}>{fac.title}</h4>
                            {images.length > 1 && (
                              <span style={{ fontSize: '0.75rem', color: '#16a34a', fontWeight: 600 }}>
                                ↻ {images.length} foto bergantian (Autoplay)
                              </span>
                            )}
                          </div>
                          <div className="admin-actions">
                            <button onClick={() => handleFacilityEditClick(fac)} className="btn btn-outline btn-mini">
                              <Edit3 size={12} /> Edit
                            </button>
                            <button onClick={() => handleFacilityDeleteClick(fac.id)} className="btn btn-outline btn-mini" style={{ borderColor: 'var(--color-accent-red)', color: 'var(--color-accent-red)' }}>
                              <Trash2 size={12} /> Hapus
                            </button>
                          </div>
                        </div>
                        <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0.35rem 0 0 0', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{fac.description}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
           TAB 7: FLOW STEPS CRUD
           ==================================================================== */}
        {activeTab === 'flow' && (
          <div className="admin-workspace-grid">
            <div className="admin-card">
              <h2>{editingFlowStepId ? 'Edit Langkah Alur' : 'Tambah Langkah Alur'}</h2>
              <p className="admin-card-subtitle">Kelola langkah alur menuju karir di Jepang.</p>

              <form onSubmit={handleFlowStepSubmit}>
                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Nomor Langkah</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="01"
                      value={flowStepFormData.step_num}
                      onChange={(e) => setFlowStepFormData(prev => ({ ...prev, step_num: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Urutan (Angka)</label>
                    <input
                      type="number"
                      className="form-control"
                      value={flowStepFormData.order_num}
                      onChange={(e) => setFlowStepFormData(prev => ({ ...prev, order_num: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Judul Langkah</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Contoh: Pendaftaran & Seleksi Berkas"
                    value={flowStepFormData.title}
                    onChange={(e) => setFlowStepFormData(prev => ({ ...prev, title: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Langkah</label>
                  <textarea
                    rows="4"
                    className="form-control"
                    placeholder="Jelaskan proses tahapan ini..."
                    value={flowStepFormData.description}
                    onChange={(e) => setFlowStepFormData(prev => ({ ...prev, description: e.target.value }))}
                  ></textarea>
                </div>

                <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.5rem' }}>
                  <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                    {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingFlowStepId ? 'Simpan Perubahan' : 'Tambah Langkah')}
                  </button>
                  {editingFlowStepId && (
                    <button type="button" onClick={handleFlowStepCancelEdit} className="btn btn-outline">
                      Batal
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* List of Flow Steps */}
            <div className="admin-card">
              <h2>Alur Proses Keberangkatan ({flowStepsList.length})</h2>
              <p className="admin-card-subtitle">Tahapan yang tampil di bagian Alur Proses.</p>

              <div className="admin-news-list">
                {flowStepsList.map((step) => (
                  <div key={step.id} className="admin-news-item" style={{ flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ margin: 0, fontSize: '1rem', color: 'var(--color-primary)' }}>
                        Langkah {step.step_num}: {step.title}
                      </h4>
                      <div className="admin-actions">
                        <button onClick={() => handleFlowStepEditClick(step)} className="btn btn-outline btn-mini">
                          <Edit3 size={12} /> Edit
                        </button>
                        <button onClick={() => handleFlowStepDeleteClick(step.id)} className="btn btn-outline btn-mini" style={{ borderColor: 'var(--color-accent-red)', color: 'var(--color-accent-red)' }}>
                          <Trash2 size={12} /> Hapus
                        </button>
                      </div>
                    </div>
                    <p style={{ fontSize: '0.85rem', color: '#475569', margin: '0.5rem 0 0 0' }}>{step.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ====================================================================
           TAB 8: GENERAL SETTINGS, HERO, ABOUT, STATS & CONTACTS
           ==================================================================== */}
        {activeTab === 'settings' && (
          <div>
            <form onSubmit={handleSettingsSubmit}>

              {/* 1. Hero Section Content */}
              <div className="settings-section-card">
                <h3><Globe size={20} /> Konten Hero Banner (Bagian Atas Beranda)</h3>
                <p className="subtitle">Ubah headline, sub-headline, badge, dan foto banner utama.</p>

                <div className="form-group">
                  <label className="form-label">Badge Atas Hero</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsData.hero_badge || ''}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, hero_badge: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Judul Utama (Hero Headline)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsData.hero_title || ''}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, hero_title: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Paragraf Hero</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    value={settingsData.hero_description || ''}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, hero_description: e.target.value }))}
                  ></textarea>
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Judul Kartu Melayang (Floating Card)</label>
                    <input
                      type="text"
                      className="form-control"
                      value={settingsData.hero_card_title || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, hero_card_title: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sub-judul Kartu Melayang</label>
                    <input
                      type="text"
                      className="form-control"
                      value={settingsData.hero_card_subtitle || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, hero_card_subtitle: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Upload Gambar Banner Hero Baru</label>
                  <input
                    type="file"
                    ref={heroImageFileRef}
                    accept="image/*"
                    onChange={(e) => setHeroImageFile(e.target.files[0] || null)}
                    className="form-control"
                    style={{ padding: '0.4rem' }}
                  />
                  <small style={{ color: 'var(--color-text-muted)' }}>Biarkan kosong jika tidak ingin mengganti foto banner hero.</small>
                </div>

                {/* Background Hero / Landing Page Upload */}
                <div className="form-group" style={{ marginTop: '1.25rem', padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <label className="form-label" style={{ fontWeight: 700, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ImageIcon size={16} /> Background Landing Page (Latar Belakang Bagian Hero)
                  </label>
                  <p style={{ fontSize: '0.825rem', color: '#64748b', margin: '0 0 0.75rem 0' }}>
                    Ganti gambar latar belakang yang tampil di bagian atas halaman depan website (disarankan format landscape 1920x1080).
                  </p>
                  
                  {settingsData.hero_bg_image && (
                    <div style={{ marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.75rem', color: '#64748b', display: 'block', marginBottom: '0.25rem' }}>Latar Belakang Saat Ini:</span>
                      <img 
                        src={getMediaUrl(settingsData.hero_bg_image)} 
                        alt="Background Hero Saat Ini" 
                        style={{ width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                      />
                    </div>
                  )}

                  <label style={{ fontSize: '0.8rem', fontWeight: 600, color: '#475569', display: 'block', marginBottom: '0.25rem' }}>
                    Pilih File Gambar Background Baru:
                  </label>
                  <input
                    type="file"
                    ref={heroBgImageFileRef}
                    accept="image/*"
                    onChange={(e) => setHeroBgImageFile(e.target.files[0] || null)}
                    className="form-control"
                    style={{ padding: '0.4rem', backgroundColor: '#fff' }}
                  />
                  {heroBgImageFile && (
                    <div style={{ marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.8rem', color: '#10b981', fontWeight: 600 }}>
                        ✓ File terpilih: {heroBgImageFile.name} (tekan 'Simpan Pengaturan' di bawah untuk menerapkan)
                      </span>
                      <img 
                        src={URL.createObjectURL(heroBgImageFile)} 
                        alt="Preview Background Baru" 
                        style={{ width: '100%', maxHeight: '140px', objectFit: 'cover', borderRadius: '6px', marginTop: '0.25rem', border: '1px solid #10b981' }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* 2. About & Legality Content */}
              <div className="settings-section-card">
                <h3><FileText size={20} /> Konten Tentang Kami & Legalitas</h3>
                <p className="subtitle">Ubah profil lembaga, deskripsi sejarah, dan badge sertifikasi.</p>

                <div className="form-group">
                  <label className="form-label">Judul Bagian Tentang Kami</label>
                  <input
                    type="text"
                    className="form-control"
                    value={settingsData.about_title || ''}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, about_title: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Deskripsi Sejarah & Profil LPK</label>
                  <textarea
                    rows="5"
                    className="form-control"
                    value={settingsData.about_description || ''}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, about_description: e.target.value }))}
                  ></textarea>
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Teks Badge Legalitas</label>
                    <input
                      type="text"
                      className="form-control"
                      value={settingsData.about_badge_title || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, about_badge_title: e.target.value }))}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Sub-teks Badge Legalitas</label>
                    <input
                      type="text"
                      className="form-control"
                      value={settingsData.about_badge_subtitle || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, about_badge_subtitle: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Upload Gambar Baru Profil Tentang Kami</label>
                  <input
                    type="file"
                    ref={aboutImageFileRef}
                    accept="image/*"
                    onChange={(e) => setAboutImageFile(e.target.files[0] || null)}
                    className="form-control"
                    style={{ padding: '0.4rem' }}
                  />
                  <small style={{ color: 'var(--color-text-muted)' }}>Biarkan kosong jika tidak ingin mengganti foto tentang kami.</small>
                </div>
              </div>

              {/* 3. Contacts & WhatsApp */}
              <div className="settings-section-card">
                <h3><Phone size={20} /> Kontak, WhatsApp & Peta Lokasi</h3>
                <p className="subtitle">Ubah nomor WhatsApp admin, nomor telepon, email, alamat, dan Google Maps.</p>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Nomor WhatsApp Admin (Diawali 62)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="62895600157209"
                      value={settingsData.contact_whatsapp || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, contact_whatsapp: e.target.value }))}
                    />
                    <small style={{ color: 'var(--color-text-muted)' }}>Nomor ini terhubung ke tombol WhatsApp mengambang dan kontak web.</small>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Nomor Telepon Kantor</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="+6285121541774"
                      value={settingsData.contact_phone || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, contact_phone: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="settings-grid-2">
                  <div className="form-group">
                    <label className="form-label">Email Resmi Kantor</label>
                    <input
                      type="email"
                      className="form-control"
                      placeholder="kiyorakaglobal@gmail.com"
                      value={settingsData.contact_email || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, contact_email: e.target.value }))}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alamat Lengkap Kantor LPK</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Jl. Ciganitri No.80 Ds.Lengkong..."
                      value={settingsData.contact_address || ''}
                      onChange={(e) => setSettingsData(prev => ({ ...prev, contact_address: e.target.value }))}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">URL Embed Google Maps</label>
                  <textarea
                    rows="3"
                    className="form-control"
                    placeholder="https://www.google.com/maps/embed?..."
                    value={settingsData.contact_maps_url || ''}
                    onChange={(e) => setSettingsData(prev => ({ ...prev, contact_maps_url: e.target.value }))}
                  ></textarea>
                </div>
              </div>

              <div style={{ textAlign: 'right', marginBottom: '3rem' }}>
                <button type="submit" disabled={btnLoading} className="btn btn-primary btn-lg" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.85rem 2rem' }}>
                  {btnLoading ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                  Simpan Semua Pengaturan & Konten Website
                </button>
              </div>
            </form>

            {/* 4. Statistics Editor */}
            <div className="settings-section-card">
              <h3><Calendar size={20} /> Kelola 4 Angka Statistik & Pencapaian</h3>
              <p className="subtitle">Ubah angka capaian yang tampil di banner biru statistik beranda.</p>

              <div className="settings-grid-2">
                {statisticsList.map((stat) => (
                  <div key={stat.id} style={{ backgroundColor: 'var(--color-bg-alt)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-border)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                      <strong style={{ color: 'var(--color-primary)' }}>Kartu #{stat.id}: {stat.label}</strong>
                      <button onClick={() => handleSaveStat(stat)} className="btn btn-primary btn-mini" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                        <Save size={12} /> Simpan
                      </button>
                    </div>

                    <div className="settings-grid-2">
                      <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Angka / Nilai</label>
                        <input
                          type="text"
                          className="form-control"
                          value={stat.number}
                          onChange={(e) => handleStatChange(stat.id, 'number', e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                        <label className="form-label" style={{ fontSize: '0.75rem' }}>Suffix / Simbol</label>
                        <input
                          type="text"
                          className="form-control"
                          value={stat.suffix}
                          onChange={(e) => handleStatChange(stat.id, 'suffix', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: '0.5rem' }}>
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Label Deskripsi</label>
                      <input
                        type="text"
                        className="form-control"
                        value={stat.label}
                        onChange={(e) => handleStatChange(stat.id, 'label', e.target.value)}
                      />
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.75rem' }}>Pilihan Ikon</label>
                      <select
                        className="form-control"
                        value={stat.icon}
                        onChange={(e) => handleStatChange(stat.id, 'icon', e.target.value)}
                      >
                        <option value="plane">Pesawat (Plane / Alumni Terbang)</option>
                        <option value="building">Gedung (Building / Mitra Perusahaan)</option>
                        <option value="timer">Timer (Jam / Waktu Pelatihan)</option>
                        <option value="graduation">Topi Wisuda (Graduation / Proses Resmi)</option>
                        <option value="award">Piala (Award)</option>
                        <option value="users">Grup Orang (Users)</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ====================================================================
           TAB 9: USER MANAGEMENT CRUD
           ==================================================================== */}
        {activeTab === 'users' && (
          <div className="admin-card">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h2>Manajemen Pengguna Admin ({usersList.length})</h2>
                <p className="admin-card-subtitle" style={{ marginBottom: 0 }}>
                  Kelola akun admin yang memiliki hak akses login ke panel kontrol website.
                </p>
              </div>
              <button 
                onClick={() => {
                  setEditingUserId(null);
                  setUserFormData({ username: '', name: '', role: 'Admin', password: '' });
                  setIsUserModalOpen(true);
                }} 
                className="btn btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}
              >
                <Plus size={16} /> Tambah Admin Baru
              </button>
            </div>

            {usersLoading ? (
              <div style={{ textAlign: 'center', padding: '3rem' }}>
                <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto', color: 'var(--color-primary)' }} />
              </div>
            ) : usersList.length === 0 ? (
              <div className="empty-state">
                <Users size={48} className="empty-state-icon" />
                <p>Belum ada pengguna admin terdaftar.</p>
              </div>
            ) : (
              <div className="table-responsive">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th className="col-id">ID</th>
                      <th>Username</th>
                      <th>Nama Lengkap</th>
                      <th>Hak Akses / Role</th>
                      <th>Tanggal Dibuat</th>
                      <th className="col-actions">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map((usr) => (
                      <tr key={usr.id}>
                        <td className="col-id">
                          <span className="badge-id">#{usr.id}</span>
                        </td>
                        <td>
                          <span style={{ fontWeight: 700, color: 'var(--color-primary)' }}>
                            {usr.username}
                          </span>
                        </td>
                        <td>{usr.name || '-'}</td>
                        <td>
                          <span className={`badge-role ${usr.role === 'Super Admin' ? 'super-admin' : usr.role === 'Editor' ? 'editor' : 'admin'}`}>
                            {usr.role || 'Admin'}
                          </span>
                        </td>
                        <td>
                          {usr.created_at ? new Date(usr.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-'}
                        </td>
                        <td className="col-actions">
                          <div className="admin-table-actions">
                            <button 
                              onClick={() => handleUserEditClick(usr)} 
                              className="btn btn-outline btn-mini"
                              title="Edit Pengguna"
                            >
                              <Edit3 size={13} /> Edit
                            </button>
                            <button 
                              onClick={() => handleUserDeleteClick(usr)} 
                              className="btn btn-outline btn-mini btn-danger-mini"
                              title="Hapus Pengguna"
                              disabled={usersList.length <= 1}
                            >
                              <Trash2 size={13} /> Hapus
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

      </main>

      {/* ====================================================================
         REGISTRANT DETAIL MODAL OVERLAY
         ==================================================================== */}
      {selectedRegistrant && (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 9999, display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem' }}>
          <div className="animate-slide-up" style={{ backgroundColor: '#fff', width: '100%', maxWidth: '780px', maxHeight: '90vh', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.3)' }}>

            {/* Modal Header */}
            <div style={{ padding: '1.5rem 2rem', backgroundColor: 'var(--color-primary)', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>Profil & Berkas Pendaftar</h3>
                  <span className={`badge-status ${selectedRegistrant.is_archived ? 'archived' : 'active'}`}>
                    {selectedRegistrant.is_archived ? 'Diarsipkan' : 'Aktif'}
                  </span>
                </div>
                <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.25rem' }}>
                  ID Pendaftaran: #{selectedRegistrant.id} | Dibuat: {new Date(selectedRegistrant.created_at).toLocaleString('id-ID')} WIB
                </p>
              </div>
              <button
                onClick={() => setSelectedRegistrant(null)}
                style={{ backgroundColor: 'transparent', border: 'none', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={24} />
              </button>
            </div>

            {/* Modal Body (Scrollable) */}
            <div style={{ padding: '2rem', overflowY: 'auto', flexGrow: 1 }}>

              {/* Toolbar */}
              <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid #f1f5f9', paddingBottom: '1rem', flexWrap: 'wrap' }}>
                <button
                  onClick={() => handlePrintPdf(selectedRegistrant)}
                  className="btn btn-secondary"
                  style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.875rem' }}
                >
                  <Printer size={16} />
                  Cetak PDF / Print CV
                </button>
                <button
                  onClick={() => handleWaContact(selectedRegistrant.whatsapp, selectedRegistrant.name, selectedRegistrant.desired_job)}
                  className="btn btn-primary"
                  style={{ display: 'inline-flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.875rem', backgroundColor: 'var(--color-success)', borderColor: 'var(--color-success)' }}
                >
                  <ExternalLink size={16} />
                  Hubungi WhatsApp
                </button>
                <button
                  onClick={() => handleToggleArchive(selectedRegistrant.id, selectedRegistrant.name, Boolean(selectedRegistrant.is_archived))}
                  className="btn btn-outline"
                  style={{
                    display: 'inline-flex',
                    gap: '0.5rem',
                    alignItems: 'center',
                    fontSize: '0.875rem',
                    borderColor: selectedRegistrant.is_archived ? '#16a34a' : '#d97706',
                    color: selectedRegistrant.is_archived ? '#15803d' : '#b45309',
                    backgroundColor: selectedRegistrant.is_archived ? '#f0fdf4' : '#fffbeb'
                  }}
                  title={selectedRegistrant.is_archived ? 'Pulihkan pendaftar ini ke daftar aktif' : 'Pindahkan pendaftar ini ke arsip'}
                >
                  {selectedRegistrant.is_archived ? <ArchiveRestore size={16} /> : <Archive size={16} />}
                  {selectedRegistrant.is_archived ? 'Pulihkan dari Arsip' : 'Pindahkan ke Arsip'}
                </button>
              </div>

              {/* Data Sections */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div>
                  <h4 style={{ color: 'var(--color-accent-red)', fontWeight: 800, borderBottom: '2px solid #f1f5f9', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>I. DATA PRIBADI & KONTAK</h4>
                  <table style={{ width: '100%', fontSize: '0.875rem' }}>
                    <tbody>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', width: '45%', color: '#64748b' }}>Nama Lengkap</td><td style={{ padding: '6px 0', fontWeight: 'bold', color: 'var(--color-primary)' }}>{selectedRegistrant.name}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Nomor WhatsApp</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.whatsapp}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Jenis Kelamin</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.gender}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Tempat, Tanggal Lahir</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.birth_place_date}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Usia Saat Mendaftar</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.age} Tahun</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Status Pernikahan</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.marital_status}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Alamat Lengkap</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.address}</td></tr>
                    </tbody>
                  </table>

                  <h4 style={{ color: 'var(--color-accent-red)', fontWeight: 800, borderBottom: '2px solid #f1f5f9', paddingBottom: '0.25rem', marginTop: '1.5rem', marginBottom: '0.75rem' }}>II. KONDISI FISIK</h4>
                  <table style={{ width: '100%', fontSize: '0.875rem' }}>
                    <tbody>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', width: '45%', color: '#64748b' }}>Tinggi Badan</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.height} cm</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Berat Badan</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.weight} kg</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Bertato?</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.has_tattoo}</td></tr>
                    </tbody>
                  </table>

                  <h4 style={{ color: 'var(--color-accent-red)', fontWeight: 800, borderBottom: '2px solid #f1f5f9', paddingBottom: '0.25rem', marginTop: '1.5rem', marginBottom: '0.75rem' }}>III. PENDIDIKAN & BERKAS RESMI</h4>
                  <table style={{ width: '100%', fontSize: '0.875rem' }}>
                    <tbody>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', width: '45%', color: '#64748b' }}>Pendidikan Terakhir</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.last_education}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Jurusan Sekolah</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.major}</td></tr>
                      <tr>
                        <td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Dokumen Ijazah</td>
                        <td style={{ padding: '6px 0' }}>
                          <a href={getMediaUrl(selectedRegistrant.ijazah_photo)} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-primary)', fontWeight: 'bold', textDecoration: 'none' }}>
                            <Download size={14} /> Unduh / Lihat File
                          </a>
                        </td>
                      </tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Memiliki SIM A?</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.has_sim_a}</td></tr>
                      {selectedRegistrant.has_sim_a === 'Ya' && (
                        <tr>
                          <td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Dokumen SIM A</td>
                          <td style={{ padding: '6px 0' }}>
                            <a href={getMediaUrl(selectedRegistrant.sim_a_photo)} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-primary)', fontWeight: 'bold', textDecoration: 'none' }}>
                              <Download size={14} /> Unduh / Lihat File
                            </a>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>

                  <h4 style={{ color: 'var(--color-accent-red)', fontWeight: 800, borderBottom: '2px solid #f1f5f9', paddingBottom: '0.25rem', marginTop: '1.5rem', marginBottom: '0.75rem' }}>IV. KOMPETENSI BAHASA & MINAT</h4>
                  <table style={{ width: '100%', fontSize: '0.875rem' }}>
                    <tbody>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', width: '45%', color: '#64748b' }}>Pernah Belajar JP?</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.studied_japanese}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Memiliki Sertifikat?</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.has_certificate}</td></tr>
                      {selectedRegistrant.has_certificate === 'Ya' && (
                        <tr>
                          <td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Dokumen Sertifikat</td>
                          <td style={{ padding: '6px 0' }}>
                            <a href={getMediaUrl(selectedRegistrant.certificate_photo)} target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--color-primary)', fontWeight: 'bold', textDecoration: 'none' }}>
                              <Download size={14} /> Unduh / Lihat File
                            </a>
                          </td>
                        </tr>
                      )}
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Level Bahasa JP</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.japanese_level}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Job Diinginkan</td><td style={{ padding: '6px 0', fontWeight: 'bold', color: 'var(--color-accent-red)' }}>{selectedRegistrant.desired_job}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Alasan ke Jepang</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.japan_reason}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Tujuan Bergabung LPK</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.joining_purpose}</td></tr>
                      <tr><td style={{ fontWeight: 'bold', padding: '6px 0', color: '#64748b' }}>Sumber Informasi LPK</td><td style={{ padding: '6px 0' }}>{selectedRegistrant.lpk_info_source}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* Admin News Full Content Preview Modal */}
      {previewNewsArticle && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-scale-up" style={{
            backgroundColor: '#ffffff',
            maxWidth: '720px',
            width: '100%',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.25rem 1.75rem',
              borderBottom: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc'
            }}>
              <div>
                <span className="admin-news-tag" style={{ marginBottom: '0.25rem' }}>{previewNewsArticle.category}</span>
                <span style={{ marginLeft: '0.75rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  {new Date(previewNewsArticle.created_at).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}
                </span>
              </div>
              <button 
                onClick={() => setPreviewNewsArticle(null)}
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
            <div style={{ padding: '1.75rem', overflowY: 'auto', flexGrow: 1 }}>
              {previewNewsArticle.image_url && (
                <div style={{ width: '100%', maxHeight: '320px', borderRadius: '12px', overflow: 'hidden', marginBottom: '1.25rem', backgroundColor: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <img 
                    src={getMediaUrl(previewNewsArticle.image_url)} 
                    alt={previewNewsArticle.title} 
                    style={{ width: '100%', maxHeight: '320px', objectFit: 'contain' }}
                  />
                </div>
              )}
              <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-primary)', marginBottom: '1.25rem', lineHeight: '1.4' }}>
                {previewNewsArticle.title}
              </h2>
              <div style={{ color: '#334155', fontSize: '0.95rem', lineHeight: '1.75', wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                {previewNewsArticle.content}
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1rem 1.75rem',
              borderTop: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <button 
                type="button"
                onClick={() => {
                  const toEdit = previewNewsArticle;
                  setPreviewNewsArticle(null);
                  handleEditClick(toEdit);
                }}
                className="btn btn-outline btn-mini"
              >
                <Edit3 size={14} /> Edit Artikel Ini
              </button>
              <button 
                type="button"
                onClick={() => setPreviewNewsArticle(null)}
                className="btn btn-secondary btn-mini"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Admin Testimonial Full Quote Preview Modal */}
      {previewTestimonial && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-scale-up" style={{
            backgroundColor: '#ffffff',
            maxWidth: '650px',
            width: '100%',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column',
            maxHeight: '90vh'
          }}>
            {/* Modal Header */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.25rem 1.75rem',
              borderBottom: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc'
            }}>
              <div>
                <span className="admin-news-tag" style={{ marginBottom: '0.25rem' }}>{previewTestimonial.city || 'Alumni'}</span>
                <span style={{ marginLeft: '0.75rem', fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
                  {previewTestimonial.program}
                </span>
              </div>
              <button 
                onClick={() => setPreviewTestimonial(null)}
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
            <div style={{ padding: '1.75rem', overflowY: 'auto', flexGrow: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', marginBottom: '1.5rem', paddingBottom: '1.25rem', borderBottom: '1px solid #f1f5f9' }}>
                <img 
                  src={getMediaUrl(previewTestimonial.avatar)} 
                  alt={previewTestimonial.name} 
                  style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--color-accent-gold)' }}
                />
                <div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--color-primary)', margin: 0 }}>{previewTestimonial.name}</h3>
                  <p style={{ color: 'var(--color-accent-red)', fontWeight: 'bold', fontSize: '0.85rem', margin: '0.2rem 0' }}>{previewTestimonial.city}</p>
                  <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8rem', margin: 0 }}>{previewTestimonial.program}</p>
                </div>
              </div>
              <h4 style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Isi Lengkap Kutipan Testimoni:
              </h4>
              <div style={{ color: '#334155', fontSize: '1rem', lineHeight: '1.8', fontStyle: 'italic', wordBreak: 'break-word', whiteSpace: 'pre-wrap' }}>
                "{previewTestimonial.quote}"
              </div>
            </div>

            {/* Modal Footer */}
            <div style={{
              padding: '1rem 1.75rem',
              borderTop: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <button 
                type="button"
                onClick={() => {
                  const toEdit = previewTestimonial;
                  setPreviewTestimonial(null);
                  handleTestimonialEditClick(toEdit);
                }}
                className="btn btn-outline btn-mini"
              >
                <Edit3 size={14} /> Edit Testimoni Ini
              </button>
              <button 
                type="button"
                onClick={() => setPreviewTestimonial(null)}
                className="btn btn-secondary btn-mini"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Add / Edit Modal */}
      {isUserModalOpen && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: 'rgba(15, 23, 42, 0.75)',
          backdropFilter: 'blur(5px)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          zIndex: 9999,
          padding: '1.5rem'
        }}>
          <div className="glass-card animate-scale-up" style={{
            backgroundColor: '#ffffff',
            maxWidth: '500px',
            width: '100%',
            borderRadius: '16px',
            overflow: 'hidden',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            flexDirection: 'column'
          }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding: '1.25rem 1.75rem',
              borderBottom: '1px solid var(--color-border)',
              backgroundColor: '#f8fafc'
            }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--color-primary)' }}>
                {editingUserId ? 'Edit Akun Pengguna' : 'Tambah Akun Admin Baru'}
              </h3>
              <button 
                onClick={() => setIsUserModalOpen(false)}
                style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer' }}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUserSubmit} style={{ padding: '1.75rem' }}>
              <div className="form-group">
                <label className="form-label">Username</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: admin_lpk"
                  value={userFormData.username}
                  onChange={(e) => setUserFormData(prev => ({ ...prev, username: e.target.value }))}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nama Lengkap</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Contoh: Budi Santoso"
                  value={userFormData.name}
                  onChange={(e) => setUserFormData(prev => ({ ...prev, name: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Hak Akses / Role</label>
                <select
                  className="form-control"
                  value={userFormData.role}
                  onChange={(e) => setUserFormData(prev => ({ ...prev, role: e.target.value }))}
                >
                  <option value="Admin">Admin</option>
                  <option value="Super Admin">Super Admin</option>
                  <option value="Editor">Editor</option>
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">
                  {editingUserId ? 'Password Baru (Kosongkan jika tidak ingin diubah)' : 'Password'}
                </label>
                <input
                  type="password"
                  className="form-control"
                  placeholder={editingUserId ? '••••••••' : 'Minimal 5 karakter'}
                  value={userFormData.password}
                  onChange={(e) => setUserFormData(prev => ({ ...prev, password: e.target.value }))}
                  required={!editingUserId}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', marginTop: '1.75rem' }}>
                <button type="submit" disabled={btnLoading} className="btn btn-primary" style={{ flexGrow: 1 }}>
                  {btnLoading ? <Loader2 size={16} className="animate-spin" /> : (editingUserId ? 'Simpan Perubahan' : 'Buat Pengguna')}
                </button>
                <button 
                  type="button" 
                  onClick={() => setIsUserModalOpen(false)} 
                  className="btn btn-outline"
                >
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Close admin-main-wrapper */}
      </div>

    {/* Close admin-layout */}
    </div>
  );
}
