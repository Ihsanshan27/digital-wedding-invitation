import { Request, Response } from 'express';
import { prisma } from '../prisma';
import { AuthenticatedRequest } from '../middlewares/auth.middleware';
import {
  createSnapTransaction,
  verifyMidtransSignature,
  getClientKey,
  isMidtransProduction,
} from '../services/midtrans.service';
import { sanitizeError } from '../utils/error';

// Daftar harga resmi (IDR) & durasi paket (bulan)
export const PACKAGE_PRICING: Record<string, { price: number; name: string; durationMonths: number }> = {
  basic: { price: 49000, name: 'Basic', durationMonths: 3 },
  premium: { price: 99000, name: 'Premium', durationMonths: 6 },
  vip: { price: 199000, name: 'VIP', durationMonths: 12 },
};

// Runtime in-memory state dengan sinkronisasi PostgreSQL
let inMemoryPaymentsEnabled: boolean = true;
let isSettingInitialized = false;

/**
 * Helper: Ambil status fitur pembayaran dari database / in-memory
 */
export async function getPaymentsEnabledSetting(): Promise<boolean> {
  if (isSettingInitialized) {
    return inMemoryPaymentsEnabled;
  }
  try {
    await prisma.$executeRawUnsafe(`
      CREATE TABLE IF NOT EXISTS "SystemSetting" (
        "key" TEXT PRIMARY KEY,
        "value" TEXT NOT NULL,
        "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const rows: any = await prisma.$queryRawUnsafe(
      `SELECT "value" FROM "SystemSetting" WHERE "key" = 'PAYMENTS_ENABLED' LIMIT 1`
    );
    if (rows && rows.length > 0) {
      inMemoryPaymentsEnabled = rows[0].value === 'true';
    }
  } catch (err) {
    console.warn('[SystemSetting] Gagal membaca dari DB, fallback in-memory:', inMemoryPaymentsEnabled);
  }
  isSettingInitialized = true;
  return inMemoryPaymentsEnabled;
}

/**
 * Helper: Hitung tanggal kedaluwarsa baru
 */
function calculateExpiry(durationMonths: number): Date {
  const d = new Date();
  d.setMonth(d.getMonth() + durationMonths);
  return d;
}

/**
 * GET /api/payments/config
 * Mengembalikan client key, status fitur pembayaran, dan daftar harga paket
 */
export async function getPaymentConfig(req: Request, res: Response) {
  const paymentsEnabled = await getPaymentsEnabledSetting();

  return res.json({
    clientKey: getClientKey(),
    isProduction: isMidtransProduction(),
    paymentsEnabled,
    packages: PACKAGE_PRICING,
    manualBankAccounts: [
      {
        bankName: 'BCA (Bank Central Asia)',
        accountNumber: '8735091234',
        holderName: 'PT NikahLink Digital Solusi',
      },
      {
        bankName: 'Bank Mandiri',
        accountNumber: '1370019283746',
        holderName: 'PT NikahLink Digital Solusi',
      },
    ],
  });
}

/**
 * PUT /api/payments/toggle-feature (Role Developer / Super Admin Only)
 * Mengaktifkan atau menonaktifkan seluruh alur pembayaran untuk testing & debugging
 */
export async function togglePaymentFeature(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya Developer/Super Admin yang dapat mengubah pengaturan ini.' });
    }

    const currentStatus = await getPaymentsEnabledSetting();
    const nextStatus = !currentStatus;
    inMemoryPaymentsEnabled = nextStatus;

    try {
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "SystemSetting" (
          "key" TEXT PRIMARY KEY,
          "value" TEXT NOT NULL,
          "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
        )
      `);

      await prisma.$executeRawUnsafe(
        `INSERT INTO "SystemSetting" ("key", "value", "updatedAt") 
         VALUES ('PAYMENTS_ENABLED', $1, CURRENT_TIMESTAMP) 
         ON CONFLICT ("key") DO UPDATE SET "value" = $1, "updatedAt" = CURRENT_TIMESTAMP`,
        nextStatus ? 'true' : 'false'
      );
    } catch (dbErr) {
      console.warn('[SystemSetting] Gagal menyimpan ke DB, menggunakan in-memory:', dbErr);
    }

    return res.json({
      message: `Fitur pembayaran berhasil ${nextStatus ? 'Diaktifkan (Live)' : 'Dinonaktifkan (Mode Dev/Testing)'}.`,
      paymentsEnabled: nextStatus,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * POST /api/payments/bypass-activate (Bypass Pembayaran untuk Dev/Testing)
 * Langsung mengaktifkan undangan tanpa memungut pembayaran (gratis) jika fitur bayar dimatikan / akun admin
 */
export async function bypassActivateInvitation(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { invitationId, packageType = 'vip' } = req.body;
    if (!invitationId) {
      return res.status(400).json({ error: 'invitationId wajib disertakan.' });
    }

    const paymentsEnabled = await getPaymentsEnabledSetting();
    if (paymentsEnabled && req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Fitur pembayaran aktif. Hanya Developer/Admin yang dapat melakukan bypass aktivasi.',
      });
    }

    const invitation = await prisma.invitation.findUnique({
      where: { id: invitationId },
    });

    if (!invitation) {
      return res.status(404).json({ error: 'Undangan tidak ditemukan.' });
    }

    // Aktifkan masa berlaku 1 tahun ke depan
    const oneYearLater = new Date();
    oneYearLater.setFullYear(oneYearLater.getFullYear() + 1);

    const updatedInvitation = await prisma.invitation.update({
      where: { id: invitationId },
      data: {
        isActive: true,
        packageType: packageType,
        expiresAt: oneYearLater,
      },
    });

    // Catat log dev order bypass
    const randStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderNumber = `DEV-${Date.now()}-${randStr}`;

    await prisma.order.create({
      data: {
        orderNumber,
        userId: req.user.id,
        invitationId,
        packageType,
        amount: 0,
        status: 'PAID',
        paymentChannel: 'DEV_BYPASS',
        paymentType: 'developer_testing_bypass',
        paidAt: new Date(),
      },
    });

    return res.json({
      message: '🎉 Mode Pengembang: Undangan berhasil diaktifkan secara instan (Bypass Testing)!',
      invitation: updatedInvitation,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
}

/**
 * POST /api/payments/checkout
 * Membuat order baru dan meminta Snap Token dari Midtrans
 */
export async function createCheckout(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { packageType, invitationId } = req.body;
    const pkg = PACKAGE_PRICING[packageType];

    if (!pkg) {
      return res.status(400).json({ error: 'Paket yang dipilih tidak valid.' });
    }

    // Ambil data user
    const userProfile = await prisma.profile.findUnique({
      where: { id: req.user.id },
    });

    if (!userProfile) {
      return res.status(404).json({ error: 'Profil pengguna tidak ditemukan.' });
    }

    // Generate Order ID yang rapi
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderNumber = `ORD-${dateStr}-${randStr}`;

    // Minta Snap Token dari Midtrans
    const snapResult = await createSnapTransaction({
      orderNumber,
      amount: pkg.price,
      packageType,
      customerName: userProfile.name,
      customerEmail: userProfile.email,
    });

    // Simpan ke Database
    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: userProfile.id,
        invitationId: invitationId || null,
        packageType,
        amount: pkg.price,
        status: 'PENDING',
        paymentChannel: 'MIDTRANS_SNAP',
        snapToken: snapResult.token,
        snapRedirectUrl: snapResult.redirectUrl,
      },
      include: {
        invitation: {
          select: { slug: true, groomName: true, brideName: true },
        },
      },
    });

    return res.status(201).json({
      order,
      snapToken: snapResult.token,
      snapRedirectUrl: snapResult.redirectUrl,
      isMock: snapResult.isMock,
    });
  } catch (error: any) {
    console.error('Checkout error:', error);
    return res.status(500).json({ error: sanitizeError(error) || 'Gagal membuat sesi pembayaran.' });
  }
}

