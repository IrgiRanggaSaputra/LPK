/**
 * Centralized API configuration for local development & Docker production.
 *
 * In production/Docker with Nginx, API_BASE_URL defaults to '' (relative path),
 * so all calls like /api/berita and /uploads/... are reverse-proxied by Nginx.
 * In development (vite dev), it falls back to http://localhost:5000.
 */
export const API_BASE_URL = import.meta.env.VITE_API_URL !== undefined
  ? import.meta.env.VITE_API_URL
  : (import.meta.env.DEV ? 'http://localhost:5000' : '');

/**
 * Normalizes uploaded media/file URLs for consistent rendering.
 * Converts legacy 'http://localhost:5000/uploads/...' from the database
 * into a valid URL matching the current deployment host.
 */
export const getMediaUrl = (urlOrPath) => {
  if (!urlOrPath) return '';
  
  // If it's an uploaded media path, always normalize to relative /uploads/... in production
  if (urlOrPath.includes('uploads/')) {
    const match = urlOrPath.match(/uploads\/.+$/);
    if (match) {
      const relativePart = match[0];
      return API_BASE_URL ? `${API_BASE_URL}/${relativePart}` : `/${relativePart}`;
    }
  }

  // If it's an external URL (e.g. Unsplash, external CDN)
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath;
  }

  // Relative path fallback (e.g. 'images/file.png')
  const cleanPath = urlOrPath.replace(/^\//, '');
  return API_BASE_URL ? `${API_BASE_URL}/${cleanPath}` : `/${cleanPath}`;
};

