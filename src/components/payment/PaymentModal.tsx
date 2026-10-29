import React, { useState, useEffect } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import {
  X,
  Check,
  CreditCard,
  Building2,
  Upload,
  Loader2,
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Copy,
  CheckCircle2,
  AlertTriangle,
  Zap,
} from 'lucide-react';

declare global {
  interface Window {
    snap?: any;
  }
}

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  invitationId?: string;
  invitationSlug?: string;
  currentPackage?: string;
  onSuccess?: () => void;
}

const PACKAGES = [
  {
    id: 'basic',
    name: 'Paket Basic',
    price: 49000,
    duration: 'Aktif 3 Bulan',
    features: ['1 Pilihan Tema Elegan', 'RSVP & Ucapan Tamu', 'Navigasi Peta Lokasi', 'Kuota 100 Tamu Undangan'],
    recommended: false,
    color: 'border-slate-700 bg-slate-900',
  },
  {
    id: 'premium',
    name: 'Paket Premium',
    price: 99000,
    duration: 'Aktif 6 Bulan',
    features: [
      'Semua Pilihan Tema Presets',
      'Amplop Digital & QRIS Bank',
      'Galeri Foto & Video Prewedding',
      'Cerita Cinta (Love Story)',
      'Background Musik Bebas Pilih',
      'Kuota 500 Tamu Undangan',
    ],
    recommended: true,
    color: 'border-amber-500/50 bg-amber-500/10 shadow-amber-500/10',
  },
  {
    id: 'vip',
    name: 'Paket VIP Sultan',
    price: 199000,
    duration: 'Aktif 12 Bulan (1 Tahun)',
    features: [
      'Semua Fitur Premium',
      'WhatsApp Generator Unlimited',
      'Prioritas Dukungan Teknis 24/7',
      'Live Streaming YouTube Embed',
      'Bebas Custom Lagu Musik Sendiri',
      'Tanpa Watermark Platform',
    ],
    recommended: false,
    color: 'border-purple-500/50 bg-purple-500/10',
  },
];

