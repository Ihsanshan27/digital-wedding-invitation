'use client';

import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { InvitationData } from '@/lib/types';

interface InlineEditContextValue {
  isEditMode: boolean;
  isSaving: boolean;
  hasUnsavedChanges: boolean;
  editedData: Partial<InvitationData>;
  updateField: (field: keyof InvitationData, value: any) => void;
  saveChanges: () => Promise<void>;
  discardChanges: () => void;
}

const InlineEditContext = createContext<InlineEditContextValue | null>(null);

export function useInlineEdit() {
  const ctx = useContext(InlineEditContext);
  if (!ctx) throw new Error('useInlineEdit must be used inside InlineEditProvider');
  return ctx;
}

interface InlineEditProviderProps {
  children: React.ReactNode;
  invitation: InvitationData;
  isEditMode: boolean;
  onSaveSuccess?: (updatedData: InvitationData) => void;
}

export function InlineEditProvider({
  children,
  invitation,
  isEditMode,
  onSaveSuccess,
}: InlineEditProviderProps) {
  const [editedData, setEditedData] = useState<Partial<InvitationData>>({});
  const [isSaving, setIsSaving] = useState(false);
  const originalRef = useRef(invitation);

  const hasUnsavedChanges = Object.keys(editedData).length > 0;

  const updateField = useCallback((field: keyof InvitationData, value: any) => {
    setEditedData((prev) => ({ ...prev, [field]: value }));
  }, []);

  const saveChanges = useCallback(async () => {
    if (!hasUnsavedChanges) return;
    setIsSaving(true);
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/invitations/${invitation.slug}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(editedData),
      });
      if (!res.ok) throw new Error('Gagal menyimpan perubahan.');
      const updated: InvitationData = await res.json();
      setEditedData({});
      originalRef.current = updated;
      onSaveSuccess?.(updated);
    } finally {
      setIsSaving(false);
    }
  }, [editedData, hasUnsavedChanges, invitation.slug, onSaveSuccess]);

  const discardChanges = useCallback(() => {
    setEditedData({});
  }, []);

  return (
    <InlineEditContext.Provider
      value={{
        isEditMode,
        isSaving,
        hasUnsavedChanges,
        editedData,
        updateField,
        saveChanges,
        discardChanges,
      }}
    >
      {children}
    </InlineEditContext.Provider>
  );
}
