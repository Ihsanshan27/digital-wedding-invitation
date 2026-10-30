import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { sanitizeError } from '../utils/error';

const router = express.Router();

// Ekstensi dan MIME type yang diizinkan (hanya media aman)
const ALLOWED_EXTENSIONS = new Set([
  '.jpg', '.jpeg', '.png', '.gif', '.webp',
  '.mp3', '.wav', '.ogg',
  '.pdf',
]);
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg', 'image/png', 'image/gif', 'image/webp',
  'audio/mpeg', 'audio/wav', 'audio/ogg',
  'application/pdf',
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const category = (req.body.category as string) || 'general';
    const safeCategory = category.replace(/[^a-zA-Z0-9_-]/g, '');
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeCategory);
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${Date.now()}_${cleanName}${ext}`;
    cb(null, filename);
  },
});

const fileFilter = (req: Express.Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext) || !ALLOWED_MIME_TYPES.has(file.mimetype)) {
    return cb(new Error(`Tipe file tidak diizinkan: ${file.originalname}`));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 25 * 1024 * 1024 }, // 25MB max
});

router.post('/', upload.array('file'), (req, res) => {
  try {
    const files = req.files as Express.Multer.File[];
    if (!files || files.length === 0) {
      return res.status(400).json({ error: 'Tidak ada file yang diunggah.' });
    }

    const category = (req.body.category as string) || 'general';
    const safeCategory = category.replace(/[^a-zA-Z0-9_-]/g, '');

    const urls = files.map((f) => `/uploads/${safeCategory}/${f.filename}`);
    return res.json({ urls, url: urls[0] });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
});

export default router;

