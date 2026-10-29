import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const category = (req.body.category as string) || 'general';
    const safeCategory = category.replace(/[^a-zA-Z0-9_-]/g, '');
    const uploadDir = path.join(process.cwd(), 'public', 'uploads', safeCategory);
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || (file.mimetype.includes('audio') ? '.mp3' : '.jpg');
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, '_');
    const filename = `${Date.now()}_${cleanName}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({
  storage,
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
    return res.status(500).json({ error: error.message });
  }
});

export default router;

