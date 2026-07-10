import React, { useState, useEffect } from 'react';
import { BucketListItem, User } from '../types';
import { CheckSquare, Square, PlusCircle, Trash2, Heart, Award, Compass, Gift, Sparkles, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

interface BucketListViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

const PRESET_BUCKET_ITEMS: Omit<BucketListItem, 'id' | 'createdAt'>[] = [];

const CATEGORIES = {
  all: { label: 'Semua Mimpi', color: 'bg-pink-100 text-[#FF4D8D]' },
  trip: { label: 'Perjalanan ✈️', color: 'bg-blue-50 text-blue-500 border-blue-100' },
  food: { label: 'Kuliner 🍜', color: 'bg-amber-50 text-amber-600 border-amber-100' },
  date: { label: 'Kencan 💖', color: 'bg-rose-50 text-rose-500 border-rose-100' },
  dream: { label: 'Mimpi Besar 🌠', color: 'bg-purple-50 text-purple-500 border-purple-100' },
};

export default function BucketListView({ currentUser, isReadOnly }: BucketListViewProps) {
  const [items, setItems] = useFirestoreSync<BucketListItem[]>(
    'bucket_list',
    PRESET_BUCKET_ITEMS.map((item, idx) => ({
      ...item,
      id: `bucket-${idx}-init`,
      createdAt: '2026-03-10',
    })),
    isReadOnly
  );

  const [activeFilter, setActiveFilter] = useState<'all' | 'uncompleted' | 'completed'>('all');
  const [activeCategory, setActiveCategory] = useState<keyof typeof CATEGORIES>('all');

  // Add Item form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<BucketListItem['category']>('date');
  const [error, setError] = useState<string | null>(null);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul impian tidak boleh kosong ya sayang! 😊');
      return;
    }

    const newItem: BucketListItem = {
      id: `bucket-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      category,
      isCompleted: false,
      addedBy: (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul',
      createdAt: new Date().toISOString().split('T')[0],
    };

    setItems((prev) => [newItem, ...prev]);
    setTitle('');
    setDescription('');
    setCategory('date');
    setShowAddForm(false);
    setError(null);
  };

  const toggleComplete = (id: string) => {
    if (isReadOnly) return;
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const isCompleted = !item.isCompleted;
          return {
            ...item,
            isCompleted,
            completedDate: isCompleted ? new Date().toISOString().split('T')[0] : undefined,
          };
        }
        return item;
      })
    );
  };

  const handleDeleteItem = (id: string, itemTitle: string) => {
    if (isReadOnly) return;
    if (confirm(`Yakin ingin menghapus impian "${itemTitle}" dari daftar kita? 🥺`)) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Filtered items
  const filteredItems = items.filter((item) => {
    const matchesFilter =
      activeFilter === 'all' ||
      (activeFilter === 'completed' && item.isCompleted) ||
      (activeFilter === 'uncompleted' && !item.isCompleted);
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    return matchesFilter && matchesCategory;
  });

  const completedCount = items.filter((i) => i.isCompleted).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Header Summary Card */}
      <div className="text-center max-w-xl mx-auto space-y-2 select-none">
        <div className="inline-flex items-center gap-1.5 bg-[#FFF0F3] border border-pink-100 text-[#FF4D8D] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          <Award className="w-3.5 h-3.5 animate-bounce" />
          <span>Daftar Impian Bersama</span>
        </div>
        <h2 className="font-serif text-3xl font-extrabold text-gray-800">Our Future Bucket List 🗺️</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Semua mimpi indah, petualangan seru, dan rencana kencan manis yang ingin kita capai bersama suatu hari nanti.
        </p>
      </div>

      {/* Progress Bar Panel */}
      <div className="bg-white/90 backdrop-blur-md p-5 rounded-3xl border border-pink-100 shadow-sm max-w-3xl mx-auto select-none">
        <div className="flex justify-between items-center mb-2.5">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-[#FF4D8D] fill-[#FF4D8D] animate-pulse" />
            <span className="text-xs font-bold text-gray-600 uppercase tracking-wider">Pencapaian Mimpi Kita</span>
          </div>
          <span className="text-xs font-extrabold text-[#FF4D8D] font-mono bg-pink-50 border border-pink-100 px-2.5 py-1 rounded-full">
            {completedCount} / {items.length} Mimpi Terwujud ({progressPercent}%)
          </span>
        </div>
        <div className="w-full bg-[#FFF0F3] rounded-full h-3 overflow-hidden border border-pink-50">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full bg-gradient-to-r from-[#FF85B2] via-[#FF4D8D] to-rose-400 rounded-full"
          />
        </div>
        <p className="text-[10px] text-gray-400 text-center font-semibold uppercase tracking-widest mt-2">
          {progressPercent === 100
            ? 'Luar biasa! Semua impian kita sudah tercapai! Cinta sejati selamanya! 🏆💍❤️'
            : 'Perlahan tapi pasti, kita wujudkan satu per satu cerita indah kita! 💞'}
        </p>
      </div>

      {/* Filter and Action Controls */}
      <div className="max-w-3xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* State Filters */}
        <div className="flex bg-[#FFF0F3]/50 p-1 rounded-2xl border border-pink-50 gap-1 overflow-x-auto self-center select-none">
          {[
            { id: 'all', label: 'Semua' },
            { id: 'uncompleted', label: 'Belum Terwujud ⏳' },
            { id: 'completed', label: 'Sudah Terwujud 🎉' },
          ].map((filt) => (
            <button
              key={filt.id}
              onClick={() => setActiveFilter(filt.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === filt.id
                  ? 'bg-[#FF85B2] text-white shadow-sm'
                  : 'text-gray-500 hover:text-[#FF4D8D] hover:bg-white/50'
              }`}
            >
              {filt.label}
            </button>
          ))}
        </div>

        {/* Add Bucket List Item button */}
        {!isReadOnly && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#FF85B2] to-rose-400 hover:from-[#FF4D8D] hover:to-[#FF85B2] text-white px-4 py-2 rounded-2xl text-xs font-bold shadow-md shadow-pink-100 active:scale-95 transition-all cursor-pointer self-center"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Tambah Impian Baru</span>
          </button>
        )}
      </div>

      {/* Add New Dream Collapsible Form */}
      <AnimatePresence>
        {showAddForm && !isReadOnly && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-xl mx-auto overflow-hidden"
          >
            <form
              onSubmit={handleAddItem}
              className="bg-white rounded-3xl p-5 border border-pink-100 shadow-md space-y-4 relative"
            >
              <h3 className="text-sm font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5 select-none">
                <Sparkles className="w-4 h-4 text-[#FF85B2] animate-spin" />
                <span>Rancang Impian Baru Bersama:</span>
              </h3>

              {error && (
                <p className="text-[11px] text-red-500 font-bold bg-red-50 px-3 py-1.5 rounded-xl border border-red-100">
                  {error}
                </p>
              )}

              <div className="space-y-3">
                {/* Title */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Nama Impian:</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Piknik di kebun raya Bogor 🧺"
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Detail Rencana / Deskripsi:</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tulis detail romantis... Mau bawa makanan apa saja? Naik transportasi apa?"
                    rows={2}
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans"
                  />
                </div>

                {/* Category selectors */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 select-none">Kategori Impian:</label>
                  <div className="grid grid-cols-4 gap-2">
                    {(Object.keys(CATEGORIES) as Array<keyof typeof CATEGORIES>)
                      .filter((c) => c !== 'all')
                      .map((catKey) => {
                        const isSel = category === catKey;
                        const label = CATEGORIES[catKey].label;
                        return (
                          <button
                            key={catKey}
                            type="button"
                            onClick={() => setCategory(catKey as any)}
                            className={`py-1.5 px-1 rounded-xl text-[10px] font-bold text-center border cursor-pointer transition-all ${
                              isSel
                                ? 'bg-[#FF85B2] text-white border-black/10 shadow-sm'
                                : 'bg-white border-gray-100 hover:border-pink-200 text-gray-500'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddForm(false);
                    setError(null);
                  }}
                  className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-2xl text-xs font-bold transition-all cursor-pointer uppercase select-none"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold transition-all border border-black/10 cursor-pointer shadow-sm shadow-pink-100 uppercase select-none"
                >
                  Simpan Impian ✨
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category filter pills */}
      <div className="max-w-3xl mx-auto flex flex-wrap justify-center gap-1.5 select-none">
        {(Object.keys(CATEGORIES) as Array<keyof typeof CATEGORIES>).map((catKey) => {
          const isSelected = activeCategory === catKey;
          const conf = CATEGORIES[catKey];
          return (
            <button
              key={catKey}
              onClick={() => setActiveCategory(catKey)}
              className={`px-3 py-1 rounded-full text-[10px] font-bold border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#FF85B2] text-white border-transparent shadow-sm'
                  : 'bg-white text-gray-500 hover:text-[#FF4D8D] border-gray-100 hover:border-pink-100'
              }`}
            >
              {conf.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid View */}
      <div className="max-w-3xl mx-auto">
        {filteredItems.length === 0 ? (
          <div className="text-center bg-white/70 backdrop-blur-md rounded-3xl p-12 border border-dashed border-pink-200 shadow-sm select-none">
            <p className="text-3xl">🏜️</p>
            <h4 className="font-serif text-lg font-bold text-gray-600 mt-2">Belum ada impian di daftar ini</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
              Silakan rancang mimpi baru kalian berdua atau ubah filter pencarianmu ya sayang!
            </p>
          </div>
        ) : (
          <div className="space-y-3.5">
            <AnimatePresence mode="popLayout">
              {filteredItems.map((item) => {
                const categoryInfo = CATEGORIES[item.category] || CATEGORIES.date;
                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className={`p-4 rounded-2xl border transition-all flex items-start gap-4 shadow-sm relative overflow-hidden bg-white/95 ${
                      item.isCompleted
                        ? 'border-green-100 hover:border-green-200'
                        : 'border-pink-50/70 hover:border-pink-200'
                    }`}
                  >
                    {/* Cute background decoration for completed items */}
                    {item.isCompleted && (
                      <div className="absolute right-0 top-0 bottom-0 w-1 bg-green-400 opacity-60" />
                    )}

                    {/* Interactive Checkbox */}
                    <button
                      type="button"
                      disabled={isReadOnly}
                      onClick={() => toggleComplete(item.id)}
                      className={`flex-shrink-0 mt-0.5 transition-colors cursor-pointer select-none ${
                        isReadOnly ? 'cursor-not-allowed opacity-70' : ''
                      }`}
                      title={item.isCompleted ? "Tandai belum tercapai" : "Tandai sudah tercapai!"}
                    >
                      {item.isCompleted ? (
                        <CheckSquare className="w-5.5 h-5.5 text-green-500 fill-green-50" />
                      ) : (
                        <Square className="w-5.5 h-5.5 text-[#FF85B2] hover:text-[#FF4D8D]" />
                      )}
                    </button>

                    {/* Content Detail */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3
                          className={`text-sm md:text-base font-extrabold font-serif truncate ${
                            item.isCompleted ? 'text-gray-400 line-through decoration-gray-300' : 'text-gray-800'
                          }`}
                        >
                          {item.title}
                        </h3>
                        <span className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full select-none border ${categoryInfo.color}`}>
                          {categoryInfo.label}
                        </span>
                      </div>

                      {item.description && (
                        <p
                          className={`text-xs ${
                            item.isCompleted ? 'text-gray-300 font-normal' : 'text-gray-500'
                          } leading-relaxed`}
                        >
                          {item.description}
                        </p>
                      )}

                      {/* Footer Info */}
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-[9px] font-bold font-mono uppercase tracking-wider text-gray-400">
                        <span>Ditulis oleh: <span className="text-[#FF85B2]">{item.addedBy}</span></span>
                        <span>Dibuat: <span className="font-mono font-medium">{item.createdAt}</span></span>
                        {item.isCompleted && item.completedDate && (
                          <span className="text-green-500 bg-green-50/70 border border-green-100 px-2 py-0.5 rounded-lg select-none">
                            Tercapai pada: <span className="font-mono">{item.completedDate}</span> 💖
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Delete action */}
                    {!isReadOnly && (
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id, item.title)}
                        className="p-1 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg active:scale-90 transition-all self-center cursor-pointer"
                        title="Hapus Impian"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
