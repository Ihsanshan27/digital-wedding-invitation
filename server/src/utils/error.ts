const isDev = process.env.NODE_ENV === 'development';

/**
 * Sanitasi error message sebelum dikirim ke client.
 * Di development, kirim pesan asli agar mudah di-debug.
 * Di production, kirim pesan generik agar tidak bocorkan informasi internal.
 */
export function sanitizeError(error: unknown): string {
  if (isDev) {
    if (error instanceof Error) {
      return error.message;
    }
    return String(error);
  }
  return 'Terjadi kesalahan internal pada server.';
}
