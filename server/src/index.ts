import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { prisma } from './prisma';

import authRoutes from './routes/auth.routes';
import invitationRoutes from './routes/invitation.routes';
import rsvpRoutes from './routes/rsvp.routes';
import guestRoutes from './routes/guest.routes';
import analyticsRoutes from './routes/analytics.routes';
import uploadRoutes from './routes/upload.routes';
import userRoutes from './routes/user.routes';
import paymentRoutes from './routes/payment.routes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 8000;
const isDev = process.env.NODE_ENV === 'development';

// Allowed CORS origins
// Di development izinkan semua origin agar preflight tidak gagal.
// Di production batasi ke FRONTEND_URL (jika diset). Jika FRONTEND_URL belum diset,
// izinkan origin yang meminta (echo origin) agar multi-tenant / custom domain tetap
// bisa mengirim credentials. Jangan gunakan '*' bersama credentials: true —
// kombinasi itu akan ditolak oleh middleware CORS.
const corsOptions = {
  origin: (_origin: string | undefined, callback: (err: Error | null, allow?: boolean) => void) => {
    // Izinkan request tanpa origin (mobile app, curl, Postman, server-to-server)
    if (!_origin) return callback(null, true);
    if (isDev) return callback(null, true);
    const allowed = process.env.FRONTEND_URL ? [process.env.FRONTEND_URL] : [];
    // Jika FRONTEND_URL belum di-set, izinkan semua origin (echo origin → credentials OK)
    // Jika di-set, hanya origin yang terdaftar yang diizinkan.
    if (allowed.length === 0 || allowed.includes(_origin)) {
      return callback(null, true);
    }
    // Origin tidak terdaftar → ditolak
    return callback(null, false);
  },
  credentials: true,
};

// Middlewares
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        styleSrc: ["'self'", "'unsafe-inline'", "https:"],
        scriptSrc: ["'self'", "'unsafe-inline'", "https:"],
        connectSrc: ["'self'", "https:"],
        fontSrc: ["'self'", "https:", "data:"],
        objectSrc: ["'none'"],
        frameAncestors: ["'self'"],
      },
    },
  })
);
app.use(cors(corsOptions));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());

// Static uploads & public folder
const publicFolder = path.resolve(process.cwd(), 'public');
app.use('/uploads', express.static(path.join(publicFolder, 'uploads')));
app.use(express.static(publicFolder));

// Serve Frontend Vite Build (Static Assets) — harus SEBELUM route /:slug
const distPath = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/invitations', invitationRoutes);
app.use('/api/rsvps', rsvpRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/users', userRoutes);
app.use('/api/payments', paymentRoutes);

// Health check endpoint for Koyeb
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// WhatsApp & Social Media OpenGraph Interceptor for /:slug
const indexHtmlPath = path.join(distPath, 'index.html');

app.get('/:slug', async (req: Request, res: Response, next) => {
  const slug = req.params.slug as string;

  // Ignore static assets or system paths
  if (['api', 'assets', 'uploads', 'favicon.ico', 'admin', 'client-portal', 'login', 'health'].includes(slug)) {
    return next();
  }

  try {
    const invitation = await prisma.invitation.findUnique({
      where: { slug },
      select: {
        groomName: true,
        brideName: true,
        coverImageUrl: true,
        quoteText: true,
      },
    });

    if (invitation && fs.existsSync(indexHtmlPath)) {
      let html = fs.readFileSync(indexHtmlPath, 'utf8');
      const title = `The Wedding of ${invitation.groomName} & ${invitation.brideName}`;
      const desc = invitation.quoteText || `Undangan Pernikahan Digital ${invitation.groomName} & ${invitation.brideName}`;
      const img = invitation.coverImageUrl || '/wedding-default.jpg';

      html = html
        .replace(/<title>.*?<\/title>/gi, `<title>${title}</title>`)
        .replace(/<meta name="description".*?>/gi, `<meta name="description" content="${desc}" />`)
        .replace(
          '</head>',
          `<meta property="og:title" content="${title}" />
           <meta property="og:description" content="${desc}" />
           <meta property="og:image" content="${img}" />
           <meta property="og:type" content="website" />
           <meta name="twitter:card" content="summary_large_image" />
           </head>`
        );

      return res.send(html);
    }
  } catch (err) {
    // Fail silently to default SPA index
  }

  next();
});

// SPA Fallback: Any unknown route serves index.html
if (fs.existsSync(distPath)) {
  app.use((req: Request, res: Response) => {
    // Jangan serve index.html untuk request yang bukan halaman HTML
    // (misal: file asset yang belum ada / API). Kalau tidak, request ke
    // /assets/... atau /api/... yang tidak ketemu akan jatuh ke sini dan
    // dikembalikan HTML dengan status 200 → browser blokir (MIME type error).
    const requestPath = req.path;
    if (requestPath.startsWith('/api') || requestPath.startsWith('/assets') || requestPath.startsWith('/uploads')) {
      return res.status(404).json({ error: 'Not Found' });
    }
    res.sendFile(indexHtmlPath);
  });
} else {
  app.use((req: Request, res: Response) => {
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>NikahLink API Server</title></head>
        <body style="font-family: sans-serif; text-align: center; padding-top: 50px;">
          <h2>💍 NikahLink Server is Running</h2>
          <p>Frontend belum di-build. Jalankan <code>npm run build</code> untuk mem-build Vite React UI.</p>
          <p><a href="/api/health">Check /api/health</a></p>
        </body>
      </html>
    `);
  });
}

// Global error handler
app.use((err: any, req: Request, res: Response, next: any) => {
  console.error('Unhandled server error:', err);
  res.status(500).json({ error: 'Terjadi kesalahan internal pada server.' });
});

app.listen(PORT, () => {
  console.log(`🚀 NikahLink Monolith Server running at http://localhost:${PORT}`);
});

