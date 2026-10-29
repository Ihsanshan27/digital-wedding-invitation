'use client';

import { RefreshCw, AlertTriangle } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 text-center space-y-6">
        <div className="p-4 rounded-full bg-rose-500/20 text-rose-400">
          <AlertTriangle className="w-12 h-12" />
        </div>
        <div className="space-y-2 max-w-md">
          <h2 className="text-2xl font-bold font-serif text-rose-300">Global Error</h2>
          <p className="text-xs text-slate-400">
            {error?.message || 'Terjadi kesalahan sistem.'}
          </p>
        </div>
        <button
          onClick={() => reset()}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 text-slate-950 font-bold text-xs hover:bg-amber-400 transition"
        >
          <RefreshCw className="w-4 h-4" />
          Coba Lagi
        </button>
      </body>
    </html>
  );
}
