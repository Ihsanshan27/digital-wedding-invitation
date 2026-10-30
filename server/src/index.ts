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
const allowedOrigins = isDev
  ? ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:8000', 'http://127.0.0.1:8000']
  : [process.env.FRONTEND_URL || ''].filter(Boolean);

// Middlewares
app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      // Izinkan request tanpa origin (mobile apps, curl, dll.) dan origin yang terdaftar
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error('Dilarang oleh kebijakan CORS.'));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));
app.use(cookieParser());

// Static uploads & public folder
const publicFolder = path.resolve(process.cwd(), 'public');
app.use('/uploads', express.static(path.join(publicFolder, 'uploads')));
app.use(express.static(publicFolder));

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
const distPath = path.resolve(process.cwd(), 'dist');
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

// Serve Frontend Vite Build (Static Assets)
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));

  // SPA Fallback: Any unknown route serves index.html
  app.get('/{*splat}', (req: Request, res: Response) => {
    res.sendFile(indexHtmlPath);
  });
} else {
  app.get('/{*splat}', (req: Request, res: Response) => {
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

