import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Save, X, CheckCircle, Loader2, AlertCircle, PenLine, LayoutDashboard } from 'lucide-react';
import { useInlineEdit } from '@/components/invitation/InlineEditContext';
import { Link } from 'react-router-dom';

interface InlineEditToolbarProps {
  invitationSlug: string;
}

export function InlineEditToolbar({ invitationSlug }: InlineEditToolbarProps) {
  const { isEditMode, isSaving, hasUnsavedChanges, saveChanges, discardChanges } = useInlineEdit();
  const [showSavedTick, setShowSavedTick] = useState(false);

  const handleSave = async () => {
    await saveChanges();
    setShowSavedTick(true);
    setTimeout(() => setShowSavedTick(false), 2500);
  };

  return (
    <AnimatePresence>
      {isEditMode && (
        <motion.div
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          className="fixed top-0 left-0 right-0 z-[9999] bg-slate-950/98 backdrop-blur-xl border-b border-amber-500/30 shadow-2xl"
        >
          {/* Main bar */}
          <div className="flex items-center justify-between gap-2 px-3 py-2.5 sm:px-4 sm:py-3">
            {/* Left: Icon + label */}
            <div className="flex items-center gap-2 min-w-0">
              <div className="p-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30 shrink-0">
                <PenLine className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white leading-none truncate">Mode Edit Inline</p>
                <p className="text-[10px] text-slate-400 mt-0.5 hidden sm:block">
                  Klik elemen undangan untuk mengedit langsung
                </p>
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              {/* Dashboard link */}
              <Link
                to="/admin"
                className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white hover:border-slate-600 transition"
              >
                <LayoutDashboard className="w-3 h-3" />
                Dashboard
              </Link>

              {/* Discard */}
              <AnimatePresence>
                {hasUnsavedChanges && (
                  <motion.button
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: 'auto' }}
                    exit={{ opacity: 0, width: 0 }}
                    onClick={discardChanges}
                    disabled={isSaving}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-rose-400 hover:text-rose-300 hover:border-rose-500/40 transition disabled:opacity-50 overflow-hidden whitespace-nowrap"
                  >
                    <X className="w-3 h-3 shrink-0" />
                    <span className="hidden sm:inline">Batal</span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Exit edit mode link */}
              <Link
                to={`/${invitationSlug}`}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-400 hover:text-white hover:border-slate-600 transition whitespace-nowrap"
              >
                <X className="w-3 h-3 shrink-0" />
                <span className="hidden sm:inline">Keluar Edit</span>
              </Link>

              {/* Save */}
              <button
                onClick={handleSave}
                disabled={isSaving || !hasUnsavedChanges}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition shadow-lg whitespace-nowrap ${
                  hasUnsavedChanges && !isSaving
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950 hover:from-amber-400 hover:to-yellow-400 shadow-amber-500/20'
                    : 'bg-slate-800 border border-slate-700 text-slate-500 cursor-not-allowed'
                }`}
              >
                {isSaving ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : showSavedTick ? (
                  <CheckCircle className="w-3.5 h-3.5" />
                ) : (
                  <Save className="w-3.5 h-3.5" />
                )}
                <span>{isSaving ? 'Simpan...' : showSavedTick ? 'Tersimpan!' : 'Simpan'}</span>
              </button>
            </div>
          </div>

          {/* Indicator sub-bar — only when unsaved changes */}
          <AnimatePresence>
            {hasUnsavedChanges && !isSaving && !showSavedTick && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="flex items-center justify-center gap-1.5 py-1 bg-orange-500/10 border-t border-orange-500/20">
                  <AlertCircle className="w-3 h-3 text-orange-400 shrink-0" />
                  <span className="text-[10px] font-semibold text-orange-400">
                    Ada perubahan yang belum disimpan — klik Simpan untuk menyimpan
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
