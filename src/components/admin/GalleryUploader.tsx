'use client';

import React, { useState, useRef } from 'react';
import { Upload, Plus, Trash2, Image as ImageIcon, Loader2, Sparkles } from 'lucide-react';
import { GalleryItem } from '@/lib/types';

interface GalleryUploaderProps {
  galleryImages: GalleryItem[];
  onChange: (images: GalleryItem[]) => void;
}

export function GalleryUploader({ galleryImages = [], onChange }: GalleryUploaderProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newCaption, setNewCaption] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleMultipleFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    setErrorMsg(null);

    const formData = new FormData();
    formData.append('category', 'gallery');
    for (let i = 0; i < files.length; i++) {
      formData.append('file', files[i]);
    }

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Gagal mengunggah foto galeri');

      const newUploadedItems: GalleryItem[] = (data.urls || [data.url]).map((url: string, index: number) => ({
        url,
        caption: `Momen Bahagia ${galleryImages.length + index + 1}`,
      }));

      onChange([...galleryImages, ...newUploadedItems]);
    } catch (err: any) {
      setErrorMsg(err.message || 'Gagal mengunggah');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleAddUrl = () => {
    if (!newUrl.trim()) return;
    onChange([...galleryImages, { url: newUrl.trim(), caption: newCaption.trim() || undefined }]);
    setNewUrl('');
    setNewCaption('');
    setShowUrlInput(false);
  };

  const handleRemove = (index: number) => {
    const updated = galleryImages.filter((_, i) => i !== index);
    onChange(updated);
  };

  const handleCaptionChange = (index: number, caption: string) => {
    const updated = [...galleryImages];
    updated[index].caption = caption;
    onChange(updated);
  };

  return (
    <div className="space-y-4">
      {/* Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-xs font-semibold text-slate-200 flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-amber-400" />
            Galeri Foto Pernikahan ({galleryImages.length} Foto)
          </h4>
          <p className="text-[11px] text-slate-400">
            Upload foto kenangan, pre-wedding, atau momen bahagia pasangan
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            onChange={handleMultipleFiles}
            className="hidden"
          />
          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="px-3 py-1.5 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 flex items-center gap-1.5 transition shadow"
          >
            {isUploading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Mengunggah...
              </>
            ) : (
              <>
                <Upload className="w-3.5 h-3.5" />
                Upload Foto (Bisa Banyak)
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setShowUrlInput(!showUrlInput)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-slate-300 text-xs font-semibold hover:bg-slate-700 flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            URL Custom
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
          {errorMsg}
        </div>
      )}

      {/* Optional Manual URL Input */}
      {showUrlInput && (
        <div className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 space-y-3">
          <h5 className="text-xs font-semibold text-amber-400">Tambah Foto via Link URL</h5>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input
              type="text"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              placeholder="https://... gambar.jpg"
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
            <input
              type="text"
              value={newCaption}
              onChange={(e) => setNewCaption(e.target.value)}
              placeholder="Keterangan / Caption foto (opsional)"
              className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowUrlInput(false)}
              className="px-3 py-1 rounded-lg bg-slate-700 text-xs text-slate-300"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleAddUrl}
              className="px-3 py-1 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs"
            >
              Tambah Foto
            </button>
          </div>
        </div>
      )}

      {/* Gallery Photos Grid */}
      {galleryImages.length === 0 ? (
        <div className="p-8 border-2 border-dashed border-slate-800 rounded-2xl text-center bg-slate-900/40">
          <div className="w-12 h-12 rounded-2xl bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-500">
            <ImageIcon className="w-6 h-6" />
          </div>
          <p className="text-xs font-semibold text-slate-300">Belum Ada Foto Galeri</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Klik tombol "Upload Foto" di atas untuk memilih foto sekaligus dari laptop / HP kamu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {galleryImages.map((item, index) => (
            <div
              key={index}
              className="group relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-800/50 flex flex-col justify-between"
            >
              {/* Photo Preview */}
              <div className="relative aspect-square bg-slate-950 overflow-hidden">
                {/* eslint-disable-next-html-element-for-img */}
                <img
                  src={item.url}
                  alt={item.caption || `Foto ${index + 1}`}
                  className="w-full h-full object-cover transition group-hover:scale-105"
                />
                <button
                  type="button"
                  onClick={() => handleRemove(index)}
                  className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-rose-600 text-white backdrop-blur-sm transition"
                  title="Hapus Foto"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Caption Input */}
              <div className="p-2 bg-slate-900">
                <input
                  type="text"
                  value={item.caption || ''}
                  onChange={(e) => handleCaptionChange(index, e.target.value)}
                  placeholder="Caption foto..."
                  className="w-full px-2 py-1 rounded-lg bg-slate-800 border border-slate-700/60 text-[11px] text-slate-200 placeholder-slate-500 outline-none focus:border-amber-400"
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
