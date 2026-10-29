import React, { useState } from 'react';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';
import {
  Music,
  Upload,
  Play,
  Pause,
  Check,
  X,
  Volume2,
  Sparkles,
  Loader2,
} from 'lucide-react';

export const PRESET_MUSIC_LIST = [
  {
    id: 'canon-in-d',
    title: 'Canon in D (Piano & Cello Romantic)',
    category: 'Instrumental Klasik',
    url: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=romantic-piano-112199.mp3',
  },
  {
    id: 'beautiful-in-white',
    title: 'Acoustic Wedding Love Melody',
    category: 'Akustik Romantis',
    url: 'https://cdn.pixabay.com/download/audio/2022/01/18/audio_d0a13f69d2.mp3?filename=inspiring-cinematic-ambient-116199.mp3',
  },
  {
    id: 'barakallahu-lakuma',
    title: 'Nasyid Islami Syahdu (Instrumental)',
    category: 'Islami / Syar\'i',
    url: 'https://cdn.pixabay.com/download/audio/2022/03/15/audio_c8c8a73502.mp3?filename=soft-ambient-111422.mp3',
  },
  {
    id: 'traditional-gamelan',
    title: 'Gamelan Jawa Kebo Giro (Sakral Tradisional)',
    category: 'Tradisional Nusantara',
    url: 'https://cdn.pixabay.com/download/audio/2021/08/04/audio_12b0c7443c.mp3?filename=peaceful-garden-healing-light-ambient-meditation-7772.mp3',
  },
];

interface MusicSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentMusicUrl?: string;
  onSelectMusic: (url: string) => void;
}

export function MusicSelectorModal({
  isOpen,
  onClose,
  currentMusicUrl = '',
  onSelectMusic,
}: MusicSelectorModalProps) {
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'presets' | 'upload' | 'custom'>('presets');
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);
  const [audioPlayer, setAudioPlayer] = useState<HTMLAudioElement | null>(null);

  // Upload MP3
  const [uploading, setUploading] = useState(false);
  const [customInputUrl, setCustomInputUrl] = useState(currentMusicUrl);

  if (!isOpen) return null;

  const handleTogglePlay = (url: string) => {
    if (playingUrl === url && audioPlayer) {
      audioPlayer.pause();
      setPlayingUrl(null);
    } else {
      if (audioPlayer) audioPlayer.pause();
      const newAudio = new Audio(url);
      newAudio.play().catch(() => showToast('Gagal memutar audio.', 'error'));
      newAudio.onended = () => setPlayingUrl(null);
      setAudioPlayer(newAudio);
      setPlayingUrl(url);
    }
  };

  const handleStopAudio = () => {
    if (audioPlayer) {
      audioPlayer.pause();
      setPlayingUrl(null);
    }
  };

  const handleApplyMusic = (url: string) => {
    handleStopAudio();
    onSelectMusic(url);
    showToast('Musik latar berhasil diterapkan!', 'success');
    onClose();
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.includes('audio') && !file.name.endsWith('.mp3')) {
      showToast('Harap pilih file audio format MP3.', 'error');
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('category', 'music');

      const res = await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const uploadedUrl = res.data.url;
      handleApplyMusic(uploadedUrl);
    } catch (err: any) {
      showToast(err.response?.data?.error || 'Gagal mengunggah file musik.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4">
      <div className="w-full max-w-xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden animate-in zoom-in-95">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Pilih Musik Latar Undangan</h2>
              <p className="text-xs text-slate-400">Pilih dari koleksi preset atau unggah lagu MP3 sendiri</p>
            </div>
          </div>
          <button
            onClick={() => {
              handleStopAudio();
              onClose();
            }}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950/30 px-6 pt-3 gap-2">
          <button
            onClick={() => setActiveTab('presets')}
            className={`pb-3 px-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'presets'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Koleksi Preset Pilihan
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`pb-3 px-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'upload'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Unggah Lagu Sendiri (MP3)
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-3 px-3 text-xs font-bold transition border-b-2 ${
              activeTab === 'custom'
                ? 'border-amber-400 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            Custom Link / URL
          </button>
        </div>

        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Tab 1: Presets */}
          {activeTab === 'presets' && (
            <div className="space-y-2.5">
              {PRESET_MUSIC_LIST.map((preset) => {
                const isCurrent = currentMusicUrl === preset.url;
                const isPlaying = playingUrl === preset.url;
                return (
                  <div
                    key={preset.id}
                    className={`p-3.5 rounded-2xl border transition flex items-center justify-between ${
                      isCurrent
                        ? 'bg-amber-500/10 border-amber-500/40'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleTogglePlay(preset.url)}
                        className={`p-2.5 rounded-xl transition ${
                          isPlaying
                            ? 'bg-amber-500 text-slate-950 animate-pulse'
                            : 'bg-slate-800 text-slate-300 hover:text-white'
                        }`}
                        title={isPlaying ? 'Jeda' : 'Putar Audio'}
                      >
                        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      </button>
                      <div>
                        <h4 className="text-xs font-bold text-white">{preset.title}</h4>
                        <span className="text-[10px] text-amber-400/80 uppercase font-mono font-medium">
                          {preset.category}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleApplyMusic(preset.url)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                        isCurrent
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                          : 'bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-200'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          <span>Dipakai</span>
                        </>
                      ) : (
                        <span>Pilih</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {/* Tab 2: Upload MP3 */}
          {activeTab === 'upload' && (
            <div className="p-8 text-center border-2 border-dashed border-slate-700 rounded-3xl space-y-4 hover:border-amber-400 transition bg-slate-950/50">
              <div className="p-4 rounded-2xl bg-amber-500/10 text-amber-400 mx-auto w-fit">
                <Upload className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-white">Unggah Berkas Audio Lagu</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Format yang didukung: MP3 (Maksimal ukuran file 15 MB)
                </p>
              </div>

              <label className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 cursor-pointer shadow-lg transition">
                {uploading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Mengunggah...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" />
                    <span>Pilih Berkas MP3</span>
                  </>
                )}
                <input
                  type="file"
                  accept="audio/mp3,audio/*"
                  disabled={uploading}
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* Tab 3: Custom URL */}
          {activeTab === 'custom' && (
            <div className="space-y-3">
              <label className="block text-xs font-semibold text-slate-400">
                URL File Musik Eksternal (Direct Link Audio)
              </label>
              <input
                type="url"
                placeholder="https://.../lagu-romantis.mp3"
                value={customInputUrl}
                onChange={(e) => setCustomInputUrl(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 transition"
              />
              <button
                type="button"
                onClick={() => handleApplyMusic(customInputUrl)}
                className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition"
              >
                Terapkan URL Ini
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

