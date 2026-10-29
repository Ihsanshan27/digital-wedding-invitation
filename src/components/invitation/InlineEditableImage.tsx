'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ImagePlus, Loader2 } from 'lucide-react';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { InvitationData } from '@/lib/types';
import { useState } from 'react';

interface InlineEditableImageProps {
  field: keyof InvitationData;
  src: string | null | undefined;
  alt: string;
  /** Extra className applied to the img element */
  imgClassName?: string;
  /** Extra className applied to the wrapper div */
  wrapperClassName?: string;
  /** Fallback src when no image set */
  fallbackSrc?: string;
}

/**
 * Drop-in image wrapper that shows an "upload" overlay when inline-edit mode is active.
 * Clicking the overlay opens the file picker, uploads via /api/upload, and stores
 * the returned URL into InlineEditContext.
 */
export function InlineEditableImage({
  field,
  src,
  alt,
  imgClassName = 'w-full h-full object-cover',
  wrapperClassName = 'relative',
  fallbackSrc,
}: InlineEditableImageProps) {
  const { isEditMode, editedData, updateField } = useInlineEdit();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  // Resolve live value: prefer pending edits over original prop
  const liveUrl = field in editedData ? (editedData[field] as string) : src;
  const displayUrl = liveUrl || fallbackSrc;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload gagal');
      const { url } = await res.json();
      updateField(field, url);
    } catch (err) {
      console.error('Image upload error', err);
    } finally {
      setIsUploading(false);
      // Reset input so same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div className={wrapperClassName}>
      {displayUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={displayUrl} alt={alt} className={imgClassName} />
      ) : (
        <div className={`${imgClassName} bg-slate-800 flex items-center justify-center`}>
          <ImagePlus className="w-8 h-8 text-slate-500" />
        </div>
      )}

      {/* Upload overlay — only visible in edit mode */}
      {isEditMode && (
        <>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileChange}
          />
          <motion.button
            whileHover={{ opacity: 1 }}
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/50 text-white opacity-0 hover:opacity-100 transition-opacity duration-200 cursor-pointer rounded-inherit disabled:cursor-wait"
            style={{ borderRadius: 'inherit' }}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
                <span className="text-[10px] font-bold text-amber-300">Mengupload...</span>
              </>
            ) : (
              <>
                <ImagePlus className="w-6 h-6 text-amber-300" />
                <span className="text-[10px] font-bold text-white text-center px-2">
                  Klik untuk ganti foto
                </span>
              </>
            )}
          </motion.button>
        </>
      )}
    </div>
  );
}
