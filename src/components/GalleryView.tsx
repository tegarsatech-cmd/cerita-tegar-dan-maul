import React, { useState } from 'react';
import { Memory } from '../types';
import { Search, Film, Calendar, Trash2, ArrowLeft, ArrowRight, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import CinemaSlideshow from './CinemaSlideshow';

interface GalleryViewProps {
  memories: Memory[];
  onDeleteMemory: (id: string) => void;
  isReadOnly?: boolean;
}

export default function GalleryView({ memories, onDeleteMemory, isReadOnly }: GalleryViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [isSlideshowActive, setIsSlideshowActive] = useState(false);
  const itemsPerPage = 4;

  // Filter memories based on activeSearch
  const filteredMemories = memories.filter((mem) => {
    const titleMatch = mem.title.toLowerCase().includes(activeSearch.toLowerCase());
    const captionMatch = mem.caption.toLowerCase().includes(activeSearch.toLowerCase());
    return titleMatch || captionMatch;
  });

  // Calculate pagination bounds
  const totalPages = Math.ceil(filteredMemories.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedMemories = filteredMemories.slice(startIndex, startIndex + itemsPerPage);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveSearch(searchQuery);
    setCurrentPage(1); // reset to first page on search
  };

  const handleResetSearch = () => {
    setSearchQuery('');
    setActiveSearch('');
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center max-w-md mx-auto space-y-2">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-gray-800">Memory Gallery 📸</h2>
        <p className="text-xs text-gray-500 font-medium">
          Daftar album kenangan manis yang terekam sepanjang kebersamaan kita.
        </p>
      </div>

      {/* Search Bar & Cinema Button block */}
      <div className="bg-white/90 backdrop-blur-md p-4 rounded-3xl border border-pink-100 shadow-sm flex flex-col md:flex-row gap-4 items-center justify-between">
        <form onSubmit={handleSearchSubmit} className="w-full md:w-auto flex-1 flex gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
              <Search className="w-4 h-4" />
            </span>
            <input
              id="gallery-search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari foto berdasarkan judul atau caption..."
              className="w-full pl-10 pr-4 py-2.5 bg-[#FFF0F3]/50 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent transition-all placeholder:text-pink-300 text-gray-700 font-medium"
            />
          </div>
          <button
            id="search-btn"
            type="submit"
            className="bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-5 py-2.5 rounded-2xl text-xs font-semibold tracking-wide border border-black/10 active:scale-95 transition-all shadow-sm"
          >
            Cari
          </button>
          {activeSearch && (
            <button
              id="reset-search-btn"
              type="button"
              onClick={handleResetSearch}
              className="text-xs text-[#FF4D8D] hover:underline px-2"
            >
              Reset
            </button>
          )}
        </form>

        {/* Slideshow Trigger */}
        <button
          id="cinema-slideshow-btn"
          onClick={() => setIsSlideshowActive(true)}
          className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-[#FF85B2] to-rose-400 hover:from-[#FF4D8D] hover:to-[#FF85B2] text-white px-6 py-3 rounded-2xl text-xs font-bold tracking-wider border border-black/10 shadow-md shadow-pink-100 transition-all active:scale-95"
        >
          <Film className="w-4 h-4 animate-pulse" />
          <span>Slideshow Bioskop 🍿</span>
        </button>
      </div>

      {/* Grid of Photo Cards */}
      {paginatedMemories.length === 0 ? (
        <div className="bg-white/80 rounded-3xl p-12 text-center border border-pink-100 max-w-md mx-auto">
          <p className="text-sm font-semibold text-gray-500">
            Yah, kenangan yang kamu cari gak ketemu... 🔎
          </p>
          <p className="text-xs text-gray-400 mt-2">
            Coba ketik kata kunci yang lain atau tambah kenangan baru!
          </p>
          {activeSearch && (
            <button
              onClick={handleResetSearch}
              className="mt-4 bg-[#FFF0F3] hover:bg-pink-100 text-[#FF4D8D] px-4 py-2 rounded-xl text-xs font-semibold transition-all"
            >
              Kembali ke Galeri Utama
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {paginatedMemories.map((mem) => (
              <motion.div
                layout
                id={`memory-card-${mem.id}`}
                key={mem.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="bg-white rounded-3xl overflow-hidden border border-pink-100 shadow-sm hover:shadow-md transition-shadow group flex flex-col"
              >
                {/* Media Preview (Photo or Video) */}
                <div className="relative h-64 w-full bg-pink-50 overflow-hidden flex items-center justify-center">
                  {mem.mediaType === 'video' ? (
                    <video 
                      src={mem.mediaUrl} 
                      controls 
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <img
                      src={mem.mediaUrl}
                      alt={mem.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  {/* Absolute date badge */}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full shadow-sm border border-pink-100 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#FF85B2]" />
                    <span className="text-[10px] font-bold text-gray-700 font-mono">
                      {mem.date}
                    </span>
                  </div>
                </div>

                {/* Content body */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h3 className="font-serif text-lg font-bold text-[#FF4D8D]">
                      {mem.title}
                    </h3>
                    <p className="text-xs text-gray-500 leading-relaxed font-sans whitespace-pre-line">
                      "{mem.caption}"
                    </p>
                  </div>

                  {/* Metadata and Actions */}
                  <div className="pt-4 border-t border-pink-50 flex items-center justify-between">
                    <div className="text-[10px] font-medium text-gray-400">
                      Diunggah: <span className="font-mono">{mem.uploadDate}</span>
                    </div>

                    {!isReadOnly && (
                      <button
                        id={`delete-mem-${mem.id}`}
                        onClick={() => {
                          if (confirm(`Yakin ingin menghapus kenangan "${mem.title}"? 😢`)) {
                            onDeleteMemory(mem.id);
                          }
                        }}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-red-500 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-100 active:scale-95 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination controls */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 pt-4">
          <button
            id="prev-page-btn"
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
            className="flex items-center justify-center w-10 h-10 rounded-full border border-pink-200 bg-white hover:bg-pink-50 text-[#FF85B2] disabled:opacity-40 disabled:hover:bg-white transition-all active:scale-90"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-gray-500 font-mono">
            Halaman {currentPage} dari {totalPages}
          </span>
          <button
            id="next-page-btn"
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
            className="flex items-center justify-center w-10 h-10 rounded-full border border-pink-200 bg-white hover:bg-pink-50 text-[#FF85B2] disabled:opacity-40 disabled:hover:bg-white transition-all active:scale-90"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Fullscreen Cinema Slideshow overlay */}
      {isSlideshowActive && (
        <CinemaSlideshow
          memories={memories}
          onClose={() => setIsSlideshowActive(false)}
        />
      )}
    </div>
  );
}
