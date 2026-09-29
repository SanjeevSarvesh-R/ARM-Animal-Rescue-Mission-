import { createClient } from '@supabase/supabase-js';
import { compressImage } from '../../utils/imageCompressor';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';
const BUCKET_NAME = 'animal-images';

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseUrl !== 'your_supabase_project_url' &&
  supabaseAnonKey &&
  supabaseAnonKey !== 'your_supabase_anon_key'
);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

if (isSupabaseConfigured) {
  console.log('[ARM] Supabase Storage initialized with project URL:', supabaseUrl);
} else {
  console.info('[ARM] Supabase environment variables not detected. Using local fallback for uploads until credentials are provided in .env.');
}

/**
 * Validates, compresses and uploads an animal report image to Supabase Storage (animal-images bucket).
 * @param {File|Blob|string} fileOrBlob - Image file from camera or file input
 * @param {string} reportId - Unique report identifier
 * @returns {Promise<string>} Public download URL of the uploaded image
 */
export async function uploadAnimalImage(fileOrBlob, reportId = 'temp') {
  if (!fileOrBlob) return null;

  // If already a URL string (e.g. from seed or external source)
  if (typeof fileOrBlob === 'string' && (fileOrBlob.startsWith('http://') || fileOrBlob.startsWith('https://'))) {
    return fileOrBlob;
  }

  // Validate image mime type
  const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (fileOrBlob.type && !validTypes.includes(fileOrBlob.type.toLowerCase())) {
    throw new Error('Unsupported image format. Please upload JPG, PNG or WEBP.');
  }

  // Validate image file size (max 10MB)
  const MAX_SIZE = 10 * 1024 * 1024; // 10MB
  if (fileOrBlob.size && fileOrBlob.size > MAX_SIZE) {
    throw new Error('Image exceeds 10MB size limit. Please upload a smaller image.');
  }

  // Compress image on client side for fast upload (< 150KB)
  let uploadTarget = fileOrBlob;
  try {
    uploadTarget = await compressImage(fileOrBlob, 1200, 0.78);
  } catch {}

  // Live Supabase Storage Upload
  if (isSupabaseConfigured && supabase) {
    try {
      const extension = uploadTarget.type ? uploadTarget.type.split('/')[1] : 'jpg';
      const sanitizedExt = extension === 'jpeg' ? 'jpg' : extension;
      const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${sanitizedExt}`;
      const filePath = `reports/${reportId}/${fileName}`;

      const { data, error } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(filePath, uploadTarget, {
          contentType: uploadTarget.type || 'image/jpeg',
          upsert: true,
          cacheControl: '3600',
        });

      if (error) {
        console.warn(
          `[ARM] Supabase Storage upload issue (${error.message}). ` +
          `If this is a "Failed to fetch" error, your Supabase project may be paused due to inactivity. ` +
          `Falling back to embedded image storage so report is preserved.`
        );
        // Fallback to data URL so the rescue report is saved without failing
        return await convertToDataUrl(fileOrBlob);
      }

      // Retrieve public URL from Supabase Storage
      const { data: publicUrlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(filePath);

      if (publicUrlData && publicUrlData.publicUrl) {
        console.log('[ARM] Image successfully uploaded to Supabase Storage:', publicUrlData.publicUrl);
        return publicUrlData.publicUrl;
      }
    } catch (networkErr) {
      console.warn(
        `[ARM] Supabase Storage network error (${networkErr.message}). ` +
        `This typically happens when a free-tier Supabase project is paused. ` +
        `Falling back to embedded image storage.`
      );
      return await convertToDataUrl(fileOrBlob);
    }
  }

  // Fallback: convert to base64 Data URL for offline preview/demo store
  return await convertToDataUrl(fileOrBlob);
}

/**
 * Converts File/Blob to base64 Data URL
 */
function convertToDataUrl(fileOrBlob) {
  return new Promise((resolve, reject) => {
    if (typeof fileOrBlob === 'string') {
      resolve(fileOrBlob);
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(fileOrBlob);
  });
}
