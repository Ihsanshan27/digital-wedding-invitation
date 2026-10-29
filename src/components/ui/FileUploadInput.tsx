'use client';

import React, { useState, useRef } from 'react';
import { Upload, X, Music, Image as ImageIcon, Link as LinkIcon, Loader2, Play, Pause, Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface FileUploadInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  category?: 'photos' | 'music' | 'gallery' | 'cover' | 'qris';
  type?: 'image' | 'audio';
  placeholder?: string;
  hint?: string;
}

export function FileUploadInput({
  label,
  value,
  onChange,
  category = 'photos',
  type = 'image',
  placeholder,
  hint,
}: FileUploadInputProps) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengunggah file');
      }

      onChange(data.url);
    } catch (err: any) {
      setUploadError(err.message || 'Gagal mengunggah');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', category);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Gagal mengunggah file');
      }

      onChange(data.url);
    } catch (err: any) {
      setUploadError(err.message || 'Gagal mengunggah');
    } finally {
      setIsUploading(false);
    }
  };

  const toggleAudioPlay = () => {
    if (!audioRef.current) return;
    if (isPlayingAudio) {
      audioRef.current.pause();
      setIsPlayingAudio(false);
    } else {
      audioRef.current.play();
      setIsPlayingAudio(true);
    }
  };

  const acceptTypes = type === 'audio' ? 'audio/*' : 'image/jpeg,image/png,image/webp,image/gif';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-semibold text-slate-300">{label}</label>
        <div className="flex bg-slate-800/80 p-0.5 rounded-lg border border-slate-700/60">
          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`px-2 py-0.5 text-[10px] font-semibold rounded transition ${
              mode === 'upload' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setMode('url')}
            className={`px-2 py-0.5 text-[10px] font-semibold rounded transition ${
              mode === 'url' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-white'
            }`}
          >
            Input URL
          </button>
        </div>
      </div>

      {mode === 'url' ? (
        <div className="relative">
          <input
            type="text"
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder || (type === 'audio' ? 'https://.../music.mp3' : 'https://.../photo.jpg')}
            className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-500 focus:ring-2 focus:ring-amber-400 outline-none"
          />
        </div>
      ) : (
        <div>
          <input
            ref={fileInputRef}
            type="file"
            accept={acceptTypes}
            onChange={handleFileChange}
            className="hidden"
          />

          {value ? (
            <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-800/60 p-3">
              {type === 'image' ? (
                <div className="flex items-center gap-3">
                  <div className="relative w-16 h-16 rounded-xl overflow-hidden bg-slate-950 shrink-0 border border-slate-700">
                    {/* eslint-disable-next-html-element-for-img */}
                    <img src={value} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{value.split('/').pop()}</p>
                    <p className="text-[10px] text-emerald-400 flex items-center gap-1 mt-0.5">
                      <Check className="w-3 h-3" /> Berhasil Diunggah
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-700 hover:bg-slate-600 text-[11px] font-semibold text-slate-200"
                    >
                      Ganti
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange('')}
                      className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400 shrink-0">
                    <Music className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-white truncate">{value.split('/').pop()}</p>
                    <p className="text-[10px] text-slate-400">Audio latar musik aktif</p>
                  </div>
                  <audio
                    ref={audioRef}
                    src={value}
                    onEnded={() => setIsPlayingAudio(false)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={toggleAudioPlay}
                    className="p-2 rounded-xl bg-amber-500 text-slate-950 font-bold hover:bg-amber-400 flex items-center justify-center"
                  >
                    {isPlayingAudio ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-2 py-1.5 rounded-lg bg-slate-700 text-[11px] font-semibold text-slate-200"
                  >
                    Ganti
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (isPlayingAudio) audioRef.current?.pause();
                      setIsPlayingAudio(false);
                      onChange('');
                    }}
                    className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 hover:bg-rose-500/30"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 ${
                isUploading
                  ? 'border-amber-400 bg-amber-500/10'
                  : 'border-slate-700 bg-slate-800/40 hover:border-amber-400/60 hover:bg-slate-800/70'
              }`}
            >
              {isUploading ? (
                <div className="flex flex-col items-center gap-2 py-2">
                  <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
                  <span className="text-xs text-amber-400 font-semibold">Mengunggah file...</span>
                </div>
              ) : (
                <>
                  <div className="p-2.5 rounded-xl bg-slate-800 text-slate-400 border border-slate-700">
                    {type === 'audio' ? <Music className="w-5 h-5 text-amber-400" /> : <ImageIcon className="w-5 h-5 text-amber-400" />}
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-200">
                      Klik atau seret file {type === 'audio' ? 'musik (.mp3)' : 'gambar'} ke sini
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {type === 'audio' ? 'Format MP3 / WAV (Max 20MB)' : 'Format JPG, PNG, WEBP (Max 10MB)'}
                    </p>
                  </div>
                </>
              )}
            </div>
          )}

          {uploadError && (
            <p className="text-[11px] text-rose-400 font-medium mt-1">{uploadError}</p>
          )}
        </div>
      )}

      {hint && <p className="text-[10px] text-slate-400">{hint}</p>}
    </div>
  );
}
