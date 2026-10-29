import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ToastProvider, useToast } from '@/components/ui/Toast';
import { useAuth } from '@/lib/authContext';
import { api } from '@/lib/api';
import {
  CreditCard,
  DollarSign,
  CheckCircle,
  Clock,
  AlertCircle,
  Search,
  ExternalLink,
  ChevronLeft,
  RefreshCw,
  Eye,
  Check,
  X,
  Building2,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
  Loader2,
  Terminal,
  Power,
  Zap,
} from 'lucide-react';

interface OrderItem {
  id: string;
  orderNumber: string;
  packageType: string;
  amount: number;
  status: 'PENDING' | 'PAID' | 'EXPIRED' | 'FAILED' | 'CANCELLED';
  paymentChannel: 'MIDTRANS_SNAP' | 'MANUAL_TRANSFER' | 'DEV_BYPASS';
  paymentType?: string;
  proofImageUrl?: string;
  paidAt?: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
    email: string;
  };
  invitation?: {
    id: string;
    slug: string;
    groomName: string;
    brideName: string;
    isActive: boolean;
  };
}

function OrdersPageContent() {
  const { showToast } = useToast();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Developer Feature Toggle
  const [paymentsEnabled, setPaymentsEnabled] = useState(true);
  const [togglingFeature, setTogglingFeature] = useState(false);

  // Preview Bukti Transfer Modal
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null);
  const [approvingOrderId, setApprovingOrderId] = useState<string | null>(null);

  // Auth Guard
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/login?callbackUrl=/admin/orders');
      } else if (user.role !== 'admin') {
        navigate('/client-portal');
      }
    }
  }, [user, authLoading, navigate]);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const [resOrders, resConfig] = await Promise.all([
        api.get('/payments/orders'),
        api.get('/payments/config'),
      ]);
      setOrders(resOrders.data);
      if (typeof resConfig.data.paymentsEnabled === 'boolean') {
        setPaymentsEnabled(resConfig.data.paymentsEnabled);
      }
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal memuat data transaksi.', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === 'admin') {
      fetchOrders();
    }
  }, [user]);

  // Toggle Fitur Pembayaran (Developer Only)
  const handleTogglePaymentFeature = async () => {
    setTogglingFeature(true);
    try {
      const res = await api.put('/payments/toggle-feature');
      setPaymentsEnabled(res.data.paymentsEnabled);
      showToast(res.data.message, 'success');
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal mengubah status pembayaran.', 'error');
    } finally {
      setTogglingFeature(false);
    }
  };

  // Handle Approve Pembayaran Manual
  const handleApprovePayment = async (orderId: string, orderNumber: string) => {
    if (!confirm(`Konfirmasi setujui pembayaran untuk pesanan ${orderNumber}?`)) return;

    setApprovingOrderId(orderId);
    try {
      await api.put(`/payments/orders/${orderId}/approve-manual`);
      showToast(`Pesanan ${orderNumber} berhasil disetujui & undangan diaktifkan!`, 'success');

      // Update state lokal
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'PAID', paidAt: new Date().toISOString() } : o))
      );
      if (selectedProofUrl) setSelectedProofUrl(null);
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal menyetujui pembayaran.', 'error');
    } finally {
      setApprovingOrderId(null);
    }
  };

  // Metrik Finansial
  const totalRevenue = orders
    .filter((o) => o.status === 'PAID')
    .reduce((acc, curr) => acc + curr.amount, 0);

  const totalPaidCount = orders.filter((o) => o.status === 'PAID').length;
  const totalPendingCount = orders.filter((o) => o.status === 'PENDING').length;
  const manualNeedApprovalCount = orders.filter(
    (o) => o.status === 'PENDING' && o.paymentChannel === 'MANUAL_TRANSFER'
  ).length;

  // Filter Data
  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (o.invitation && o.invitation.slug.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus = statusFilter === 'ALL' || o.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 sm:p-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800 pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-amber-400" />
            <h1 className="text-2xl sm:text-3xl font-bold font-serif text-white tracking-tight">
              Laporan Keuangan &amp; Transaksi
            </h1>
          </div>
          <p className="text-xs text-slate-400">
            Monitoring pembayaran paket klien, integrasi Midtrans Snap &amp; approval transfer bank
          </p>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={fetchOrders}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
          <Link
            to="/admin"
            className="px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-700 flex items-center gap-2 transition"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Dashboard</span>
          </Link>
        </div>
      </div>

      {/* DEVELOPER FEATURE TOGGLE BAR */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/20 border border-amber-500/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xl">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-white">Developer Testing &amp; Debugging Control</h3>
              <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono">
                Developer Only
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-xl">
              Gunakan switch ini untuk mengaktifkan atau menonaktifkan gerbang pembayaran. Saat dinonaktifkan, klien dapat langsung mengaktifkan undangan tanpa memungut biaya untuk mempercepat proses testing / demo.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <p className="text-xs font-bold text-white">
              Status:{' '}
              <span className={paymentsEnabled ? 'text-emerald-400' : 'text-amber-400'}>
                {paymentsEnabled ? 'AKTIF (Live Payment)' : 'NONAKTIF (Dev Bypass)'}
              </span>
            </p>
            <p className="text-[10px] text-slate-400">
              {paymentsEnabled ? 'Midtrans & Transfer Bank siap' : 'Bypass instan gratis aktif'}
            </p>
          </div>

          <button
            onClick={handleTogglePaymentFeature}
            disabled={togglingFeature}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition shadow-lg ${
              paymentsEnabled
                ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-rose-500/20 hover:border-rose-500/40 hover:text-rose-300'
                : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
            }`}
            title="Klik untuk mengubah status pembayaran"
          >
            {togglingFeature ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Power className="w-4 h-4" />
            )}
            <span>{paymentsEnabled ? 'Matikan Fitur' : 'Aktifkan Fitur'}</span>
          </button>
        </div>
      </div>

      {/* Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Omzet */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/15 via-slate-900 to-slate-900 border border-amber-500/30 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-mono text-amber-400 font-bold">
              Total Omzet Masuk
            </span>
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </div>
          <p className="text-[11px] text-slate-400">Dari total {totalPaidCount} transaksi lunas</p>
        </div>

        {/* Transaksi Berhasil */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-mono text-emerald-400 font-bold">
              Transaksi Lunas
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400">
              <CheckCircle className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-white">{totalPaidCount}</div>
          <p className="text-[11px] text-slate-400">Status PAID aktif</p>
        </div>

        {/* Pending */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-mono text-yellow-400 font-bold">
              Menunggu Bayar
            </span>
            <div className="p-2 rounded-xl bg-yellow-500/20 text-yellow-400">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-white">{totalPendingCount}</div>
          <p className="text-[11px] text-slate-400">Sesi checkout belum selesai</p>
        </div>

        {/* Butuh Approval Manual */}
        <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider font-mono text-sky-400 font-bold">
              Transfer Butuh ACC
            </span>
            <div className="p-2 rounded-xl bg-sky-500/20 text-sky-400">
              <Building2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-bold font-mono text-white">{manualNeedApprovalCount}</div>
          <p className="text-[11px] text-slate-400">Bukti transfer menunggu verifikasi</p>
        </div>
      </div>

      {/* Table Section */}
      <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {['ALL', 'PAID', 'PENDING', 'EXPIRED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  statusFilter === st
                    ? 'bg-amber-500 text-slate-950 shadow-md'
                    : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                {st === 'ALL' ? 'Semua Status' : st}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Cari order, nama, atau slug..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-900 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="px-5 py-4">No. Order &amp; Tanggal</th>
                <th className="px-5 py-4">Klien</th>
                <th className="px-5 py-4">Undangan</th>
                <th className="px-5 py-4">Paket &amp; Nominal</th>
                <th className="px-5 py-4">Metode Bayar</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2 text-amber-400" />
                    Memuat data transaksi...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  return (
                    <tr key={order.id} className="hover:bg-slate-800/40 transition">
                      {/* No. Order */}
                      <td className="px-5 py-4">
                        <div className="font-mono font-bold text-white text-xs">{order.orderNumber}</div>
                        <div className="text-[10px] text-slate-400">
                          {new Date(order.createdAt).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </td>

                      {/* Klien */}
                      <td className="px-5 py-4">
                        <div className="font-semibold text-white">{order.user.name}</div>
                        <div className="font-mono text-[10px] text-slate-400">{order.user.email}</div>
                      </td>

                      {/* Undangan */}
                      <td className="px-5 py-4">
                        {order.invitation ? (
                          <div>
                            <div className="font-semibold text-white">
                              {order.invitation.groomName} &amp; {order.invitation.brideName}
                            </div>
                            <Link
                              to={`/${order.invitation.slug}`}
                              target="_blank"
                              className="font-mono text-[10px] text-amber-400 hover:underline flex items-center gap-1"
                            >
                              /{order.invitation.slug}
                              <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                          </div>
                        ) : (
                          <span className="text-slate-500 italic text-[11px]">-</span>
                        )}
                      </td>

                      {/* Paket & Nominal */}
                      <td className="px-5 py-4">
                        <span className="uppercase px-2 py-0.5 rounded text-[9px] font-bold bg-slate-800 border border-slate-700 text-amber-300 font-mono">
                          {order.packageType}
                        </span>
                        <div className="font-mono font-bold text-white mt-1">
                          Rp {order.amount.toLocaleString('id-ID')}
                        </div>
                      </td>

                      {/* Kanal Pembayaran */}
                      <td className="px-5 py-4">
                        <span className="text-[11px] font-medium text-slate-300 block">
                          {order.paymentChannel === 'MIDTRANS_SNAP'
                            ? 'Midtrans Snap'
                            : order.paymentChannel === 'DEV_BYPASS'
                            ? '⚡ Dev Bypass'
                            : 'Transfer Manual'}
                        </span>
                        {order.paymentType && (
                          <span className="text-[10px] font-mono text-slate-400">
                            ({order.paymentType})
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                            order.status === 'PAID'
                              ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                              : order.status === 'PENDING'
                              ? 'bg-yellow-500/15 text-yellow-400 border border-yellow-500/30'
                              : 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                          }`}
                        >
                          {order.status === 'PAID' && <Check className="w-3 h-3 stroke-[3]" />}
                          {order.status === 'PENDING' && <Clock className="w-3 h-3" />}
                          {order.status}
                        </span>
                      </td>

                      {/* Aksi */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Tombol Lihat Bukti Transfer jika ada */}
                          {order.proofImageUrl && (
                            <button
                              onClick={() => setSelectedProofUrl(order.proofImageUrl || null)}
                              className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition"
                              title="Lihat Foto Bukti Transfer"
                            >
                              <Eye className="w-4 h-4 text-sky-400" />
                            </button>
                          )}

                          {/* Tombol Approve Manual Pembayaran jika PENDING */}
                          {order.status === 'PENDING' && order.paymentChannel === 'MANUAL_TRANSFER' && (
                            <button
                              onClick={() => handleApprovePayment(order.id, order.orderNumber)}
                              disabled={approvingOrderId === order.id}
                              className="px-3 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 font-bold text-xs flex items-center gap-1.5 transition disabled:opacity-50"
                              title="Setujui Pembayaran Manual"
                            >
                              {approvingOrderId === order.id ? (
                                <Loader2 className="w-3 h-3 animate-spin" />
                              ) : (
                                <Check className="w-3.5 h-3.5 stroke-[3]" />
                              )}
                              <span>ACC</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Preview Bukti Transfer */}
      {selectedProofUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="max-w-lg w-full bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm">Bukti Transfer Pembayaran</h3>
              <button
                onClick={() => setSelectedProofUrl(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl overflow-hidden bg-slate-950 border border-slate-800 max-h-[70vh] flex items-center justify-center">
              <img
                src={selectedProofUrl}
                alt="Bukti Transfer Klien"
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setSelectedProofUrl(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-slate-300 hover:text-white"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrdersPage() {
  return (
    <ToastProvider>
      <OrdersPageContent />
    </ToastProvider>
  );
}
