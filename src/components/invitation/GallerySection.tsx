'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';
import { InvitationData, GalleryItem } from '@/lib/types';
import { THEMES } from '@/lib/themes';

interface GallerySectionProps {
  invitation: InvitationData;
}

export function GallerySection({ invitation }: GallerySectionProps) {
  const theme = THEMES[invitation.themeId] || THEMES['rustic'];
  const gallery: GalleryItem[] = invitation.galleryImages || [];

  const [activePhotoIndex, setActivePhotoIndex] = useState<number | null>(null);

  if (gallery.length === 0) return null;

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePhotoIndex !== null) {
      setActivePhotoIndex((prev) => (prev! === 0 ? gallery.length - 1 : prev! - 1));
    }
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (activePhotoIndex !== null) {
      setActivePhotoIndex((prev) => (prev! === gallery.length - 1 ? 0 : prev! + 1));
    }
  };

  return (
    <section className="py-16 px-4">
      <div className="max-w-5xl mx-auto space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-2"
        >
          <span className={`text-xs uppercase tracking-widest font-semibold ${theme.textSecondary}`}>
            Galeri Foto & Momen
          </span>
          <h2 className={`text-3xl sm:text-5xl font-serif font-bold ${theme.textPrimary}`}>
            Momen Kebersamaan
          </h2>
        </motion.div>

        {/* Video Pre-wedding Embed */}
        {invitation.videoUrl && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className={`p-4 sm:p-6 rounded-3xl ${theme.cardBg} border ${theme.borderColor} shadow-xl space-y-4`}
          >
            <h3 className={`text-center text-lg font-serif font-bold ${theme.textPrimary}`}>
              🎬 Video Pre-Wedding
            </h3>
            <div className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl bg-black border border-white/10">
              <iframe
                src={invitation.videoUrl}
                title="Pre-wedding Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>
          </motion.div>
        )}

        {/* Photo Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
          {gallery.map((photo, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              onClick={() => setActivePhotoIndex(index)}
              className="relative aspect-square rounded-2xl overflow-hidden cursor-pointer group shadow-lg"
            >
              <img
                src={photo.url}
                alt={photo.caption || `Gallery ${index + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center p-3 text-center text-white">
                <ImageIcon className="w-8 h-8 opacity-80" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox Modal Carousel */}
      <AnimatePresence>
        {activePhotoIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActivePhotoIndex(null)}
            className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-between p-4 sm:p-8"
          >
            {/* Top Bar */}
            <div className="w-full flex justify-between items-center text-white z-10">
              <span className="text-xs font-semibold tracking-widest uppercase text-slate-400">
                {activePhotoIndex + 1} dari {gallery.length}
              </span>
              <button
                onClick={() => setActivePhotoIndex(null)}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Main Image View */}
            <div className="relative my-auto max-w-4xl max-h-[75vh] w-full flex items-center justify-center">
              <img
                src={gallery[activePhotoIndex].url}
                alt={gallery[activePhotoIndex].caption || 'Gallery preview'}
                className="max-h-[75vh] max-w-full object-contain rounded-xl shadow-2xl"
              />

              {/* Prev / Next Buttons */}
              <button
                onClick={handlePrev}
                className="absolute left-2 sm:left-4 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white shadow-xl transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNext}
                className="absolute right-2 sm:right-4 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white shadow-xl transition"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Caption */}
            {gallery[activePhotoIndex].caption && (
              <p className="text-sm text-slate-200 text-center font-medium bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
                {gallery[activePhotoIndex].caption}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
