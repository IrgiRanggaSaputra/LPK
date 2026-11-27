import express from 'express';
import { 
  register, 
  getRegistrations, 
  exportCsv,
  resetRegistrations,
  deleteRegistration,
  toggleArchiveRegistration
} from '../controllers/pendaftaranController.js';
import { 
  getAllNews, 
  getNewsById, 
  createNews, 
  updateNews, 
  deleteNews 
} from '../controllers/beritaController.js';
import { 
  getAllTestimonials, 
  getTestimonialById, 
  createTestimonial, 
  updateTestimonial, 
  deleteTestimonial 
} from '../controllers/testimonialController.js';
import {
  getAllPrograms,
  getProgramById,
  createProgram,
  updateProgram,
  deleteProgram
} from '../controllers/programController.js';
import {
  getAllFaqs,
  getFaqById,
  createFaq,
  updateFaq,
  deleteFaq
} from '../controllers/faqController.js';
import {
  getAllSettings,
  updateSettings,
  getAllStatistics,
  updateStatistic,
  createStatistic,
  deleteStatistic
} from '../controllers/settingController.js';
import {
  getAllFacilities,
  createFacility,
  updateFacility,
  deleteFacility,
  getAllFlowSteps,
  createFlowStep,
  updateFlowStep,
  deleteFlowStep
} from '../controllers/contentController.js';
import { login } from '../controllers/authController.js';
import { 
  getAllUsers, 
  createUser, 
  updateUser, 
  deleteUser 
} from '../controllers/userController.js';
import { requireAdminAuth } from '../middleware/authMiddleware.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Define multer fields upload for registration
const fieldsUpload = upload.fields([
  { name: 'ijazah_photo', maxCount: 1 },
  { name: 'sim_a_photo', maxCount: 1 },
  { name: 'certificate_photo', maxCount: 1 }
]);

// Settings image uploads (hero banner, about photo, hero background)
const settingsUpload = upload.fields([
  { name: 'hero_image', maxCount: 1 },
  { name: 'about_image', maxCount: 1 },
  { name: 'hero_bg_image', maxCount: 1 }
]);

/* ==========================================
   PUBLIC VISITOR ROUTES
   ========================================== */
router.post('/daftar', fieldsUpload, register);       // Submit registration with files
router.get('/berita', getAllNews);                    // Get all news
router.get('/berita/:id', getNewsById);               // Get single news
router.get('/testimoni', getAllTestimonials);          // Get all testimonials
router.get('/testimoni/:id', getTestimonialById);      // Get single testimonial
router.get('/programs', getAllPrograms);              // Get all programs
router.get('/programs/:id', getProgramById);           // Get single program
router.get('/faqs', getAllFaqs);                      // Get all FAQs
router.get('/faqs/:id', getFaqById);                  // Get single FAQ
router.get('/settings', getAllSettings);              // Get site settings
router.get('/statistics', getAllStatistics);          // Get site statistics
router.get('/facilities', getAllFacilities);          // Get facilities
router.get('/flow-steps', getAllFlowSteps);            // Get flow steps

/* ==========================================
   AUTHENTICATION ROUTES
   ========================================== */
router.post('/auth/login', login);                    // Admin login

/* ==========================================
   PROTECTED ADMIN DASHBOARD ROUTES
   ========================================== */
router.get('/pendaftar', requireAdminAuth, getRegistrations);
router.put('/pendaftar/:id/archive', requireAdminAuth, toggleArchiveRegistration);
router.delete('/pendaftar/reset', requireAdminAuth, resetRegistrations);
router.delete('/pendaftar/:id', requireAdminAuth, deleteRegistration);
router.get('/pendaftar/export/csv', requireAdminAuth, exportCsv);

// News CRUD
router.post('/berita', requireAdminAuth, upload.single('news_image'), createNews);
router.put('/berita/:id', requireAdminAuth, upload.single('news_image'), updateNews);
router.delete('/berita/:id', requireAdminAuth, deleteNews);

// Testimonials CRUD
router.post('/testimoni', requireAdminAuth, upload.single('avatar_image'), createTestimonial);
router.put('/testimoni/:id', requireAdminAuth, upload.single('avatar_image'), updateTestimonial);
router.delete('/testimoni/:id', requireAdminAuth, deleteTestimonial);

// Programs CRUD
router.post('/programs', requireAdminAuth, upload.single('image'), createProgram);
router.put('/programs/:id', requireAdminAuth, upload.single('image'), updateProgram);
router.delete('/programs/:id', requireAdminAuth, deleteProgram);

// FAQs CRUD
router.post('/faqs', requireAdminAuth, createFaq);
router.put('/faqs/:id', requireAdminAuth, updateFaq);
router.delete('/faqs/:id', requireAdminAuth, deleteFaq);

// Site Settings & Statistics
router.put('/settings', requireAdminAuth, settingsUpload, updateSettings);
router.post('/statistics', requireAdminAuth, createStatistic);
router.put('/statistics/:id', requireAdminAuth, updateStatistic);
router.delete('/statistics/:id', requireAdminAuth, deleteStatistic);

// Facilities image upload (supports multiple files up to 15 images)
const facilityUpload = upload.fields([
  { name: 'facility_images', maxCount: 15 },
  { name: 'facility_image', maxCount: 1 }
]);

// Facilities & Flow Steps CRUD
router.post('/facilities', requireAdminAuth, facilityUpload, createFacility);
router.put('/facilities/:id', requireAdminAuth, facilityUpload, updateFacility);
router.delete('/facilities/:id', requireAdminAuth, deleteFacility);

router.post('/flow-steps', requireAdminAuth, createFlowStep);
router.put('/flow-steps/:id', requireAdminAuth, updateFlowStep);
router.delete('/flow-steps/:id', requireAdminAuth, deleteFlowStep);

// Admin User Management CRUD
router.get('/users', requireAdminAuth, getAllUsers);
router.post('/users', requireAdminAuth, createUser);
router.put('/users/:id', requireAdminAuth, updateUser);
router.delete('/users/:id', requireAdminAuth, deleteUser);

export default router;
