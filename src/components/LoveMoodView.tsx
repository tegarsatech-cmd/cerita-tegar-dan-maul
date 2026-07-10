import React, { useState, useEffect } from 'react';
import { LoveMood, LoveMoodReaction, User } from '../types';
import { Heart, Sparkles, MessageCircle, Smile, RefreshCw, Send, SendHorizontal, Trash2, Award, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

interface LoveMoodViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

const PRESET_MOODS: Record<'tegar' | 'maul', LoveMood> = {
  tegar: {
    userRole: 'tegar',
    moodEmoji: '🥰',
    moodName: 'Bahagia / Kasih Sayang',
    note: '',
    updatedAt: '',
    reactions: [],
  },
  maul: {
    userRole: 'maul',
    moodEmoji: '🥰',
    moodName: 'Bahagia / Kasih Sayang',
    note: '',
    updatedAt: '',
    reactions: [],
  },
};

const MOOD_OPTIONS = [
  { emoji: '🥰', name: 'Bahagia / Kasih Sayang', desc: 'Merasa sangat dicintai dan menyayangi kamu!' },
  { emoji: '🥺', name: 'Kangen Berat', desc: 'Gak tahan pengen cepet-cepet ketemu kamu...' },
  { emoji: '🧸', name: 'Pengen Dimanja', desc: 'Manja mode: ON. Butuh perhatian ekstra hari ini!' },
  { emoji: '😩', name: 'Lelah / Capek', desc: 'Habis aktivitas berat, butuh disemangatin kamu...' },
  { emoji: '😤', name: 'Lagi Ngambek', desc: 'Butuh dibujuk dengan kata-kata romantis!' },
  { emoji: '😴', name: 'Ngantuk / Mager', desc: 'Mata merem, pengen bobo nyenyak ditemenin kamu.' },
];

const REACTION_TYPES = {
  hug: { emoji: '🤗', label: 'Kirim Pukpuk/Pelukan', color: 'bg-rose-100 hover:bg-rose-200 text-rose-600 border-rose-200' },
  kiss: { emoji: '💋', label: 'Kirim Cium Manis', color: 'bg-pink-100 hover:bg-pink-200 text-pink-600 border-pink-200' },
  heart: { emoji: '💖', label: 'Kirim Cinta', color: 'bg-red-100 hover:bg-red-200 text-red-600 border-red-200' },
  support: { emoji: '💪', label: 'Kirim Semangat', color: 'bg-blue-100 hover:bg-blue-200 text-blue-600 border-blue-200' },
  chocolate: { emoji: '🍫', label: 'Kirim Cokelat Manis', color: 'bg-amber-100 hover:bg-amber-200 text-amber-700 border-amber-200' },
};

export default function LoveMoodView({ currentUser, isReadOnly }: LoveMoodViewProps) {
  const [moods, setMoods] = useFirestoreSync<Record<'tegar' | 'maul', LoveMood>>(
    'love_moods',
    PRESET_MOODS,
    isReadOnly
  );

  // Editor forms
  const [selectedEmoji, setSelectedEmoji] = useState('🥰');
  const [selectedMoodName, setSelectedMoodName] = useState('Bahagia / Kasih Sayang');
  const [noteText, setNoteText] = useState('');
  const [showNotification, setShowNotification] = useState<string | null>(null);

  // Sync inputs with currentUser's existing mood when component mounts or updates
  useEffect(() => {
    const myRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const myCurrentMood = moods[myRole];
    if (myCurrentMood) {
      setSelectedEmoji(myCurrentMood.moodEmoji);
      setSelectedMoodName(myCurrentMood.moodName);
      setNoteText(myCurrentMood.note || '');
    }
  }, [currentUser.role, moods]);

  // Handle Mood Update
  const handleUpdateMood = (e: React.FormEvent) => {
    e.preventDefault();
    if (isReadOnly) return;

    const myRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const nowStr = new Date().toISOString().split('T')[0];

    setMoods((prev) => {
      const existing = prev[myRole] || {
        userRole: myRole,
        moodEmoji: '🥰',
        moodName: 'Bahagia',
        note: '',
        updatedAt: nowStr,
        reactions: [],
      };

      const updated: LoveMood = {
        ...existing,
        moodEmoji: selectedEmoji,
        moodName: selectedMoodName,
        note: noteText.trim(),
        updatedAt: nowStr,
      };

      return {
        ...prev,
        [myRole]: updated,
      };
    });

    setShowNotification('Kabar perasaanmu berhasil di-update sayang! 💖');
    setTimeout(() => setShowNotification(null), 3000);
  };

  // Handle sending reaction to partner
  const handleSendReaction = (type: keyof typeof REACTION_TYPES) => {
    if (isReadOnly) return;
    const myRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const partnerRole = myRole === 'tegar' ? 'maul' : 'tegar';

    const newReaction: LoveMoodReaction = {
      id: `react-${Date.now()}`,
      senderRole: myRole,
      type,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setMoods((prev) => {
      const partnerMood = prev[partnerRole];
      if (!partnerMood) return prev;

      return {
        ...prev,
        [partnerRole]: {
          ...partnerMood,
          reactions: [...partnerMood.reactions, newReaction],
        },
      };
    });

    const reactionEmoji = REACTION_TYPES[type].emoji;
    setShowNotification(`Berhasil mengirimkan ${reactionEmoji} ke ${partnerRole === 'tegar' ? 'Tegar' : 'Maul'}! 💞`);
    setTimeout(() => setShowNotification(null), 3000);
  };

  // Clear all reactions from my mood
  const handleClearMyReactions = () => {
    if (isReadOnly) return;
    const myRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';

    setMoods((prev) => {
      const myMood = prev[myRole];
      if (!myMood) return prev;
      return {
        ...prev,
        [myRole]: {
          ...myMood,
          reactions: [],
        },
      };
    });
  };

  return (
    <div className="space-y-6">
      {/* Alert Banner */}
      <AnimatePresence>
        {showNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-5 inset-x-0 mx-auto w-fit max-w-sm z-50 pointer-events-none text-center"
          >
            <div className="bg-gradient-to-r from-[#FF85B2] to-rose-500 text-white font-bold text-xs px-5 py-3 rounded-full shadow-xl border border-white/20 inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-spin" />
              <span>{showNotification}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <div className="text-center max-w-xl mx-auto space-y-2 select-none">
        <div className="inline-flex items-center gap-1.5 bg-[#FFF0F3] border border-pink-100 text-[#FF4D8D] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          <Smile className="w-3.5 h-3.5 animate-bounce" />
          <span>Saling Berbagi Kabar Perasaan</span>
        </div>
        <h2 className="font-serif text-3xl font-extrabold text-gray-800">Love Mood Tracker 🧸💞</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Ketahui perasaan pasanganmu hari ini secara real-time. Kirimkan reaksi manis instan seperti pelukan, ciuman, atau cokelat untuk menghangatkan hatinya!
        </p>
      </div>

      {/* Side by Side Display of Tegar & Maul Mood */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* Tegar's Mood Card */}
        <motion.div
          initial={{ opacity: 0, x: -15 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/95 backdrop-blur-md rounded-3xl border border-pink-100 p-6 shadow-sm relative overflow-hidden flex flex-col justify-between h-[360px]"
        >
          {/* Decorative Corner Role badge */}
          <div className="absolute top-4 right-4 text-xs font-bold font-mono text-[#FF85B2] bg-pink-50 border border-pink-100/50 px-2.5 py-1 rounded-full select-none uppercase">
            👦 Tegar
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 select-none">
              <span className="text-6xl animate-pulse inline-block">{moods.tegar?.moodEmoji || '🥰'}</span>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Perasaan Tegar:</p>
                <h3 className="font-serif text-lg font-black text-gray-800">{moods.tegar?.moodName || 'Bahagia'}</h3>
                <span className="text-[9px] font-mono text-gray-400 font-semibold uppercase">Di-update: {moods.tegar?.updatedAt || 'Hari Ini'}</span>
              </div>
            </div>

            {/* Note text */}
            <div className="bg-pink-50/20 border border-pink-100/30 rounded-2xl p-4 min-h-[100px] max-h-[140px] overflow-y-auto">
              <p className="text-xs text-gray-600 leading-relaxed italic">
                "{moods.tegar?.note || 'Sedang sangat bahagia menjalani hari bersama Maul! ❤️'}"
              </p>
            </div>
          </div>

          {/* Partner reaction feedback container */}
          <div className="space-y-2 border-t border-gray-50 pt-4">
            <div className="flex items-center justify-between select-none">
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <span>Reaction Dari Maul:</span>
                <span className="text-pink-400 font-mono">({moods.tegar?.reactions?.length || 0})</span>
              </p>
              {currentUser.role === 'tegar' && (moods.tegar?.reactions?.length || 0) > 0 && (
                <button
                  onClick={handleClearMyReactions}
                  className="text-[9px] font-bold text-gray-400 hover:text-red-500 uppercase cursor-pointer transition-all"
                >
                  Bersihkan
                </button>
              )}
            </div>

            {/* Received reactions render */}
            <div className="flex flex-wrap gap-1.5 min-h-[35px] items-center">
              {(!moods.tegar?.reactions || moods.tegar.reactions.length === 0) ? (
                <p className="text-[10px] text-gray-300 font-mono italic">Belum ada kiriman cinta dari Maul...</p>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {moods.tegar.reactions.map((react, idx) => {
                    const iconEmoji = REACTION_TYPES[react.type]?.emoji || '💖';
                    return (
                      <motion.span
                        key={react.id || idx}
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.3, 1] }}
                        className="text-base cursor-default bg-[#FFF0F3] px-1.5 py-0.5 rounded-lg border border-pink-100"
                        title={`Dikirim oleh Maul`}
                      >
                        {iconEmoji}
                      </motion.span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Maul's Mood Card */}
        <motion.div
          initial={{ opacity: 0, x: 15 }}
          animate={{ opacity: 1, x: 0 }}
          className="bg-white/95 backdrop-blur-md rounded-3xl border border-pink-100 p-6 shadow-sm relative overflow-hidden flex flex-col justify-between h-[360px]"
        >
          {/* Decorative Corner Role badge */}
          <div className="absolute top-4 right-4 text-xs font-bold font-mono text-[#FF85B2] bg-pink-50 border border-pink-100/50 px-2.5 py-1 rounded-full select-none uppercase">
            👧 Maul
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-4 select-none">
              <span className="text-6xl animate-pulse inline-block">{moods.maul?.moodEmoji || '🥰'}</span>
              <div>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Perasaan Maul:</p>
                <h3 className="font-serif text-lg font-black text-gray-800">{moods.maul?.moodName || 'Happy & Manja'}</h3>
                <span className="text-[9px] font-mono text-gray-400 font-semibold uppercase">Di-update: {moods.maul?.updatedAt || 'Hari Ini'}</span>
              </div>
            </div>

            {/* Note text */}
            <div className="bg-pink-50/20 border border-pink-100/30 rounded-2xl p-4 min-h-[100px] max-h-[140px] overflow-y-auto">
              <p className="text-xs text-gray-600 leading-relaxed italic">
                "{moods.maul?.note || 'Sangat bersemangat menjalani petualangan cinta berdua! 🌸'}"
              </p>
            </div>
          </div>

          {/* Partner reaction feedback container */}
          <div className="space-y-2 border-t border-gray-50 pt-4">
            <div className="flex items-center justify-between select-none">
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1">
                <span>Reaction Dari Tegar:</span>
                <span className="text-pink-400 font-mono">({moods.maul?.reactions?.length || 0})</span>
              </p>
              {currentUser.role === 'maul' && (moods.maul?.reactions?.length || 0) > 0 && (
                <button
                  onClick={handleClearMyReactions}
                  className="text-[9px] font-bold text-gray-400 hover:text-red-500 uppercase cursor-pointer transition-all"
                >
                  Bersihkan
                </button>
              )}
            </div>

            {/* Received reactions render */}
            <div className="flex flex-wrap gap-1.5 min-h-[35px] items-center">
              {(!moods.maul?.reactions || moods.maul.reactions.length === 0) ? (
                <p className="text-[10px] text-gray-300 font-mono italic">Belum ada kiriman cinta dari Tegar...</p>
              ) : (
                <div className="flex flex-wrap gap-1">
                  {moods.maul.reactions.map((react, idx) => {
                    const iconEmoji = REACTION_TYPES[react.type]?.emoji || '💖';
                    return (
                      <motion.span
                        key={react.id || idx}
                        initial={{ scale: 0 }}
                        animate={{ scale: [1, 1.3, 1] }}
                        className="text-base cursor-default bg-[#FFF0F3] px-1.5 py-0.5 rounded-lg border border-pink-100"
                        title={`Dikirim oleh Tegar`}
                      >
                        {iconEmoji}
                      </motion.span>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Interactive Actions Grid: Send love reaction to your partner */}
      {!isReadOnly && currentUser.role !== 'visitor' && (
        <div className="max-w-4xl mx-auto bg-white/90 p-5 rounded-3xl border border-pink-100 shadow-sm space-y-3.5 select-none text-center">
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#FF4D8D] uppercase tracking-wider">
            <Zap className="w-4 h-4 text-[#FF85B2] animate-pulse" />
            <span>Kirim Reaksi Cepat untuk {currentUser.role === 'tegar' ? 'Maul' : 'Tegar'}! 🚀</span>
          </div>
          <p className="text-xs text-gray-400 max-w-md mx-auto">
            Ketuk tombol di bawah ini untuk langsung mengirimkan aksi romantis yang akan langsung muncul di kartu mood pasanganmu!
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {(Object.keys(REACTION_TYPES) as Array<keyof typeof REACTION_TYPES>).map((key) => {
              const rectConf = REACTION_TYPES[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSendReaction(key)}
                  className={`px-4.5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shadow-sm ${rectConf.color}`}
                >
                  <span className="text-base">{rectConf.emoji}</span>
                  <span>{rectConf.label.split(' ')[1] || 'Kirim'}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Love Mood Editor Form (For current logged-in user only) */}
      {!isReadOnly && currentUser.role !== 'visitor' ? (
        <div className="max-w-xl mx-auto">
          <form
            onSubmit={handleUpdateMood}
            className="bg-white rounded-3xl p-5 border border-pink-100 shadow-md space-y-4"
          >
            <h3 className="text-sm font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5 select-none">
              <Smile className="w-4.5 h-4.5 text-[#FF85B2] animate-pulse" />
              <span>Bagaimana Perasaanmu Saat Ini?</span>
            </h3>

            {/* Preset emoji picker */}
            <div className="space-y-2">
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none">
                Pilih Emoji & Status Mood Kamu:
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 select-none">
                {MOOD_OPTIONS.map((opt) => {
                  const isSelected = selectedEmoji === opt.emoji;
                  return (
                    <button
                      key={opt.emoji}
                      type="button"
                      onClick={() => {
                        setSelectedEmoji(opt.emoji);
                        setSelectedMoodName(opt.name);
                      }}
                      className={`py-2 rounded-2xl text-center border cursor-pointer transition-all active:scale-95 flex flex-col items-center justify-center gap-0.5 ${
                        isSelected
                          ? 'bg-[#FFF0F3] border-[#FF85B2] ring-1 ring-pink-100'
                          : 'bg-white border-gray-100 hover:border-pink-200 text-gray-500'
                      }`}
                      title={opt.desc}
                    >
                      <span className="text-2xl">{opt.emoji}</span>
                      <span className="text-[8px] font-extrabold font-sans uppercase tracking-tight text-gray-500 w-full truncate px-1 text-center">
                        {opt.name.split(' ')[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Note text area */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">
                Tulis Pesan Pendek / Alasan (Opsional):
              </label>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Bagikan apa yang kamu lakukan hari ini, kenapa kamu merasa seperti ini... Biar pasanganmu paham! 💖"
                rows={2}
                className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans leading-relaxed"
              />
            </div>

            {/* Form submission */}
            <div className="pt-1.5 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2.5 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-black tracking-widest uppercase cursor-pointer transition-all border border-black/10 active:scale-95 shadow-md shadow-pink-100 flex items-center gap-1.5"
              >
                <SendHorizontal className="w-3.5 h-3.5" />
                <span>Simpan Perasaan ✨</span>
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="max-w-xl mx-auto text-center select-none bg-gray-50/50 p-4 rounded-2xl border border-dashed border-gray-100">
          <p className="text-xs text-gray-400 font-medium">
            {isReadOnly
              ? 'Sesi Visitor / Guest hanya bisa membaca perkembangan mood romantis Tegar & Maul. 🔐💞'
              : 'Kamu masuk sebagai admin/moderator. Silakan login sebagai Tegar atau Maul untuk mengupdate perasaan! ❤️'}
          </p>
        </div>
      )}
    </div>
  );
}
