import { useState, useEffect, useCallback } from 'react';
import { SavedDork } from '@/types/dork';

const STORAGE_KEY = 'google-dork-editor-saves';

export function useDorkStorage() {
  const [savedDorks, setSavedDorks] = useState<SavedDork[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setSavedDorks(JSON.parse(stored));
      } catch {
        setSavedDorks([]);
      }
    }
  }, []);

  const saveDork = useCallback((dork: SavedDork) => {
    setSavedDorks(prev => {
      const existingIndex = prev.findIndex(d => d.id === dork.id);
      let updated: SavedDork[];
      
      if (existingIndex >= 0) {
        updated = [...prev];
        updated[existingIndex] = { ...dork, updatedAt: new Date().toISOString() };
      } else {
        updated = [...prev, { ...dork, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }];
      }
      
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteDork = useCallback((id: string) => {
    setSavedDorks(prev => {
      const updated = prev.filter(d => d.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getDork = useCallback((id: string) => {
    return savedDorks.find(d => d.id === id);
  }, [savedDorks]);

  return { savedDorks, saveDork, deleteDork, getDork };
}
