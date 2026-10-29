import axios from 'axios';
import crypto from 'crypto';

export interface CreateTransactionParams {
  orderNumber: string;
  amount: number;
  packageType: string;
  customerName: string;
  customerEmail: string;
}

export interface SnapTransactionResult {
  token: string;
  redirectUrl: string;
  isMock?: boolean;
}

const SERVER_KEY = process.env.MIDTRANS_SERVER_KEY || '';
const CLIENT_KEY = process.env.MIDTRANS_CLIENT_KEY || '';
const IS_PRODUCTION = process.env.MIDTRANS_IS_PRODUCTION === 'true';

const BASE_URL = IS_PRODUCTION
  ? 'https://app.midtrans.com/snap/v1/transactions'
  : 'https://app.sandbox.midtrans.com/snap/v1/transactions';

/**
 * Buat transaksi Snap Midtrans untuk paket undangan
 */
export async function createSnapTransaction(
  params: CreateTransactionParams
): Promise<SnapTransactionResult> {
  // Jika MIDTRANS_SERVER_KEY belum diisi, sediakan mock token untuk dev preview
  if (!SERVER_KEY) {
    console.warn(
      '⚠️ [Midtrans Service] MIDTRANS_SERVER_KEY belum dikonfigurasi. Menggunakan sandbox simulated token.'
    );
    const mockToken = `mock-snap-${Date.now()}-${params.orderNumber}`;
    return {
      token: mockToken,
      redirectUrl: `https://app.sandbox.midtrans.com/snap/v2/vtweb/${mockToken}`,
      isMock: true,
    };
  }

  const authString = Buffer.from(`${SERVER_KEY}:`).toString('base64');

  const payload = {
    transaction_details: {
      order_id: params.orderNumber,
      gross_amount: Math.round(params.amount),
    },
    customer_details: {
      first_name: params.customerName,
      email: params.customerEmail,
    },
    item_details: [
      {
        id: `PKG-${params.packageType.toUpperCase()}`,
        price: Math.round(params.amount),
        quantity: 1,
        name: `NikahLink Paket ${params.packageType.toUpperCase()}`,
      },
    ],
  };

  try {
    const response = await axios.post(BASE_URL, payload, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Basic ${authString}`,
      },
    });

    return {
      token: response.data.token,
      redirectUrl: response.data.redirect_url,
    };
  } catch (error: any) {
    const errData = error.response?.data || error.message;
    console.error('Midtrans Snap Error:', errData);
    throw new Error(`Midtrans API Error: ${JSON.stringify(errData)}`);
  }
}

/**
 * Verifikasi signature key webhook dari Midtrans
 * Formula Midtrans: SHA512(order_id + status_code + gross_amount + ServerKey)
 */
export function verifyMidtransSignature(
  orderId: string,
  statusCode: string,
  grossAmount: string,
  signatureKey: string
): boolean {
  if (!SERVER_KEY) {
    // Mode dev/mock
    return true;
  }

  const rawString = `${orderId}${statusCode}${grossAmount}${SERVER_KEY}`;
  const calculatedSignature = crypto.createHash('sha512').update(rawString).digest('hex');

  return calculatedSignature === signatureKey;
}

export function getClientKey(): string {
  return CLIENT_KEY;
}

export function isMidtransProduction(): boolean {
  return IS_PRODUCTION;
}
