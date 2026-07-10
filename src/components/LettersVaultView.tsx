import React, { useState, useEffect } from 'react';
import { LoveLetter } from '../types';
import { Search, Lock, Unlock, Mail, Trash2, Calendar, Clock, Heart, Eye } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LettersVaultViewProps {
  letters: LoveLetter[];
  onDeleteLetter: (id: string) => void;
  isReadOnly?: boolean;
}

export default function LettersVaultView({ letters, onDeleteLetter, isReadOnly }: LettersVaultViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Keep track of current time for live letter unlock countdowns
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter letters
  const filteredLetters = letters.filter((letter) => {
    const titleMatch = letter.title.toLowerCase().includes(activeSearch.toLowerCase());
    const contentMatch = letter.content.toLowerCase().includes(activeSearch.toLowerCase());
    const senderMatch = letter.sender.toLowerCase().includes(activeSearch.toLowerCase());
    return titleMatch || contentMatch || senderMatch;
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery);
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setActiveSearch('');
  };

  // Helper to determine if a letter is unlocked
  const isUnlocked = (unlockDateStr: string) => {
    const unlockDate = new Date(`${unlockDateStr}T00:00:00`);
    return currentTime.getTime() >= unlockDate.getTime();
  };

  // Helper to render letter countdown
  const getCountdownString = (unlockDateStr: string) => {
    const unlockDate = new Date(`${unlockDateStr}T00:00:00`);
    const diff = unlockDate.getTime() - currentTime.getTime();
    if (diff <= 0) return 'Siap dibuka!';

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((diff / (1000 * 60)) % 60);
    const seconds = Math.floor((diff / 1000) % 60);

    const parts = [];
    if (days > 0) parts.push(`${days} Hari`);
    if (hours > 0 || days > 0) parts.push(`${hours} Jam`);
    parts.push(`${minutes} Menit`);
    parts.push(`${seconds} Detik`);

    return parts.join(', ');
  };

  return (
    <div className="space-y-6">
      <div className="text-center max-w-md mx-auto space-y-2">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-gray-800">Love Letters Vault 💌</h2>
        <p className="text-xs text-gray-500 font-medium">
          Kumpulan surat rahasia penuh perasaan yang hanya bisa dibaca ketika tanggal buka kunci tiba.
        </p>
      </div>

      {/* Letters Search Bar */}
      <div className="bg-white/90 backdrop-blur-md p-4 rounded-3xl border border-pink-100 shadow-sm">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="letters-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari surat berdasarkan judul, isi, pengirim..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF0F3]/50 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent transition-all placeholder:text-pink-300 text-gray-700 font-medium"
            />
          </div>
          <button
            id="search-letters-btn"
            type="submit"
            className="bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-5 py-2.5 rounded-2xl text-xs font-semibold tracking-wide border border-black/10 active:scale-95 transition-all shadow-sm"
          >
            Cari
          </button>
          {activeSearch && (
            <button
              id="reset-letters-search-btn"
              type="button"
              onClick={handleResetSearch}
              className="text-xs text-[#FF4D8D] hover:underline px-2"
            >
              Reset
            </button>
          )}
        </form>
      </div>

      {/* Letters grid */}
      {filteredLetters.length === 0 ? (
        <div className="bg-white/80 rounded-3xl p-12 text-center border border-pink-100 max-w-md mx-auto">
          <p className="text-sm font-semibold text-gray-500">
            Vault surat ini masih sunyi sepi... 📬
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Belum ada surat yang cocok dengan pencarianmu atau belum ada surat ditulis.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredLetters.map((letter) => {
              const unlocked = isUnlocked(letter.unlockDate);
              return (
                <motion.div
                  layout
                  id={`letter-card-${letter.id}`}
                  key={letter.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                  className={`bg-white rounded-3xl overflow-hidden border shadow-sm flex flex-col justify-between relative ${
                    unlocked ? 'border-pink-100 hover:shadow-md' : 'border-zinc-200 bg-zinc-50/30'
                  }`}
                >
                  {/* Decorative stamp/seal on top right for unlocked letters */}
                  {unlocked && (
                    <div className="absolute top-4 right-4 w-10 h-10 rounded-full border-2 border-pink-300 flex items-center justify-center bg-[#FFF0F3]/50 transform rotate-12 pointer-events-none select-none">
                      <Heart className="w-5 h-5 text-[#FF85B2] fill-[#FF85B2] animate-pulse" />
                    </div>
                  )}

                  {/* Top Bar info */}
                  <div className="p-5 pb-0">
                    <div className="flex items-center gap-2 mb-3">
                      {unlocked ? (
                        <span className="flex items-center gap-1 bg-[#FFF0F3] text-[#FF4D8D] text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                          <Unlock className="w-3 h-3 text-[#FF85B2]" />
                          <span>Terbuka</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 bg-zinc-100 text-zinc-600 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase">
                          <Lock className="w-3 h-3 text-zinc-500" />
                          <span>Terkunci</span>
                        </span>
                      )}

                      <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        Dibuat: {letter.createdAt}
                      </span>
                    </div>

                    <h3 className={`font-serif text-lg font-bold ${unlocked ? 'text-[#FF4D8D]' : 'text-zinc-600'}`}>
                      {letter.title}
                    </h3>
                    <p className="text-[10px] text-[#FF85B2] font-semibold mt-1">
                      Dari: <span className="uppercase tracking-wide">{letter.sender}</span>
                    </p>
                  </div>

                  {/* Content area: masked if locked, beautiful letter if unlocked */}
                  <div className="p-5 pt-3 flex-1 flex flex-col justify-between space-y-4">
                    {unlocked ? (
                      <div className="bg-[#FFF0F3]/30 border border-pink-50 rounded-2xl p-4 shadow-inner min-h-32">
                        <p className="font-serif text-sm text-gray-700 leading-relaxed italic whitespace-pre-line">
                          "{letter.content}"
                        </p>
                      </div>
                    ) : (
                      <div className="bg-zinc-100/50 border border-zinc-200/40 rounded-2xl p-4 flex flex-col items-center justify-center text-center min-h-32 relative overflow-hidden">
                        {/* Blur simulator lines */}
                        <div className="space-y-2 w-full select-none pointer-events-none opacity-20 filter blur-[3px] py-2">
                          <div className="h-3 bg-zinc-600 rounded w-11/12" />
                          <div className="h-3 bg-zinc-600 rounded w-10/12" />
                          <div className="h-3 bg-zinc-600 rounded w-full" />
                        </div>

                        {/* Live Countdown Clock overlay */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center p-3 bg-white/70 backdrop-blur-[1px] space-y-1">
                          <div className="w-8 h-8 rounded-full bg-zinc-100 flex items-center justify-center text-zinc-400 mb-1">
                            <Clock className="w-4 h-4 animate-spin" />
                          </div>
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Membuka dalam:</span>
                          <span className="text-xs font-mono font-extrabold text-[#FF4D8D] bg-[#FFF0F3] border border-pink-100 px-3 py-1 rounded-full max-w-full text-center truncate">
                            {getCountdownString(letter.unlockDate)}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Footer Date and Delete btn */}
                    <div className="pt-3 border-t border-pink-50 flex items-center justify-between w-full">
                      <div className="text-[10px] font-bold text-gray-400 font-mono uppercase tracking-wider">
                        Buka: <span className="text-[#FF85B2] font-semibold">{letter.unlockDate}</span>
                      </div>

                      {!isReadOnly && (
                        <button
                          id={`delete-letter-btn-${letter.id}`}
                          onClick={() => {
                            if (confirm(`Yakin ingin menghapus surat cinta "${letter.title}"? 😢`)) {
                              onDeleteLetter(letter.id);
                            }
                          }}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 active:scale-95 transition-all cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus Surat</span>
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
