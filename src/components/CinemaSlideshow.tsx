import React, { useState, useEffect } from 'react';
import { Memory } from '../types';
import { Play, Pause, ChevronLeft, ChevronRight, X, Volume2, VolumeX, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CinemaSlideshowProps {
  memories: Memory[];
  onClose: () => void;
}

export default function CinemaSlideshow({ memories, onClose }: CinemaSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    if (memories.length === 0) return;

    let intervalId: NodeJS.Timeout;
    if (isPlaying) {
      intervalId = setInterval(() => {
        setCurrentIndex((prev) => (prev + 1) % memories.length);
      }, 4500); // transition every 4.5 seconds
    }

    return () => clearInterval(intervalId);
  }, [isPlaying, memories.length]);

  if (memories.length === 0) {
    return (
      <div className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center text-white p-6">
        <button onClick={onClose} className="absolute top-6 right-6 text-white hover:text-[#FF85B2]">
          <X className="w-8 h-8" />
        </button>
        <p className="text-xl font-medium">Belum ada foto/video untuk slideshow bioskop! 🍿</p>
      </div>
    );
  }

  const currentMemory = memories[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + memories.length) % memories.length);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % memories.length);
  };

  return (
    <div className="fixed inset-0 bg-black/98 z-50 flex flex-col select-none overflow-hidden font-sans">
      {/* Upper ambient glow */}
      <div className="absolute inset-0 bg-radial-gradient from-pink-900/10 to-transparent pointer-events-none" />

      {/* Header controls */}
      <div className="relative z-10 flex items-center justify-between p-4 md:p-6 bg-gradient-to-b from-black/80 to-transparent text-white">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#FF85B2] rounded-lg">
            <Film className="w-4 h-4 text-white animate-pulse" />
          </div>
          <div>
            <span className="text-xs uppercase tracking-widest font-mono text-[#FF85B2]">Slideshow Bioskop Cinta</span>
            <p className="text-[10px] text-gray-400 uppercase tracking-wider">Tegar & Maul • Memutar otomatis</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all active:scale-90 cursor-pointer"
            title={isMuted ? "Mainkan Backsound" : "Senyap"}
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-400" /> : <Volume2 className="w-5 h-5 text-[#FF85B2] animate-bounce" />}
          </button>

          <button
            id="exit-cinema-btn"
            onClick={onClose}
            className="flex items-center gap-1.5 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-4 py-2 rounded-xl text-xs font-semibold tracking-wider transition-all active:scale-95 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Keluar Bioskop</span>
          </button>
        </div>
      </div>

      {/* Hidden acoustic background audio element - using a licensed cute piano MP3 */}
      {!isMuted && (
        <iframe
          src="https://www.youtube.com/embed/58vU3wL52X0?autoplay=1&mute=0"
          className="w-0 h-0 absolute pointer-events-none"
          title="Romantic Piano background music"
          allow="autoplay"
        ></iframe>
      )}

      {/* Active slide display */}
      <div className="flex-1 flex flex-col justify-center items-center p-4 md:p-8 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMemory.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.7 }}
            className="w-full max-w-4xl flex flex-col justify-center items-center gap-4 relative"
          >
            {/* The Main Media frame */}
            <div className="relative bg-zinc-900 rounded-2xl border-4 border-zinc-800 shadow-2xl overflow-hidden max-h-[50vh] md:max-h-[60vh] w-full flex items-center justify-center group">
              {currentMemory.mediaType === 'video' ? (
                <video 
                  src={currentMemory.mediaUrl} 
                  controls 
                  autoPlay 
                  className="max-w-full max-h-[50vh] md:max-h-[60vh] object-contain"
                />
              ) : (
                <img
                  src={currentMemory.mediaUrl}
                  alt={currentMemory.title}
                  className="max-w-full max-h-[50vh] md:max-h-[60vh] object-contain rounded-lg shadow-inner"
                  referrerPolicy="no-referrer"
                />
              )}

              {/* Index indicator */}
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md text-white font-mono text-xs px-2.5 py-1 rounded-full border border-white/10">
                {currentIndex + 1} / {memories.length}
              </div>
            </div>

            {/* Slide Caption Box */}
            <div className="text-center max-w-xl px-4 mt-2">
              <h3 className="font-serif text-2xl font-bold text-[#FF85B2] tracking-tight mb-2">
                {currentMemory.title}
              </h3>
              <p className="text-xs text-pink-300/80 font-mono mb-2">
                Diabadikan pada: {currentMemory.date}
              </p>
              <p className="text-sm text-gray-300 leading-relaxed max-h-24 overflow-y-auto pr-1">
                "{currentMemory.caption}"
              </p>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Romantic Interactive Audio Bars (Visual equalizer simulator) */}
        {!isMuted && (
          <div className="absolute bottom-6 left-6 flex items-end gap-1 pointer-events-none h-6">
            {[1, 2, 3, 4, 5, 4, 3, 2, 1, 3, 5, 2, 4, 1].map((bar, i) => (
              <div 
                key={i} 
                className="w-1 bg-[#FF85B2] rounded-full animate-bounce"
                style={{
                  height: `${bar * 5}px`,
                  animationDuration: `${0.4 + (i % 5) * 0.15}s`,
                  animationDelay: `${i * 0.05}s`
                }}
              />
            ))}
          </div>
        )}

        {/* Navigation Arrow buttons */}
        <button
          onClick={handlePrev}
          className="absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/5 hover:bg-white/15 text-white border border-white/5 transition-all active:scale-90 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/5 hover:bg-white/15 text-white border border-white/5 transition-all active:scale-90 cursor-pointer"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>

      {/* Footer Playback Toolbar */}
      <div className="bg-black/80 backdrop-blur-md border-t border-white/5 py-4 px-6 flex items-center justify-center gap-6">
        <button
          onClick={() => setIsPlaying(!isPlaying)}
          className="p-4 rounded-full bg-[#FF85B2] hover:bg-[#FF4D8D] text-white shadow-lg active:scale-90 transition-all cursor-pointer"
        >
          {isPlaying ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white" />}
        </button>
        <span className="text-[10px] uppercase font-mono tracking-widest text-gray-400">
          {isPlaying ? 'Putar Otomatis Aktif' : 'Slideshow Dijeda'}
        </span>
      </div>
    </div>
  );
}
