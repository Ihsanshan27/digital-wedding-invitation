'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Pencil, Check, X } from 'lucide-react';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { InvitationData } from '@/lib/types';

type EditType = 'text' | 'textarea' | 'url';

interface InlineEditableTextProps {
  field: keyof InvitationData;
  value: string | null | undefined;
  placeholder?: string;
  editType?: EditType;
  className?: string;
  children?: React.ReactNode;
}

export function InlineEditableText({
  field,
  value,
  placeholder = 'Klik untuk mengedit...',
  editType = 'text',
  className = '',
  children,
}: InlineEditableTextProps) {
  const { isEditMode, editedData, updateField } = useInlineEdit();
  const [isEditing, setIsEditing] = useState(false);
  const [localValue, setLocalValue] = useState('');
  const [editorPosition, setEditorPosition] = useState<'below' | 'above'>('below');
  const [editorAlign, setEditorAlign] = useState<'left' | 'right'>('left');
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);
  const wrapperRef = useRef<HTMLSpanElement>(null);

  const liveValue = field in editedData ? (editedData[field] as string) : value;

  const openEditor = () => {
    setLocalValue(liveValue || '');

    // Smart positioning: detect if editor would overflow viewport
    if (wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      const editorWidth = Math.min(288, window.innerWidth - 32); // w-72 = 288px, with 16px margin each side
      const editorHeight = editType === 'textarea' ? 200 : 140;

      // Vertical: prefer below, fall back to above
      const spaceBelow = window.innerHeight - rect.bottom;
      setEditorPosition(spaceBelow >= editorHeight ? 'below' : 'above');

      // Horizontal: prefer left-aligned, fall back to right-aligned
      const spaceRight = window.innerWidth - rect.left;
      setEditorAlign(spaceRight >= editorWidth ? 'left' : 'right');
    }

    setIsEditing(true);
  };

  const commitEdit = () => {
    updateField(field, localValue);
    setIsEditing(false);
  };

  const cancelEdit = () => setIsEditing(false);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      // Move cursor to end
      if (inputRef.current instanceof HTMLInputElement) {
        inputRef.current.setSelectionRange(localValue.length, localValue.length);
      }
    }
  }, [isEditing]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') cancelEdit();
    if (e.key === 'Enter' && editType !== 'textarea') commitEdit();
  };

  if (!isEditMode) {
    return <>{children ?? liveValue}</>;
  }

  const editorStyle: React.CSSProperties = {
    position: 'absolute',
    zIndex: 10000,
    width: `min(${editType === 'textarea' ? '320px' : '288px'}, calc(100vw - 24px))`,
    ...(editorPosition === 'below' ? { top: '100%', marginTop: '8px' } : { bottom: '100%', marginBottom: '8px' }),
    ...(editorAlign === 'left' ? { left: 0 } : { right: 0 }),
  };

  return (
    <span ref={wrapperRef} className={`relative inline-block group ${className}`}>
      {children ?? (liveValue || <span className="opacity-40 italic text-xs">{placeholder}</span>)}

      {/* Pencil badge */}
      {!isEditing && (
        <motion.button
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={(e) => { e.stopPropagation(); openEditor(); }}
          className="inline-flex items-center justify-center w-5 h-5 ml-1 rounded-full bg-amber-500 text-slate-950 shadow-lg cursor-pointer align-middle relative -top-0.5 shrink-0"
          title={`Edit: ${String(field)}`}
        >
          <Pencil className="w-2.5 h-2.5" />
        </motion.button>
      )}

      {/* Floating mini-editor — smart-positioned to avoid viewport clipping */}
      <AnimatePresence>
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, y: editorPosition === 'below' ? -6 : 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: editorPosition === 'below' ? -6 : 6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            style={editorStyle}
            className="bg-slate-900 border border-amber-500/40 rounded-2xl shadow-2xl p-3 space-y-2"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Field label */}
            <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400 flex items-center gap-1">
              <Pencil className="w-3 h-3" />
              {String(field)}
            </p>

            {editType === 'textarea' ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                value={localValue}
                onChange={(e) => setLocalValue(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={3}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
                placeholder={placeholder}
              />
            ) : (
              <input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                type={editType === 'url' ? 'url' : 'text'}
                value={localValue}
                onChange={(e) => setLocalValue(e.target.value)}
                onKeyDown={handleKeyDown}
                className="w-full px-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-white text-xs focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder={placeholder}
              />
            )}

            <div className="flex items-center gap-2">
              <button
                onClick={commitEdit}
                className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold hover:bg-amber-400 transition"
              >
                <Check className="w-3.5 h-3.5" />
                Terapkan
              </button>
              <button
                onClick={cancelEdit}
                className="flex items-center justify-center gap-1 py-2 px-3 rounded-xl bg-slate-800 border border-slate-700 text-slate-400 hover:text-white text-xs transition"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
