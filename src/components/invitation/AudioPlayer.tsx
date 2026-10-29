'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Music, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'framer-motion';

interface AudioPlayerProps {
  musicUrl?: string | null;
  autoPlayTrigger?: boolean;
}

export function AudioPlayer({ musicUrl, autoPlayTrigger }: AudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (autoPlayTrigger && audioRef.current && musicUrl) {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Autoplay prevented:', err));
    }
  }, [autoPlayTrigger, musicUrl]);

  if (!musicUrl) return null;

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch((err) => console.log('Play error:', err));
    }
  };

  return (
    <div className="fixed bottom-6 left-6 z-40">
      <audio ref={audioRef} src={musicUrl} loop />
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={togglePlay}
        className={`w-12 h-12 rounded-full flex items-center justify-center shadow-2xl backdrop-blur-md border transition-all ${
          isPlaying
            ? 'bg-amber-500 text-slate-950 border-amber-300 animate-spin-slow'
            : 'bg-slate-900/80 text-white border-white/20'
        }`}
        title={isPlaying ? 'Jeda Musik' : 'Putar Musik'}
      >
        {isPlaying ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
      </motion.button>
    </div>
  );
}