/**
 * POST /api/payments/manual
 * Klien memesan dengan transfer manual bank dan mengunggah bukti pembayaran
 */
export async function createManualPayment(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { packageType, invitationId, proofImageUrl } = req.body;
    const pkg = PACKAGE_PRICING[packageType];

    if (!pkg) {
      return res.status(400).json({ error: 'Paket yang dipilih tidak valid.' });
    }

    if (!proofImageUrl) {
      return res.status(400).json({ error: 'Bukti transfer wajib diunggah.' });
    }

    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randStr = Math.random().toString(36).substring(2, 7).toUpperCase();
    const orderNumber = `MNL-${dateStr}-${randStr}`;

    const order = await prisma.order.create({
      data: {
        orderNumber,
        userId: req.user.id,
        invitationId: invitationId || null,
        packageType,
        amount: pkg.price,
        status: 'PENDING',
        paymentChannel: 'MANUAL_TRANSFER',
        paymentType: 'bank_transfer_manual',
        proofImageUrl,
      },
      include: {
        invitation: {
          select: { slug: true, groomName: true, brideName: true },
        },
      },
    });

    return res.status(201).json({
      message: 'Bukti transfer berhasil dikirim. Menunggu verifikasi admin.',
      order,
    });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

/**
 * POST /api/payments/webhook
 * Webhook listener dari Midtrans Snap API
 */
export async function handleMidtransWebhook(req: Request, res: Response) {
  try {
    const notification = req.body;
    const {
      order_id: orderNumber,
      status_code: statusCode,
      gross_amount: grossAmount,
      signature_key: signatureKey,
      transaction_status: transactionStatus,
      payment_type: paymentType,
      fraud_status: fraudStatus,
    } = notification;

    if (!orderNumber) {
      return res.status(400).json({ error: 'Payload tidak valid.' });
    }

    // Verifikasi Keaslian Webhook Signature
    const isValid = verifyMidtransSignature(orderNumber, statusCode, grossAmount, signatureKey);
    if (!isValid) {
      console.warn(`[Webhook] Signature tidak valid untuk order: ${orderNumber}`);
      return res.status(403).json({ error: 'Invalid signature.' });
    }

    // Cari order terkait di database
    const order = await prisma.order.findUnique({
      where: { orderNumber },
      include: { invitation: true },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    let nextStatus = order.status;

    // Evaluasi status transaksi Midtrans
    if (transactionStatus === 'capture') {
      if (fraudStatus === 'challenge') {
        nextStatus = 'CHALLENGE';
      } else if (fraudStatus === 'accept') {
        nextStatus = 'PAID';
      }
    } else if (transactionStatus === 'settlement') {
      nextStatus = 'PAID';
    } else if (
      transactionStatus === 'cancel' ||
      transactionStatus === 'deny' ||
      transactionStatus === 'expire'
    ) {
      nextStatus = 'EXPIRED';
    } else if (transactionStatus === 'pending') {
      nextStatus = 'PENDING';
    }

    // Update status Order
    const updatedOrder = await prisma.order.update({
      where: { id: order.id },
      data: {
        status: nextStatus,
        paymentType: paymentType || order.paymentType,
        paidAt: nextStatus === 'PAID' ? new Date() : order.paidAt,
      },
    });

    // Jika sudah lunas (PAID), aktifkan undangan dan upgrade paket
    if (nextStatus === 'PAID' && order.invitationId) {
      const pkgInfo = PACKAGE_PRICING[order.packageType] || { durationMonths: 6 };
      await prisma.invitation.update({
        where: { id: order.invitationId },
        data: {
          isActive: true,
          packageType: order.packageType,
          expiresAt: calculateExpiry(pkgInfo.durationMonths),
        },
      });
      console.log(`🎉 [Payment Success] Undangan ID ${order.invitationId} diaktifkan!`);
    }

    return res.status(200).json({ status: 'OK', order: updatedOrder });
  } catch (error: any) {
    console.error('Webhook error:', error);
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

/**
 * GET /api/payments/orders
 * Mengambil daftar order (admin melihat semua, client melihat miliknya)
 */
export async function listOrders(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const { role, id: userId } = req.user;
    const whereClause = role === 'admin' ? {} : { userId };

    const orders = await prisma.order.findMany({
      where: whereClause,
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, name: true, email: true } },
        invitation: { select: { id: true, slug: true, groomName: true, brideName: true, isActive: true } },
      },
    });

    return res.json(orders);
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}

/**
 * PUT /api/payments/orders/:id/approve-manual
 * Admin menyetujui transaksi transfer bank manual
 */
export async function approveManualPayment(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Hanya Admin yang dapat menyetujui pembayaran.' });
    }

    const id = req.params.id as string;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { invitation: true },
    });

    if (!order) {
      return res.status(404).json({ error: 'Order tidak ditemukan.' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: {
        status: 'PAID',
        paidAt: new Date(),
      },
    });

    // Otomatis aktifkan undangan jika terhubung
    if (order.invitationId) {
      const pkgInfo = PACKAGE_PRICING[order.packageType] || { durationMonths: 6 };
      await prisma.invitation.update({
        where: { id: order.invitationId },
        data: {
          isActive: true,
          packageType: order.packageType,
          expiresAt: calculateExpiry(pkgInfo.durationMonths),
        },
      });
    }

    return res.json({ message: 'Pembayaran berhasil disetujui & undangan diaktifkan.', order: updatedOrder });
  } catch (error: any) {
    return res.status(500).json({ error: sanitizeError(error) });
  }
}
