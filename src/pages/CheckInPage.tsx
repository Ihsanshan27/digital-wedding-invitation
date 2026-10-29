import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BrowserMultiFormatReader } from '@zxing/browser';
import { api } from '@/lib/api';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import {
  QrCode,
  Users,
  CheckCircle2,
  Clock,
  Search,
  ExternalLink,
  Volume2,
  VolumeX,
  RefreshCw,
  Camera,
  CameraOff,
  Sparkles,
  Check,
  X,
  Loader2,
  ScanLine,
} from 'lucide-react';

interface GuestData {
  id: string;
  name: string;
  phoneNumber?: string;
  slugToken?: string;
  paxAllocated: number;
  hasAttended: boolean;
  attendedAt?: string;
}

function CheckInContent() {
  const { slug } = useParams<{ slug: string }>();
  const { showToast } = useToast();

  const [invitation, setInvitation] = useState<any>(null);
  const [guests, setGuests] = useState<GuestData[]>([]);
  const [stats, setStats] = useState({
    totalGuests: 0,
    attendedCount: 0,
    unattendedCount: 0,
    totalPaxAttended: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [searchFilter, setSearchFilter] = useState('');
  const [manualCodeInput, setManualCodeInput] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Camera Live Scanner State
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const readerRef = useRef<BrowserMultiFormatReader | null>(null);
  const scanRafRef = useRef<number | null>(null);
  const lastDecodeRef = useRef(0);
  const lastScannedCodeRef = useRef<string | null>(null);
  const onScanSuccessRef = useRef<((text: string) => void) | null>(null);

  // Pop-up Hasil Scan
  const [lastScanResult, setLastScanResult] = useState<{
    success: boolean;
    alreadyAttended?: boolean;
    guest?: GuestData;
    message: string;
  } | null>(null);

  // Audio Beep
  const playBeep = (isSuccess: boolean) => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (isSuccess) {
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.2);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
      } else {
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.setValueAtTime(200, ctx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.4, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
        osc.start();
        osc.stop(ctx.currentTime + 0.3);
      }
    } catch (e) {}
  };

  const pauseScan = useCallback(() => {
    if (scanRafRef.current !== null) {
      cancelAnimationFrame(scanRafRef.current);
      scanRafRef.current = null;
    }
  }, []);

  const scanFrame = useCallback(() => {
    const video = videoRef.current;
    const reader = readerRef.current;
    if (!isCameraActive || !video || !reader) return;

    // throttle agar tidak mendekode setiap frame (hemat CPU)
    const now = Date.now();
    if (now - lastDecodeRef.current < 250) {
      scanRafRef.current = requestAnimationFrame(scanFrame);
      return;
    }
    lastDecodeRef.current = now;

    try {
      // HTMLVisualMediaElement mencakup HTMLVideoElement, jadi video bisa diterima langsung
      const result = reader.decode(video);
      if (result?.getText()) {
        onScanSuccessRef.current?.(result.getText());
        return;
      }
    } catch {
      // QR belum ketemu di frame ini, lanjutkan skan
    }

    scanRafRef.current = requestAnimationFrame(scanFrame);
  }, [isCameraActive]);

  const resumeScan = useCallback(() => {
    if (!isCameraActive || scanRafRef.current !== null) return;
    scanRafRef.current = requestAnimationFrame(scanFrame);
  }, [isCameraActive, scanFrame]);

  // Callback saat QR Code berhasil terdeteksi dari kamera
  const onScanSuccess = useCallback((decodedText: string) => {
    if (isVerifying) return;
    // hindari scan ganda kode yang sama dalam jeda 2 detik
    if (decodedText === lastScannedCodeRef.current) return;
    lastScannedCodeRef.current = decodedText;
    setTimeout(() => {
      lastScannedCodeRef.current = null;
    }, 2000);
    // jeda pemindaian saat hasil verifikasi ditampilkan
    pauseScan();
    handleVerifyCode(decodedText);
  }, [isVerifying, pauseScan]);

  useEffect(() => {
    onScanSuccessRef.current = onScanSuccess;
  }, [onScanSuccess]);

  const loadCheckInData = async () => {
    if (!slug) return;
    setIsLoading(true);
    try {
      const res = await api.get(`/guests/check-in-data/${slug}`);
      setInvitation(res.data.invitation);
      setGuests(res.data.guests);
      setStats(res.data.stats);
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal memuat data check-in.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCheckInData();
  }, [slug]);

  // Submit scan / input token QR
  const handleVerifyCode = async (codeToVerify: string) => {
    if (!codeToVerify.trim() || !slug || isVerifying) return;

    setIsVerifying(true);
    try {
      const res = await api.post('/guests/verify-qr', {
        slug,
        code: codeToVerify.trim(),
      });

      const data = res.data;
      setLastScanResult(data);
      playBeep(data.success);

      if (data.success) {
        showToast(data.message, 'success');
        setGuests((prev) =>
          prev.map((g) => (g.id === data.guest.id ? { ...g, hasAttended: true, attendedAt: new Date().toISOString() } : g))
        );
        setStats((prev) => ({
          ...prev,
          attendedCount: prev.attendedCount + 1,
          unattendedCount: Math.max(0, prev.unattendedCount - 1),
          totalPaxAttended: prev.totalPaxAttended + (data.guest.paxAllocated || 1),
        }));
      } else {
        showToast(data.message, 'info');
      }

      setManualCodeInput('');
    } catch (err: any) {
      playBeep(false);
      setLastScanResult({
        success: false,
        message: err.response?.data?.message || 'Kode QR tidak valid atau terjadi error.',
      });
      showToast(err.response?.data?.message || 'Kode QR tidak dikenali.', 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  // Start Camera Function (QR scanner via @zxing/browser + video element)
  const startCamera = async () => {
    setCameraError(null);
    pauseScan();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 640 }, height: { ideal: 480 } },
      });
      const video = videoRef.current;
      if (!video) throw new Error('Video elemen tidak ditemukan');
      video.srcObject = stream;
      await video.play();

      const reader = new BrowserMultiFormatReader();
      readerRef.current = reader;

      setIsCameraActive(true);
      scanRafRef.current = requestAnimationFrame(scanFrame);
    } catch (err: any) {
      console.error('Camera error:', err);
      setCameraError('Izin akses kamera ditolak atau kamera tidak ditemukan.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    pauseScan();
    const reader = readerRef.current;
    if (reader) {
      readerRef.current = null;
    }
    const video = videoRef.current;
    if (video) {
      const stream = video.srcObject as MediaStream | null;
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      video.srcObject = null;
    }
    setIsCameraActive(false);
  };

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleToggleAttendance = async (guest: GuestData) => {
    try {
      const res = await api.put(`/guests/${guest.id}/toggle-attendance`);
      const updated = res.data;
      setGuests((prev) => prev.map((g) => (g.id === guest.id ? updated : g)));
      showToast(
        `Status ${guest.name} diubah menjadi ${updated.hasAttended ? 'HADIR' : 'BELUM HADIR'}.`,
        'success'
      );
      loadCheckInData();
    } catch (err: any) {
      showToast('Gagal mengubah status kehadiran.', 'error');
    }
  };

  const filteredGuests = guests.filter((g) =>
    g.name.toLowerCase().includes(searchFilter.toLowerCase()) ||
    (g.slugToken && g.slugToken.toLowerCase().includes(searchFilter.toLowerCase()))
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-5">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold font-serif text-white tracking-tight">
                Meja Penerima Tamu (Buku Tamu Digital)
              </h1>
              <p className="text-xs text-slate-400">
                Pernikahan {invitation?.groomName} &amp; {invitation?.brideName} (/{slug})
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled((v) => !v)}
            className={`p-2.5 rounded-xl border transition ${
              soundEnabled
                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title={soundEnabled ? 'Suara Beep Aktif' : 'Suara Muted'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={loadCheckInData}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to={`/${slug}`}
            target="_blank"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white flex items-center gap-1.5 transition"
          >
            <ExternalLink className="w-3.5 h-3.5 text-amber-400" />
            <span>Lihat Undangan</span>
          </Link>
        </div>
      </div>

      {/* Stats Counter Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold">
            Total Tamu Terdaftar
          </span>
          <p className="text-2xl font-bold font-mono text-white">{stats.totalGuests}</p>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 font-bold">
            Sudah Hadir
          </span>
          <p className="text-2xl font-bold font-mono text-emerald-300">{stats.attendedCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-yellow-400 font-bold">
            Belum Hadir
          </span>
          <p className="text-2xl font-bold font-mono text-yellow-300">{stats.unattendedCount}</p>
        </div>
        <div className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/30 space-y-1">
          <span className="text-[10px] uppercase font-mono tracking-wider text-purple-400 font-bold">
            Total Pax Masuk
          </span>
          <p className="text-2xl font-bold font-mono text-purple-300">{stats.totalPaxAttended} Pax</p>
        </div>
      </div>

      {/* Scanner & Manual Input Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Input / Scanner Area */}
        <div className="lg:col-span-1 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-5 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5 text-amber-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Scanner Kamera &amp; Input
              </h2>
            </div>
            <button
              onClick={isCameraActive ? stopCamera : startCamera}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
                isCameraActive
                  ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500 hover:text-white'
                  : 'bg-emerald-500 text-slate-950 hover:bg-emerald-400 shadow-md'
              }`}
            >
              {isCameraActive ? (
                <>
                  <CameraOff className="w-3.5 h-3.5" />
                  <span>Tutup Kamera</span>
                </>
              ) : (
                <>
                  <Camera className="w-3.5 h-3.5" />
                  <span>Buka Kamera HP</span>
                </>
              )}
            </button>
          </div>

          {/* Video Viewfinder Scanner */}
          <div
            className={`relative aspect-square w-full rounded-2xl overflow-hidden bg-black border-2 ${
              isCameraActive
                ? 'border-amber-400 shadow-inner'
                : 'border-dashed border-slate-700 bg-slate-950/60 flex-col items-center justify-center p-4 text-center cursor-pointer hover:border-amber-400 transition space-y-2'
            }`}
            onClick={!isCameraActive ? startCamera : undefined}
          >
            {/* Video selalu terpasang ke ref (walau disembunyikan) agar srcObject bisa di-set langsung */}
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${!isCameraActive ? 'hidden' : ''}`}
            />

            {!isCameraActive ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center space-y-2 bg-black/40">
                <div className="p-3 rounded-full bg-slate-800 text-amber-400">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">Klik untuk Menyalakan Kamera</p>
                  <p className="text-[10px] text-slate-400">
                    Scan QR Code tamu langsung dari kamera laptop / HP
                  </p>
                </div>
              </div>
            ) : (
              // Viewfinder Target Overlay
              <div className="absolute inset-0 border-2 border-amber-400/40 m-8 rounded-2xl pointer-events-none flex flex-col items-center justify-between p-3">
                <div className="w-full flex justify-between">
                  <div className="w-5 h-5 border-t-2 border-l-2 border-amber-400" />
                  <div className="w-5 h-5 border-t-2 border-r-2 border-amber-400" />
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 text-[10px] text-amber-300 font-mono animate-pulse">
                  <ScanLine className="w-3 h-3" />
                  <span>Arahkan ke QR Code Tamu</span>
                </div>
                <div className="w-full flex justify-between">
                  <div className="w-5 h-5 border-b-2 border-l-2 border-amber-400" />
                  <div className="w-5 h-5 border-b-2 border-r-2 border-amber-400" />
                </div>
              </div>
            )}
          </div>

          {cameraError && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
              {cameraError}
            </div>
          )}

          {/* Form Input Kode Tamu / Barcode Gun */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleVerifyCode(manualCodeInput);
            }}
            className="space-y-3 border-t border-slate-800 pt-3"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5">
                Barcode Scanner / Ketik Kode Manual
              </label>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Ketik kode (misal: QR-BUDI-SANTOSO)..."
                  value={manualCodeInput}
                  onChange={(e) => setManualCodeInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs font-mono text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isVerifying || !manualCodeInput.trim()}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 text-xs font-bold hover:from-amber-400 hover:to-yellow-400 flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 transition"
            >
              {isVerifying ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memverifikasi...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Check-In Tamu</span>
                </>
              )}
            </button>
          </form>

          {/* Hasil Scan Card Pop-up */}
          {lastScanResult && (
            <div
              className={`p-4 rounded-2xl border transition-all animate-in fade-in space-y-2 ${
                lastScanResult.success
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                  : lastScanResult.alreadyAttended
                  ? 'bg-yellow-500/15 border-yellow-500/40 text-yellow-200'
                  : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase font-mono tracking-wider">
                  {lastScanResult.success
                    ? 'Check-In Sukses!'
                    : lastScanResult.alreadyAttended
                    ? 'Peringatan Check-In'
                    : 'Gagal Verifikasi'}
                </span>
                <button
                  onClick={() => {
                    setLastScanResult(null);
                    if (isCameraActive) resumeScan();
                  }}
                  className="text-xs opacity-70 hover:opacity-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              {lastScanResult.guest && (
                <div>
                  <h3 className="text-base font-bold text-white">{lastScanResult.guest.name}</h3>
                  <p className="text-xs opacity-80">Jatah Tamu: {lastScanResult.guest.paxAllocated} Orang</p>
                </div>
              )}

              <p className="text-xs leading-relaxed">{lastScanResult.message}</p>
            </div>
          )}
        </div>

        {/* Right: Guest Attendance Table & Manual Search */}
        <div className="lg:col-span-2 p-5 rounded-3xl bg-slate-900 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h2 className="text-base font-bold text-white">Daftar Tamu &amp; Kehadiran</h2>
              <p className="text-xs text-slate-400">Cari nama tamu yang tidak membawa kode QR untuk check-in manual</p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama atau kode tamu..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950/60 max-h-[500px]">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 sticky top-0 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Nama Tamu</th>
                  <th className="px-4 py-3">Kode Tiket</th>
                  <th className="px-4 py-3 text-center">Pax</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-sans">
                {filteredGuests.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-500">
                      Tidak ada data tamu yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredGuests.map((guest) => (
                    <tr key={guest.id} className="hover:bg-slate-800/40 transition">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-white">{guest.name}</p>
                        {guest.attendedAt && (
                          <p className="text-[10px] text-emerald-400 font-mono">
                            Hadir: {new Date(guest.attendedAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })} WIB
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-mono text-amber-400">{guest.slugToken || '-'}</td>
                      <td className="px-4 py-3 text-center font-mono font-bold text-slate-300">
                        {guest.paxAllocated}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            guest.hasAttended
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}
                        >
                          {guest.hasAttended ? (
                            <>
                              <Check className="w-3 h-3 stroke-[3]" />
                              <span>Hadir</span>
                            </>
                          ) : (
                            <span>Belum</span>
                          )}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleToggleAttendance(guest)}
                          className={`px-3 py-1.5 rounded-xl text-[10px] font-bold transition ${
                            guest.hasAttended
                              ? 'bg-slate-800 text-slate-400 hover:text-white'
                              : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500 hover:text-slate-950'
                          }`}
                        >
                          {guest.hasAttended ? 'Batal Hadir' : 'Check-In Manual'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckInPage() {
  return (
    <ToastProvider>
      <CheckInContent />
    </ToastProvider>
  );
}