export function PaymentModal({
  isOpen,
  onClose,
  invitationId,
  invitationSlug,
  currentPackage = 'basic',
  onSuccess,
}: PaymentModalProps) {
  const { showToast } = useToast();

  const [selectedPackage, setSelectedPackage] = useState<string>(currentPackage === 'basic' ? 'premium' : currentPackage);
  const [paymentMethod, setPaymentMethod] = useState<'midtrans' | 'manual'>('midtrans');
  const [paymentsEnabled, setPaymentsEnabled] = useState<boolean>(true);
  const [clientKey, setClientKey] = useState<string>('');
  const [isProduction, setIsProduction] = useState<boolean>(false);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  // Manual Transfer States
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreview, setProofPreview] = useState<string>('');
  const [copiedBank, setCopiedBank] = useState<string | null>(null);

  // Load config & load Midtrans Snap JS Script
  useEffect(() => {
    if (!isOpen) return;

    api
      .get('/payments/config')
      .then((res) => {
        const { clientKey: key, isProduction: prod, paymentsEnabled: enabled } = res.data;
        setClientKey(key);
        setIsProduction(prod);
        if (typeof enabled === 'boolean') {
          setPaymentsEnabled(enabled);
        }

        // Load Midtrans Snap JS jika belum ada
        const scriptId = 'midtrans-snap-script';
        if (!document.getElementById(scriptId) && key) {
          const script = document.createElement('script');
          script.id = scriptId;
          script.src = prod
            ? 'https://app.midtrans.com/snap/snap.js'
            : 'https://app.sandbox.midtrans.com/snap/snap.js';
          script.setAttribute('data-client-key', key);
          script.async = true;
          document.body.appendChild(script);
        }
      })
      .catch((err) => console.error('Gagal mengambil konfigurasi payment:', err));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleCopyText = (text: string, bankId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBank(bankId);
    showToast(`Nomor rekening ${bankId} disalin ke clipboard!`, 'success');
    setTimeout(() => setCopiedBank(null), 2500);
  };

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFile(file);
      setProofPreview(URL.createObjectURL(file));
    }
  };

  // Aktivasi Instan Bypass (Mode Pengembang)
  const handleBypassActivation = async () => {
    setIsProcessing(true);
    try {
      const res = await api.post('/payments/bypass-activate', {
        invitationId,
        packageType: selectedPackage,
      });

      showToast(res.data.message || 'Undangan berhasil diaktifkan secara instan (Mode Dev)!', 'success');
      onSuccess?.();
      onClose();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal bypass aktivasi.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Submit Pembayaran Otomatis Midtrans
  const handleMidtransCheckout = async () => {
    setIsProcessing(true);
    try {
      const res = await api.post('/payments/checkout', {
        packageType: selectedPackage,
        invitationId,
      });

      const { snapToken, snapRedirectUrl, isMock } = res.data;

      // Jika ada window.snap dan bukan mock token
      if (window.snap && snapToken && !isMock) {
        window.snap.pay(snapToken, {
          onSuccess: (result: any) => {
            showToast('Pembayaran berhasil! Undangan Anda telah aktif.', 'success');
            onSuccess?.();
            onClose();
          },
          onPending: (result: any) => {
            showToast('Menunggu pembayaran diselesaikan.', 'info');
            onSuccess?.();
            onClose();
          },
          onError: (result: any) => {
            showToast('Pembayaran gagal atau dibatalkan.', 'error');
          },
          onClose: () => {
            showToast('Sesi pembayaran ditutup.', 'info');
          },
        });
      } else if (snapRedirectUrl) {
        // Fallback: Buka halaman Snap redirect jika popup script tidak memicu
        window.open(snapRedirectUrl, '_blank');
        showToast('Membuka halaman pembayaran di tab baru...', 'info');
        onSuccess?.();
        onClose();
      } else {
        showToast('Pesanan berhasil dibuat! Menunggu verifikasi sistem.', 'success');
        onSuccess?.();
        onClose();
      }
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal memproses pembayaran.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  // Submit Pembayaran Manual
  const handleManualCheckout = async () => {
    if (!proofFile) {
      showToast('Harap pilih foto bukti transfer terlebih dahulu.', 'error');
      return;
    }

    setIsProcessing(true);
    try {
      // 1. Upload Bukti Transfer
      const formData = new FormData();
      formData.append('file', proofFile);
      formData.append('category', 'payments');

      const uploadRes = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const proofImageUrl = uploadRes.data.url;

      // 2. Buat Order Manual
      await api.post('/payments/manual', {
        packageType: selectedPackage,
        invitationId,
        proofImageUrl,
      });

      showToast('Bukti pembayaran berhasil dikirim! Admin akan segera memverifikasi.', 'success');
      onSuccess?.();
      onClose();
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal mengirim bukti pembayaran.', 'error');
    } finally {
      setIsProcessing(false);
    }
  };

  const selectedPkgData = PACKAGES.find((p) => p.id === selectedPackage) || PACKAGES[1];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-3 sm:p-5 overflow-y-auto">
      <div className="w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800 bg-slate-950/40">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h2 className="text-lg sm:text-xl font-bold font-serif text-white">
                Pilih Paket &amp; Aktivasi Undangan
              </h2>
            </div>
            {invitationSlug && (
              <p className="text-xs text-slate-400">
                Aktivasi untuk undangan: <span className="text-amber-400 font-mono">/{invitationSlug}</span>
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Developer / Testing Mode Banner */}
        {!paymentsEnabled && (
          <div className="px-6 py-3 bg-amber-500/15 border-b border-amber-500/30 flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div className="text-xs">
              <span className="font-bold text-amber-400">Mode Pengembang (Dev Testing) Aktif: </span>
              <span className="text-slate-300">
                Sistem pembayaran saat ini dinonaktifkan oleh developer. Anda dapat mengaktifkan undangan langsung secara gratis tanpa membayar.
              </span>
            </div>
          </div>
        )}

        <div className="p-5 sm:p-6 space-y-6">
          {/* Step 1: Pilihan Paket */}
          <div className="space-y-3">
            <h3 className="text-xs uppercase font-mono tracking-wider text-slate-400">
              1. Pilih Paket Layanan
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {PACKAGES.map((pkg) => {
                const isSelected = selectedPackage === pkg.id;
                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPackage(pkg.id)}
                    className={`relative p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                      isSelected
                        ? 'border-amber-400 bg-amber-500/10 shadow-lg shadow-amber-500/10'
                        : `${pkg.color} hover:border-slate-600`
                    }`}
                  >
                    {pkg.recommended && (
                      <span className="absolute -top-2.5 right-3 px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500 text-slate-950 uppercase tracking-wider">
                        Terpopuler
                      </span>
                    )}

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-white text-sm">{pkg.name}</h4>
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            isSelected ? 'border-amber-400 bg-amber-400 text-slate-950' : 'border-slate-600'
                          }`}
                        >
                          {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </div>

                      <div className="space-y-0.5">
                        <div className="text-xl font-bold font-mono text-white">
                          Rp {pkg.price.toLocaleString('id-ID')}
                        </div>
                        <div className="text-[10px] text-amber-400/80 font-medium">{pkg.duration}</div>
                      </div>

                      <ul className="pt-2 space-y-1.5 border-t border-white/5">
                        {pkg.features.map((feat, i) => (
                          <li key={i} className="text-[11px] text-slate-300 flex items-start gap-1.5">
                            <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Metode Pembayaran (Hanya tampil jika fitur pembayaran aktif) */}
          {paymentsEnabled ? (
            <div className="space-y-3 pt-2">
              <h3 className="text-xs uppercase font-mono tracking-wider text-slate-400">
                2. Metode Pembayaran
              </h3>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('midtrans')}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 transition ${
                    paymentMethod === 'midtrans'
                      ? 'border-amber-400 bg-amber-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white">Otomatis / Instant (Midtrans)</p>
                    <p className="text-[10px] text-slate-400">QRIS, GoPay, ShopeePay, Virtual Account</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('manual')}
                  className={`p-3.5 rounded-2xl border flex items-center gap-3 transition ${
                    paymentMethod === 'manual'
                      ? 'border-amber-400 bg-amber-500/10 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400 shrink-0">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs font-bold text-white">Transfer Bank Manual</p>
                    <p className="text-[10px] text-slate-400">Upload bukti transfer ke admin</p>
                  </div>
                </button>
              </div>

              {/* Konten Tab Manual Transfer */}
              {paymentMethod === 'manual' && (
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4 mt-3">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-slate-300">
                      Silakan transfer sebesar{' '}
                      <span className="text-amber-400 font-bold font-mono">
                        Rp {selectedPkgData.price.toLocaleString('id-ID')}
                      </span>{' '}
                      ke salah satu rekening berikut:
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* BCA */}
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-slate-400 font-mono">BCA (Bank Central Asia)</p>
                          <p className="text-sm font-bold font-mono text-white">8735 0912 34</p>
                          <p className="text-[10px] text-slate-400">a.n. PT NikahLink Digital Solusi</p>
                        </div>
                        <button
                          onClick={() => handleCopyText('8735091234', 'BCA')}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                          title="Salin No. Rekening"
                        >
                          {copiedBank === 'BCA' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Mandiri */}
                      <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] text-slate-400 font-mono">Bank Mandiri</p>
                          <p className="text-sm font-bold font-mono text-white">137 00 1928 3746</p>
                          <p className="text-[10px] text-slate-400">a.n. PT NikahLink Digital Solusi</p>
                        </div>
                        <button
                          onClick={() => handleCopyText('1370019283746', 'Mandiri')}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
                          title="Salin No. Rekening"
                        >
                          {copiedBank === 'Mandiri' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Upload Bukti Bayar */}
                  <div className="space-y-2 border-t border-slate-800 pt-3">
                    <label className="block text-xs font-semibold text-slate-300">
                      Unggah Foto Bukti Transfer (Struk / Screenshot m-Banking)
                    </label>
                    <div className="flex items-center gap-3">
                      <label className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 border border-dashed border-slate-700 text-xs font-semibold text-slate-300 hover:border-amber-400 cursor-pointer transition">
                        <Upload className="w-4 h-4 text-amber-400" />
                        <span>{proofFile ? 'Ganti File Bukti' : 'Pilih File Gambar'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleProofChange}
                        />
                      </label>
                      {proofPreview && (
                        <div className="flex items-center gap-2">
                          <img
                            src={proofPreview}
                            alt="Bukti Transfer"
                            className="w-10 h-10 object-cover rounded-lg border border-slate-700"
                          />
                          <span className="text-xs text-emerald-400 font-medium">File siap diunggah</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-center space-y-2">
              <Zap className="w-6 h-6 text-amber-400 mx-auto" />
              <h4 className="text-sm font-bold text-white">Aktivasi Instan Tanpa Pembayaran</h4>
              <p className="text-xs text-slate-400 max-w-md mx-auto">
                Karena fitur pembayaran sedang dinonaktifkan dalam mode developer, Anda dapat langsung mengaktifkan undangan dengan paket yang dipilih.
              </p>
            </div>
          )}
        </div>

        {/* Footer Checkout Button */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="text-xs text-slate-400">Total Biaya:</p>
            <p className="text-xl sm:text-2xl font-bold font-mono text-amber-400">
              {paymentsEnabled ? `Rp ${selectedPkgData.price.toLocaleString('id-ID')}` : 'Rp 0 (Dev Mode)'}
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-5 py-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-400 hover:text-white transition"
            >
              Batal
            </button>

            {!paymentsEnabled ? (
              <button
                type="button"
                disabled={isProcessing}
                onClick={handleBypassActivation}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold hover:from-emerald-400 hover:to-teal-400 shadow-lg shadow-emerald-500/20 disabled:opacity-50 transition"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengaktifkan...</span>
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 fill-current" />
                    <span>Aktivasi Instan Gratis (Bypass Mode)</span>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                disabled={isProcessing}
                onClick={paymentMethod === 'midtrans' ? handleMidtransCheckout : handleManualCheckout}
                className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : paymentMethod === 'midtrans' ? (
                  <>
                    <ShieldCheck className="w-4 h-4" />
                    <span>Bayar Sekarang (Snap)</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Kirim Bukti Pembayaran</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
