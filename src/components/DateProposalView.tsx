import React, { useState, useEffect } from 'react';
import { DateProposal, User } from '../types';
import { Calendar, Clock, MapPin, Shirt, Heart, Sparkles, PlusCircle, Check, X, CalendarHeart, MessageCircle, AlertCircle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

interface DateProposalViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

const PRESET_PROPOSALS: Omit<DateProposal, 'id' | 'createdAt' | 'updatedAt'>[] = [];

export default function DateProposalView({ currentUser, isReadOnly }: DateProposalViewProps) {
  const [proposals, setProposals] = useFirestoreSync<DateProposal[]>(
    'date_proposals',
    PRESET_PROPOSALS.map((p, idx) => ({
      ...p,
      id: `date-prop-${idx}-init`,
      createdAt: '2026-07-01',
      updatedAt: '2026-07-01',
    })),
    isReadOnly
  );

  const [activeFilter, setActiveFilter] = useState<'all' | 'pending' | 'accepted' | 'declined'>('all');
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [proposedDate, setProposedDate] = useState('');
  const [proposedTime, setProposedTime] = useState('');
  const [location, setLocation] = useState('');
  const [dresscode, setDresscode] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Reaction modals
  const [respondingProposalId, setRespondingProposalId] = useState<string | null>(null);
  const [responseStatus, setResponseStatus] = useState<'accepted' | 'declined'>('accepted');
  const [partnerNote, setPartnerNote] = useState('');
  const [celebrationProposal, setCelebrationProposal] = useState<DateProposal | null>(null);

  const handleCreateProposal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !proposedDate || !proposedTime || !location.trim()) {
      setError('Harap isi Judul, Tanggal, Jam, dan Lokasi kencannya ya sayang! 💕');
      return;
    }

    const currentRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const partnerRole = currentRole === 'tegar' ? 'maul' : 'tegar';

    const newProp: DateProposal = {
      id: `date-prop-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      proposedDate,
      proposedTime,
      location: location.trim(),
      dresscode: dresscode.trim() || undefined,
      creator: currentRole,
      partner: partnerRole,
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
    };

    setProposals((prev) => [newProp, ...prev]);
    setTitle('');
    setDescription('');
    setProposedDate('');
    setProposedTime('');
    setLocation('');
    setDresscode('');
    setShowAddForm(false);
    setError(null);
  };

  const handleDeleteProposal = (id: string, propTitle: string) => {
    if (isReadOnly) return;
    if (confirm(`Hapus rencana kencan "${propTitle}"?`)) {
      setProposals((prev) => prev.filter((p) => p.id !== id));
    }
  };

  const handleRespondSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!respondingProposalId) return;

    let targetProp: DateProposal | null = null;

    setProposals((prev) =>
      prev.map((p) => {
        if (p.id === respondingProposalId) {
          const updated = {
            ...p,
            status: responseStatus,
            partnerNote: partnerNote.trim() || undefined,
            updatedAt: new Date().toISOString().split('T')[0],
          };
          targetProp = updated;
          return updated;
        }
        return p;
      })
    );

    if (responseStatus === 'accepted' && targetProp) {
      setCelebrationProposal(targetProp);
    }

    setRespondingProposalId(null);
    setPartnerNote('');
  };

  const filteredProposals = proposals.filter((p) => {
    if (activeFilter === 'all') return true;
    return p.status === activeFilter;
  });

  return (
    <div className="space-y-6">
      {/* Celebration Modal Overlay when a Date is Accepted */}
      <AnimatePresence>
        {celebrationProposal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/75 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            <motion.div
              initial={{ scale: 0.3, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.3, y: 50 }}
              className="bg-white rounded-3xl p-8 max-w-md border-4 border-emerald-400 shadow-2xl relative overflow-hidden"
            >
              {/* Floating Heart particles */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(15)].map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ y: '110%', x: `${Math.random() * 100}%`, scale: 0.6 + Math.random() }}
                    animate={{ y: '-15%', rotate: Math.random() * 360 }}
                    transition={{ duration: 2.5 + Math.random() * 1.5, repeat: Infinity, ease: 'linear' }}
                    className="absolute text-rose-500 opacity-70 text-xl"
                  >
                    ❤️
                  </motion.span>
                ))}
              </div>

              <span className="text-7xl animate-bounce inline-block mb-3">🌹🗺️🥂🥳</span>
              <h3 className="font-serif text-2xl font-black text-emerald-600 tracking-tight">Kencan Resmi Disetujui!</h3>
              <p className="text-xs text-gray-500 font-bold mt-1.5 uppercase tracking-widest">
                Prepare your outfit and hearts! 💕
              </p>

              <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 my-4 space-y-2 text-left">
                <h4 className="text-sm font-extrabold text-emerald-800">{celebrationProposal.title}</h4>
                <div className="text-[11px] text-gray-600 space-y-1 font-sans">
                  <p className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5 text-emerald-500" /> {celebrationProposal.proposedDate}</p>
                  <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-emerald-500" /> {celebrationProposal.proposedTime} WIB</p>
                  <p className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-emerald-500" /> {celebrationProposal.location}</p>
                </div>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed italic">
                "{celebrationProposal.partnerNote || 'Yeeey, nggak sabar mau jalan bareng kamu! 😍'}"
              </p>

              <button
                onClick={() => setCelebrationProposal(null)}
                className="mt-6 w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl text-xs font-black tracking-widest uppercase cursor-pointer transition-all border border-black/10 active:scale-95 shadow-md shadow-emerald-100"
              >
                Let's Go! Gak Sabar! 🥰💖
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Response Note Picker Modal */}
      <AnimatePresence>
        {respondingProposalId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl p-6 max-w-sm w-full border border-pink-100 shadow-xl space-y-4"
            >
              <div className="text-center select-none">
                <span className="text-3xl">💌</span>
                <h3 className="font-serif text-lg font-bold text-gray-800 mt-2">
                  {responseStatus === 'accepted' ? 'Terima Ajakan Kencan 😍' : 'Minta Atur Ulang Tanggal 🥺'}
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  Berikan pesan manis atau saran tambahan untuk pasanganmu!
                </p>
              </div>

              <form onSubmit={handleRespondSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Pesan Tambahan:</label>
                  <textarea
                    value={partnerNote}
                    onChange={(e) => setPartnerNote(e.target.value)}
                    placeholder={responseStatus === 'accepted' ? "Contoh: Mau bangeeet! Aku dandan yang cantik/ganteng ya! 🥰" : "Contoh: Tanggal segitu aku ada acara keluarga sayang, kalau minggu depannya gimana? 🥺"}
                    rows={3}
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans"
                    required
                  />
                </div>

                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRespondingProposalId(null)}
                    className="flex-1 py-2.5 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-2xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className={`flex-1 py-2.5 text-white rounded-2xl text-xs font-bold transition-all cursor-pointer border border-black/10 shadow-sm ${
                      responseStatus === 'accepted'
                        ? 'bg-emerald-500 hover:bg-emerald-600 shadow-emerald-50'
                        : 'bg-rose-400 hover:bg-rose-500 shadow-rose-50'
                    }`}
                  >
                    Kirim Jawaban 💌
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <div className="text-center max-w-xl mx-auto space-y-2 select-none">
        <div className="inline-flex items-center gap-1.5 bg-[#FFF0F3] border border-pink-100 text-[#FF4D8D] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          <CalendarHeart className="w-3.5 h-3.5 animate-bounce" />
          <span>Rencana & Janji Kencan Romantis</span>
        </div>
        <h2 className="font-serif text-3xl font-extrabold text-gray-800">Pengen Ngedate? 🌹🗺️</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Punya rencana jalan-jalan seru, nonton bioskop, atau dinner romantis? Kirimkan proposal kencan gemas ini agar pasanganmu bisa langsung menyetujui!
        </p>
      </div>

      {/* Stats Board & Create Button */}
      <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-pink-50 shadow-sm select-none">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-xl">
            💌
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Status Janji Temu</p>
            <p className="text-xs font-bold text-gray-600">
              Ada <span className="text-emerald-500 font-black">{proposals.filter(p => p.status === 'accepted').length} rencana</span> disetujui, dan <span className="text-[#FF85B2] font-black">{proposals.filter(p => p.status === 'pending').length} menunggu jawaban</span>!
            </p>
          </div>
        </div>

        {!isReadOnly && currentUser.role !== 'visitor' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#FF85B2] to-rose-400 hover:from-[#FF4D8D] hover:to-[#FF85B2] text-white px-5 py-2.5 rounded-2xl text-xs font-bold shadow-md shadow-pink-100 active:scale-95 transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Buat Ajakan Kencan ✨</span>
          </button>
        )}
      </div>

      {/* Add Proposal Form */}
      <AnimatePresence>
        {showAddForm && !isReadOnly && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-xl mx-auto overflow-hidden"
          >
            <form
              onSubmit={handleCreateProposal}
              className="bg-white rounded-3xl p-5 border border-pink-100 shadow-md space-y-4"
            >
              <h3 className="text-sm font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5 select-none">
                <Sparkles className="w-4.5 h-4.5 text-[#FF85B2] animate-spin" />
                <span>Rancang Rencana Kencan Sempurna:</span>
              </h3>

              {error && (
                <p className="text-[11px] text-red-500 font-bold bg-red-50 px-3 py-1.5 rounded-xl border border-red-100 select-none flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </p>
              )}

              <div className="space-y-3 font-sans">
                {/* Title */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Nama Kegiatan Kencan / Ide Jalan:</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Nonton Bioskop Film Romantis Baru & Makan Sushi 🍿🍣"
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Deskripsi / Detail Keseruan:</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tulis bayangan keseruan kencannya di sini ya sayang... Misal: Ceritakan menu makanan apa yang mau dicoba!"
                    rows={2.5}
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300"
                  />
                </div>

                {/* Date and Time Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Tanggal Rencana:</label>
                    <input
                      type="date"
                      value={proposedDate}
                      onChange={(e) => setProposedDate(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 text-gray-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Waktu / Jam Mulai:</label>
                    <input
                      type="time"
                      value={proposedTime}
                      onChange={(e) => setProposedTime(e.target.value)}
                      className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 text-gray-600"
                    />
                  </div>
                </div>

                {/* Location and Dresscode Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Tempat / Lokasi Temu:</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 w-3.5 h-3.5 text-pink-300" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="Contoh: Grand Indonesia Mall / Taman Kota"
                        className="w-full pl-8 pr-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Dresscode / Pakaian (Opsional):</label>
                    <div className="relative">
                      <Shirt className="absolute left-3 top-2.5 w-3.5 h-3.5 text-pink-300" />
                      <input
                        type="text"
                        value={dresscode}
                        onChange={(e) => setDresscode(e.target.value)}
                        placeholder="Contoh: Serba Putih / Kaos Pastel Gemas"
                        className="w-full pl-8 pr-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300"
                      />
                    </div>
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
                  Kirim Ajakan Kencan 💌
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filters Sub-tabs */}
      <div className="max-w-4xl mx-auto flex justify-center select-none">
        <div className="flex bg-[#FFF0F3]/60 p-1 rounded-2xl border border-pink-50 gap-1 overflow-x-auto">
          {[
            { id: 'all', label: 'Semua Rencana 🗺️' },
            { id: 'pending', label: 'Menunggu Jawaban ⏳' },
            { id: 'accepted', label: 'Disetujui 😍' },
            { id: 'declined', label: 'Dijadwalkan Ulang 🥺' },
          ].map((filt) => (
            <button
              key={filt.id}
              onClick={() => setActiveFilter(filt.id as any)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                activeFilter === filt.id
                  ? 'bg-[#FF85B2] text-white shadow-sm'
                  : 'text-gray-500 hover:text-[#FF4D8D]'
              }`}
            >
              {filt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Proposals Grid */}
      <div className="max-w-4xl mx-auto">
        {filteredProposals.length === 0 ? (
          <div className="text-center bg-white/70 backdrop-blur-md rounded-3xl p-12 border border-dashed border-pink-200 shadow-sm select-none">
            <p className="text-3xl">🌹</p>
            <h4 className="font-serif text-lg font-bold text-gray-600 mt-2">Belum ada proposal kencan di sini</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
              Cobalah buat rancangan kencan baru yang romantis di atas untuk mengajak pasanganmu ya sayang!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredProposals.map((prop) => {
                const isCreator = currentUser.role === prop.creator || (currentUser.role === 'visitor' && prop.creator === 'tegar');
                const isPartner = currentUser.role === prop.partner || (currentUser.role === 'visitor' && prop.partner === 'maul');

                return (
                  <motion.div
                    key={prop.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className={`bg-white rounded-3xl border shadow-sm flex flex-col justify-between overflow-hidden relative ${
                      prop.status === 'accepted'
                        ? 'border-emerald-100 ring-2 ring-emerald-50/50'
                        : prop.status === 'declined'
                        ? 'border-rose-100 opacity-80'
                        : 'border-pink-100'
                    }`}
                  >
                    {/* Status corner badge */}
                    <div className="absolute top-4 right-4 z-10 select-none">
                      {prop.status === 'accepted' && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-600 border border-emerald-100 px-2.5 py-1 rounded-full flex items-center gap-0.5 shadow-sm">
                          ● DISETUJUI 😍
                        </span>
                      )}
                      {prop.status === 'declined' && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-rose-50 text-rose-500 border border-rose-100 px-2.5 py-1 rounded-full flex items-center gap-0.5 shadow-sm">
                          ● RESCHEDULE 🥺
                        </span>
                      )}
                      {prop.status === 'pending' && (
                        <span className="text-[9px] font-black uppercase tracking-wider bg-amber-50 text-amber-600 border border-amber-100 px-2.5 py-1 rounded-full flex items-center gap-0.5 shadow-sm animate-pulse">
                          ● MENUNGGU JAWABAN ⏳
                        </span>
                      )}
                    </div>

                    {/* Card Content */}
                    <div className="p-5.5 space-y-4">
                      {/* Creator info */}
                      <div className="flex items-center gap-2 select-none">
                        <span className="text-2xl">🌹</span>
                        <div>
                          <p className="text-[8px] font-mono text-gray-300 uppercase tracking-widest leading-none">PROPOSAL DARI</p>
                          <p className="text-[10px] font-bold text-gray-500 leading-tight">
                            {prop.creator === 'tegar' ? '👦 Tegar' : '👧 Maul'}
                          </p>
                        </div>
                      </div>

                      {/* Title & Description */}
                      <div className="space-y-1.5">
                        <h3 className="font-serif text-base font-extrabold text-gray-800 leading-snug">
                          {prop.title}
                        </h3>
                        {prop.description && (
                          <p className="text-xs text-gray-500 leading-relaxed font-sans">
                            {prop.description}
                          </p>
                        )}
                      </div>

                      {/* Schedule info block */}
                      <div className="bg-pink-50/20 border border-pink-100/20 rounded-2xl p-3.5 space-y-2 select-none font-sans">
                        <div className="grid grid-cols-2 gap-2 text-[11px] text-gray-600">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-pink-400" />
                            <span>{prop.proposedDate}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-pink-400" />
                            <span>{prop.proposedTime} WIB</span>
                          </div>
                        </div>

                        <div className="text-[11px] text-gray-600 flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-pink-400 flex-shrink-0" />
                          <span className="truncate" title={prop.location}>{prop.location}</span>
                        </div>

                        {prop.dresscode && (
                          <div className="text-[11px] text-gray-500 flex items-center gap-1.5">
                            <Shirt className="w-3.5 h-3.5 text-pink-400 flex-shrink-0" />
                            <span className="truncate italic">Dresscode: {prop.dresscode}</span>
                          </div>
                        )}
                      </div>

                      {/* Partner Reply Message Note */}
                      {prop.partnerNote && (
                        <div className="border-t border-dashed border-gray-100 pt-3 select-none">
                          <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1 flex items-center gap-1">
                            <MessageCircle className="w-3 h-3 text-pink-300" />
                            <span>Tanggapan {prop.partner === 'tegar' ? 'Tegar' : 'Maul'}:</span>
                          </p>
                          <p className="text-xs text-gray-600 leading-relaxed italic bg-gray-50/50 p-2.5 rounded-xl border border-gray-100">
                            "{prop.partnerNote}"
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Action footer block */}
                    <div className="bg-[#FFF8F9]/50 px-5.5 py-3 border-t border-gray-50/70 flex items-center justify-between gap-3 select-none">
                      <div className="flex-1">
                        {/* If status is pending and currentUser is the receiving partner, show action buttons */}
                        {prop.status === 'pending' && isPartner && !isReadOnly ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setRespondingProposalId(prop.id);
                                setResponseStatus('declined');
                              }}
                              className="flex-1 py-2 bg-rose-100 hover:bg-rose-200 text-rose-600 rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 text-center flex items-center justify-center gap-1 border border-rose-200"
                            >
                              <X className="w-3.5 h-3.5" />
                              <span>Reschedule</span>
                            </button>
                            <button
                              onClick={() => {
                                setRespondingProposalId(prop.id);
                                setResponseStatus('accepted');
                              }}
                              className="flex-1 py-2 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-xl text-xs font-bold transition-all cursor-pointer active:scale-95 text-center flex items-center justify-center gap-1 border border-black/10 shadow-sm"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Setuju! 😍</span>
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] font-bold text-gray-400 italic block py-1.5 text-center">
                            {prop.status === 'pending'
                              ? `Menunggu tanggapan ${prop.partner === 'tegar' ? 'Tegar' : 'Maul'}... ⏳`
                              : prop.status === 'accepted'
                              ? 'Kencan ini resmi disetujui! Yeeeey! 💕'
                              : 'Rencana kencan ini dijadwalkan ulang.'}
                          </span>
                        )}
                      </div>

                      {/* Delete option for proposal creator */}
                      {!isReadOnly && (prop.creator === currentUser.role || currentUser.role === 'visitor') && (
                        <button
                          onClick={() => handleDeleteProposal(prop.id, prop.title)}
                          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer"
                          title="Hapus Rencana"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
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
