import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  Heart, Sparkles, User as UserIcon, Cake, Palette, Music, BookOpen, Star, 
  Dribbble, Flame, HelpCircle, Save, Edit2, ShieldAlert, CheckCircle2, UserCheck,
  Camera, Upload, Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

// Define profile interface
export interface PartnerProfile {
  nickname: string;
  birthdate: string;
  hobby: string;
  favFood: string;
  favDrink: string;
  favColor: string;
  shoeSize: string;
  favSong: string;
  firstImpression: string;
  whatILove: string;
  bio: string;
  avatarEmoji: string;
  avatarImage?: string; // Base64 compressed image
}

interface CoupleIdentityViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

const DEFAULT_TEGAR_PROFILE: PartnerProfile = {
  nickname: 'Tegar',
  birthdate: '',
  hobby: '',
  favFood: '',
  favDrink: '',
  favColor: '',
  shoeSize: '',
  favSong: '',
  firstImpression: '',
  whatILove: '',
  bio: '',
  avatarEmoji: '👦',
};

const DEFAULT_MAUL_PROFILE: PartnerProfile = {
  nickname: 'Maul',
  birthdate: '',
  hobby: '',
  favFood: '',
  favDrink: '',
  favColor: '',
  shoeSize: '',
  favSong: '',
  firstImpression: '',
  whatILove: '',
  bio: '',
  avatarEmoji: '👧',
};

const EMOHI_OPTIONS = ['👦', '👧', '👨', '👩', '🦊', '🐰', '🐼', '🐱', '🦖', '🦁', '👑', '⭐️', '🍀', '💖'];

// Client-side lightweight image compression (Max 300px width/height, 0.7 quality)
const compressImage = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxDim = 300;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxDim) {
            height = Math.round(height * (maxDim / width));
            width = maxDim;
          }
        } else {
          if (height > maxDim) {
            width = Math.round(width * (maxDim / height));
            height = maxDim;
          }
        }
        
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error("Could not get canvas context"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.75);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
    };
    reader.onerror = (err) => reject(err);
  });
};

export default function CoupleIdentityView({ currentUser, isReadOnly }: CoupleIdentityViewProps) {
  // Firestore synchronized states
  const [tegarProfile, setTegarProfile] = useFirestoreSync<PartnerProfile>(
    'profile_tegar',
    DEFAULT_TEGAR_PROFILE,
    isReadOnly
  );

  const [maulProfile, setMaulProfile] = useFirestoreSync<PartnerProfile>(
    'profile_maul',
    DEFAULT_MAUL_PROFILE,
    isReadOnly
  );

  // Edit Mode states
  const [isEditingTegar, setIsEditingTegar] = useState(false);
  const [isEditingMaul, setIsEditingMaul] = useState(false);

  // Form states
  const [tegarForm, setTegarForm] = useState<PartnerProfile>({ ...tegarProfile });
  const [maulForm, setMaulForm] = useState<PartnerProfile>({ ...maulProfile });

  // Sync forms if profile updates externally
  useEffect(() => {
    setTegarForm({ ...tegarProfile });
  }, [tegarProfile]);

  useEffect(() => {
    setMaulForm({ ...maulProfile });
  }, [maulProfile]);

  // User role helpers
  const currentRole = currentUser?.role;
  const isTegar = currentRole === 'tegar';
  const isMaul = currentRole === 'maul';
  const isVisitor = currentRole === 'visitor';

  // Handler to save Tegar's profile
  const handleSaveTegar = () => {
    if (!tegarForm.nickname.trim()) {
      alert('Nama panggilan tidak boleh kosong sayang! ❤️');
      return;
    }
    setTegarProfile({ ...tegarForm });
    setIsEditingTegar(false);
  };

  // Handler to save Maul's profile
  const handleSaveMaul = () => {
    if (!maulForm.nickname.trim()) {
      alert('Nama panggilan tidak boleh kosong sayang! ❤️');
      return;
    }
    setMaulProfile({ ...maulForm });
    setIsEditingMaul(false);
  };

  // Image Upload handler
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, partner: 'tegar' | 'maul') => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const base64 = await compressImage(file);
      if (partner === 'tegar') {
        setTegarForm(prev => ({ ...prev, avatarImage: base64 }));
      } else {
        setMaulForm(prev => ({ ...prev, avatarImage: base64 }));
      }
    } catch (err) {
      console.error("Error compressing image:", err);
      alert("Oops! Gagal memproses gambar. Coba gambar lain ya sayang! ❤️");
    }
  };

  // Profile completion calculation
  const getCompletionPercentage = (profile: PartnerProfile) => {
    const fields = Object.values(profile);
    // Exclude avatarImage since it's optional
    const filledFields = fields.filter((val, idx) => {
      const keys = Object.keys(profile);
      if (keys[idx] === 'avatarImage') return false;
      return val && val.toString().trim() !== '';
    });
    // total fields for completion is fields minus 1 (avatarImage is not required for completion %)
    const totalFieldsCount = fields.includes(profile.avatarImage) ? fields.length - 1 : fields.length;
    return Math.min(100, Math.round((filledFields.length / totalFieldsCount) * 100));
  };

  const tegarCompletion = getCompletionPercentage(tegarProfile);
  const maulCompletion = getCompletionPercentage(maulProfile);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center max-w-lg mx-auto space-y-2">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-gray-800 flex items-center justify-center gap-2">
          <UserIcon className="w-7 h-7 text-[#FF85B2]" />
          <span>Kartu Identitas Kita 👤❤️</span>
        </h2>
        <p className="text-xs text-gray-500 font-medium leading-relaxed">
          Kenali pasanganmu lebih dalam! Kamu hanya bisa mengisi dan mengedit kartumu sendiri, sementara kartu pasanganmu bisa dibaca dengan manis. 🥰
        </p>
      </div>

      {/* Role Notice Indicator */}
      <div className="flex justify-center select-none">
        {isVisitor ? (
          <div className="bg-emerald-50 border border-emerald-150 text-[11px] font-bold text-emerald-700 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 shadow-sm">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Mode Pengunjung: Kamu boleh melihat kartu identitas lengkap Tegar & Maul! 💕 (Hanya Baca)</span>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-150 text-[11px] font-bold text-emerald-700 px-3 py-1.5 rounded-2xl flex items-center gap-1.5 shadow-sm">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Kamu masuk sebagai <strong className="capitalize">{currentRole}</strong>. Kamu berhak mengedit kartu identitasmu! ✨</span>
          </div>
        )}
      </div>

      {/* Profile Cards Container */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start max-w-5xl mx-auto">
        
        {/* ==================== CARD 1: TEGAR ==================== */}
        <motion.div 
          layout
          className="bg-white/95 backdrop-blur-md rounded-3xl border border-pink-100 shadow-sm overflow-hidden flex flex-col relative"
        >
          {/* Header BG Accent */}
          <div className="h-2.5 bg-gradient-to-r from-blue-300 to-indigo-400" />

          {/* Profile Card Body */}
          <div className="p-6 space-y-5">
            {/* Top Identity Meta */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {isEditingTegar ? (
                  tegarForm.avatarImage ? (
                    <img 
                      src={tegarForm.avatarImage} 
                      alt="Preview Tegar" 
                      className="w-14 h-14 object-cover rounded-2xl border-2 border-blue-200 shadow-inner shrink-0" 
                    />
                  ) : (
                    <span className="text-4xl p-1 bg-blue-50 rounded-2xl select-none w-14 h-14 flex items-center justify-center shrink-0">
                      {tegarForm.avatarEmoji}
                    </span>
                  )
                ) : (
                  tegarProfile.avatarImage ? (
                    <img 
                      src={tegarProfile.avatarImage} 
                      alt={tegarProfile.nickname} 
                      className="w-14 h-14 object-cover rounded-2xl border border-blue-100 shadow-sm shrink-0" 
                    />
                  ) : (
                    <span className="text-4xl p-1 bg-blue-50 rounded-2xl select-none w-14 h-14 flex items-center justify-center shrink-0">
                      {tegarProfile.avatarEmoji}
                    </span>
                  )
                )}
                <div>
                  <h3 className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1.5">
                    {tegarProfile.nickname}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-50 border border-blue-100 text-blue-600 font-sans font-bold uppercase tracking-wider select-none">
                      Tegar
                    </span>
                  </h3>
                  <p className="text-[10px] text-gray-400 font-medium">Melengkapi profil: {tegarCompletion}%</p>
                </div>
              </div>

              {/* Action Button: Edit / Save / Cancel */}
              {!isReadOnly && (isTegar || isVisitor) && (
                <div>
                  {isEditingTegar ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setTegarForm({ ...tegarProfile });
                          setIsEditingTegar(false);
                        }}
                        className="text-[10px] font-bold text-gray-400 hover:text-gray-600 bg-gray-50 border border-gray-150 px-2.5 py-1 rounded-xl cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleSaveTegar}
                        className="bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-transform active:scale-95 shadow-sm"
                      >
                        <Save className="w-3 h-3" />
                        Simpan
                      </button>
                    </div>
                  ) : (
                    isTegar && (
                      <button
                        onClick={() => setIsEditingTegar(true)}
                        className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 text-[10px] font-bold px-3 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                      >
                        <Edit2 className="w-3 h-3" />
                        Edit Kartuku
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Completion Progress Bar */}
            <div className="w-full bg-gray-50 rounded-full h-1.5 relative overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-blue-400 to-indigo-500 transition-all duration-700" 
                style={{ width: `${tegarCompletion}%` }}
              />
            </div>

            <hr className="border-pink-50/50" />

            {/* Editable Content OR Display Content */}
            {isEditingTegar ? (
              <div className="space-y-4 text-xs">
                {/* Avatar & Photo Selection */}
                <div className="bg-[#F8FAFC] border border-slate-100 p-3.5 rounded-2xl space-y-3 shadow-inner">
                  <div className="flex items-center gap-4">
                    {/* Visual Preview */}
                    <div className="relative shrink-0">
                      {tegarForm.avatarImage ? (
                        <img 
                          src={tegarForm.avatarImage} 
                          alt="Preview" 
                          className="w-16 h-16 object-cover rounded-2xl border-2 border-blue-200 shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-blue-50 border-2 border-blue-100 rounded-2xl flex items-center justify-center text-3xl select-none">
                          {tegarForm.avatarEmoji}
                        </div>
                      )}
                    </div>
                    {/* Action buttons */}
                    <div className="space-y-1.5 flex-1">
                      <span className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Foto Profil Custom</span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => document.getElementById('tegar-photo-upload-edit')?.click()}
                          className="bg-blue-500 hover:bg-blue-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                        >
                          <Upload className="w-3 h-3" />
                          Upload Foto
                        </button>
                        {tegarForm.avatarImage && (
                          <button
                            type="button"
                            onClick={() => setTegarForm({ ...tegarForm, avatarImage: undefined })}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                          >
                            <Trash2 className="w-3 h-3" />
                            Gunakan Emoji
                          </button>
                        )}
                        <input 
                          id="tegar-photo-upload-edit" 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleImageUpload(e, 'tegar')}
                        />
                      </div>
                      <p className="text-[9px] text-gray-400">Pilih foto dari galerimu, kami akan sesuaikan ukurannya! ✨</p>
                    </div>
                  </div>

                  {/* Emoji selector as alternative if custom photo isn't used */}
                  {!tegarForm.avatarImage && (
                    <div className="pt-1.5 border-t border-slate-100">
                      <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Atau Pilih Karakter Emoji:</span>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1.5 bg-white rounded-xl border border-gray-100">
                        {EMOHI_OPTIONS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setTegarForm({ ...tegarForm, avatarEmoji: emoji })}
                            className={`text-xl p-1 rounded-lg transition-all ${
                              tegarForm.avatarEmoji === emoji ? 'bg-blue-100 border border-blue-300' : 'hover:bg-gray-50'
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Nickname & Birthdate */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Nama Panggilan:</label>
                    <input
                      type="text"
                      value={tegarForm.nickname}
                      onChange={(e) => setTegarForm({ ...tegarForm, nickname: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Tanggal Lahir:</label>
                    <input
                      type="date"
                      value={tegarForm.birthdate}
                      onChange={(e) => setTegarForm({ ...tegarForm, birthdate: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Hobby & Fav Food */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Hobi:</label>
                    <input
                      type="text"
                      value={tegarForm.hobby}
                      onChange={(e) => setTegarForm({ ...tegarForm, hobby: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                      placeholder="e.g. Gaming"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Makanan Favorit:</label>
                    <input
                      type="text"
                      value={tegarForm.favFood}
                      onChange={(e) => setTegarForm({ ...tegarForm, favFood: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                      placeholder="e.g. Sate"
                    />
                  </div>
                </div>

                {/* Fav Drink & Fav Color */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Minuman Favorit:</label>
                    <input
                      type="text"
                      value={tegarForm.favDrink}
                      onChange={(e) => setTegarForm({ ...tegarForm, favDrink: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                      placeholder="e.g. Matcha"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Warna Favorit & Ukuran Sepatu:</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={tegarForm.favColor}
                        onChange={(e) => setTegarForm({ ...tegarForm, favColor: e.target.value })}
                        className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                        placeholder="Warna"
                      />
                      <input
                        type="text"
                        value={tegarForm.shoeSize}
                        onChange={(e) => setTegarForm({ ...tegarForm, shoeSize: e.target.value })}
                        className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                        placeholder="Sepatu"
                      />
                    </div>
                  </div>
                </div>

                {/* Fav Song */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Lagu Favorit:</label>
                  <input
                    type="text"
                    value={tegarForm.favSong}
                    onChange={(e) => setTegarForm({ ...tegarForm, favSong: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    placeholder="Judul Lagu & Penyanyi"
                  />
                </div>

                {/* Bio / Slogan */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Bio / Slogan Cinta:</label>
                  <input
                    type="text"
                    value={tegarForm.bio}
                    onChange={(e) => setTegarForm({ ...tegarForm, bio: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none"
                    placeholder="Kata-kata mutiaramu..."
                  />
                </div>

                {/* First Impression */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Kesan Pertama tentang Maul:</label>
                  <textarea
                    rows={2}
                    value={tegarForm.firstImpression}
                    onChange={(e) => setTegarForm({ ...tegarForm, firstImpression: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none leading-relaxed text-xs"
                    placeholder="Pas pertama ketemu, kamu kelihatannya..."
                  />
                </div>

                {/* What I Love Most */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Hal Paling Aku Suka dari Maul:</label>
                  <textarea
                    rows={2}
                    value={tegarForm.whatILove}
                    onChange={(e) => setTegarForm({ ...tegarForm, whatILove: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-blue-400 focus:outline-none leading-relaxed text-xs"
                    placeholder="Aku suka banget kalau kamu..."
                  />
                </div>

              </div>
            ) : (
              /* Display mode for Tegar's profile */
              <div className="space-y-4 text-xs">
                {/* Short Bio Slogan */}
                {tegarProfile.bio && (
                  <div className="bg-blue-50/30 border border-blue-100/50 p-3 rounded-2xl italic text-gray-600 font-medium text-center relative select-none">
                    <span className="text-xl text-blue-300 absolute -top-2 left-3">“</span>
                    "{tegarProfile.bio}"
                    <span className="text-xl text-blue-300 absolute -bottom-5 right-3">”</span>
                  </div>
                )}

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Cake className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Lahir</span>
                      <span className="font-semibold text-gray-700">{tegarProfile.birthdate || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Dribbble className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Hobi</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]">{tegarProfile.hobby || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Flame className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Makanan Fav</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]">{tegarProfile.favFood || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Star className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Minuman Fav</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]">{tegarProfile.favDrink || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Palette className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Warna & Sepatu</span>
                      <span className="font-semibold text-gray-700">
                        {tegarProfile.favColor || '-'} (Sz: {tegarProfile.shoeSize || '-'})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Music className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Lagu Terfavorit</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]" title={tegarProfile.favSong}>
                        {tegarProfile.favSong || '-'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Full-width Questions */}
                <div className="space-y-2.5 pt-2">
                  <div className="p-3 bg-blue-50/10 border border-blue-100/30 rounded-2xl">
                    <span className="block text-[9px] font-extrabold text-blue-600 uppercase tracking-wide mb-1 flex items-center gap-1 select-none">
                      <BookOpen className="w-3 h-3 text-blue-500" />
                      Kesan Pertama Tentang Maul 🌸
                    </span>
                    <p className="text-gray-700 italic font-medium leading-relaxed">
                      {tegarProfile.firstImpression ? `"${tegarProfile.firstImpression}"` : 'Belum diisi...'}
                    </p>
                  </div>

                  <div className="p-3 bg-blue-50/10 border border-blue-100/30 rounded-2xl">
                    <span className="block text-[9px] font-extrabold text-indigo-600 uppercase tracking-wide mb-1 flex items-center gap-1 select-none">
                      <Heart className="w-3 h-3 text-indigo-500" />
                      Hal Paling Aku Suka dari Maul 💕
                    </span>
                    <p className="text-gray-700 italic font-medium leading-relaxed">
                      {tegarProfile.whatILove ? `"${tegarProfile.whatILove}"` : 'Belum diisi...'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* ==================== CARD 2: MAUL ==================== */}
        <motion.div 
          layout
          className="bg-white/95 backdrop-blur-md rounded-3xl border border-pink-100 shadow-sm overflow-hidden flex flex-col relative"
        >
          {/* Header BG Accent */}
          <div className="h-2.5 bg-gradient-to-r from-pink-300 to-rose-400" />

          {/* Profile Card Body */}
          <div className="p-6 space-y-5">
            {/* Top Identity Meta */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {isEditingMaul ? (
                  maulForm.avatarImage ? (
                    <img 
                      src={maulForm.avatarImage} 
                      alt="Preview Maul" 
                      className="w-14 h-14 object-cover rounded-2xl border-2 border-pink-200 shadow-inner shrink-0" 
                    />
                  ) : (
                    <span className="text-4xl p-1 bg-pink-50 rounded-2xl select-none w-14 h-14 flex items-center justify-center shrink-0">
                      {maulForm.avatarEmoji}
                    </span>
                  )
                ) : (
                  maulProfile.avatarImage ? (
                    <img 
                      src={maulProfile.avatarImage} 
                      alt={maulProfile.nickname} 
                      className="w-14 h-14 object-cover rounded-2xl border border-pink-100 shadow-sm shrink-0" 
                    />
                  ) : (
                    <span className="text-4xl p-1 bg-pink-50 rounded-2xl select-none w-14 h-14 flex items-center justify-center shrink-0">
                      {maulProfile.avatarEmoji}
                    </span>
                  )
                )}
                <div>
                  <h3 className="font-serif text-lg font-bold text-gray-800 flex items-center gap-1.5">
                    {maulProfile.nickname}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-pink-50 border border-pink-100 text-pink-600 font-sans font-bold uppercase tracking-wider select-none">
                      Maul
                    </span>
                  </h3>
                  <p className="text-[10px] text-gray-400 font-medium">Melengkapi profil: {maulCompletion}%</p>
                </div>
              </div>

              {/* Action Button: Edit / Save / Cancel */}
              {!isReadOnly && (isMaul || isVisitor) && (
                <div>
                  {isEditingMaul ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setMaulForm({ ...maulProfile });
                          setIsEditingMaul(false);
                        }}
                        className="text-[10px] font-bold text-gray-400 hover:text-gray-600 bg-gray-50 border border-gray-150 px-2.5 py-1 rounded-xl cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleSaveMaul}
                        className="bg-pink-500 hover:bg-pink-600 text-white text-[10px] font-bold px-2.5 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-transform active:scale-95 shadow-sm"
                      >
                        <Save className="w-3 h-3" />
                        Simpan
                      </button>
                    </div>
                  ) : (
                    isMaul && (
                      <button
                        onClick={() => setIsEditingMaul(true)}
                        className="bg-pink-50 hover:bg-pink-100 text-pink-600 border border-pink-100 text-[10px] font-bold px-3 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                      >
                        <Edit2 className="w-3 h-3" />
                        Edit Kartuku
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            {/* Completion Progress Bar */}
            <div className="w-full bg-gray-50 rounded-full h-1.5 relative overflow-hidden">
              <div 
                className="h-full bg-gradient-to-r from-pink-400 to-rose-500 transition-all duration-700" 
                style={{ width: `${maulCompletion}%` }}
              />
            </div>

            <hr className="border-pink-50/50" />

            {/* Editable Content OR Display Content */}
            {isEditingMaul ? (
              <div className="space-y-4 text-xs">
                {/* Avatar & Photo Selection */}
                <div className="bg-[#F8FAFC] border border-slate-100 p-3.5 rounded-2xl space-y-3 shadow-inner">
                  <div className="flex items-center gap-4">
                    {/* Visual Preview */}
                    <div className="relative shrink-0">
                      {maulForm.avatarImage ? (
                        <img 
                          src={maulForm.avatarImage} 
                          alt="Preview" 
                          className="w-16 h-16 object-cover rounded-2xl border-2 border-pink-200 shadow-sm"
                        />
                      ) : (
                        <div className="w-16 h-16 bg-pink-50 border-2 border-pink-100 rounded-2xl flex items-center justify-center text-3xl select-none">
                          {maulForm.avatarEmoji}
                        </div>
                      )}
                    </div>
                    {/* Action buttons */}
                    <div className="space-y-1.5 flex-1">
                      <span className="block text-[10px] font-extrabold text-gray-400 uppercase tracking-wider">Foto Profil Custom</span>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => document.getElementById('maul-photo-upload-edit')?.click()}
                          className="bg-pink-500 hover:bg-pink-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95 shadow-sm"
                        >
                          <Upload className="w-3 h-3" />
                          Upload Foto
                        </button>
                        {maulForm.avatarImage && (
                          <button
                            type="button"
                            onClick={() => setMaulForm({ ...maulForm, avatarImage: undefined })}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-100 text-[10px] font-bold px-3 py-1.5 rounded-xl flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                          >
                            <Trash2 className="w-3 h-3" />
                            Gunakan Emoji
                          </button>
                        )}
                        <input 
                          id="maul-photo-upload-edit" 
                          type="file" 
                          accept="image/*" 
                          className="hidden" 
                          onChange={(e) => handleImageUpload(e, 'maul')}
                        />
                      </div>
                      <p className="text-[9px] text-gray-400">Pilih foto dari galerimu, kami akan sesuaikan ukurannya! ✨</p>
                    </div>
                  </div>

                  {/* Emoji selector as alternative if custom photo isn't used */}
                  {!maulForm.avatarImage && (
                    <div className="pt-1.5 border-t border-slate-100">
                      <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1.5">Atau Pilih Karakter Emoji:</span>
                      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-1.5 bg-white rounded-xl border border-gray-100">
                        {EMOHI_OPTIONS.map((emoji) => (
                          <button
                            key={emoji}
                            type="button"
                            onClick={() => setMaulForm({ ...maulForm, avatarEmoji: emoji })}
                            className={`text-xl p-1 rounded-lg transition-all ${
                              maulForm.avatarEmoji === emoji ? 'bg-pink-100 border border-pink-300' : 'hover:bg-gray-50'
                            }`}
                          >
                            {emoji}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Nickname & Birthdate */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Nama Panggilan:</label>
                    <input
                      type="text"
                      value={maulForm.nickname}
                      onChange={(e) => setMaulForm({ ...maulForm, nickname: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Tanggal Lahir:</label>
                    <input
                      type="date"
                      value={maulForm.birthdate}
                      onChange={(e) => setMaulForm({ ...maulForm, birthdate: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                    />
                  </div>
                </div>

                {/* Hobby & Fav Food */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Hobi:</label>
                    <input
                      type="text"
                      value={maulForm.hobby}
                      onChange={(e) => setMaulForm({ ...maulForm, hobby: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                      placeholder="e.g. Membaca"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Makanan Favorit:</label>
                    <input
                      type="text"
                      value={maulForm.favFood}
                      onChange={(e) => setMaulForm({ ...maulForm, favFood: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                      placeholder="e.g. Bakso"
                    />
                  </div>
                </div>

                {/* Fav Drink & Fav Color */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Minuman Favorit:</label>
                    <input
                      type="text"
                      value={maulForm.favDrink}
                      onChange={(e) => setMaulForm({ ...maulForm, favDrink: e.target.value })}
                      className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                      placeholder="e.g. Matcha"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Warna Favorit & Ukuran Sepatu:</label>
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="text"
                        value={maulForm.favColor}
                        onChange={(e) => setMaulForm({ ...maulForm, favColor: e.target.value })}
                        className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                        placeholder="Warna"
                      />
                      <input
                        type="text"
                        value={maulForm.shoeSize}
                        onChange={(e) => setMaulForm({ ...maulForm, shoeSize: e.target.value })}
                        className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                        placeholder="Sepatu"
                      />
                    </div>
                  </div>
                </div>

                {/* Fav Song */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Lagu Favorit:</label>
                  <input
                    type="text"
                    value={maulForm.favSong}
                    onChange={(e) => setMaulForm({ ...maulForm, favSong: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                    placeholder="Judul Lagu & Penyanyi"
                  />
                </div>

                {/* Bio / Slogan */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Bio / Slogan Cinta:</label>
                  <input
                    type="text"
                    value={maulForm.bio}
                    onChange={(e) => setMaulForm({ ...maulForm, bio: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none"
                    placeholder="Kata-kata mutiaramu..."
                  />
                </div>

                {/* First Impression */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Kesan Pertama tentang Tegar:</label>
                  <textarea
                    rows={2}
                    value={maulForm.firstImpression}
                    onChange={(e) => setMaulForm({ ...maulForm, firstImpression: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none leading-relaxed text-xs"
                    placeholder="Pas pertama ketemu, kamu kelihatannya..."
                  />
                </div>

                {/* What I Love Most */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Hal Paling Aku Suka dari Tegar:</label>
                  <textarea
                    rows={2}
                    value={maulForm.whatILove}
                    onChange={(e) => setMaulForm({ ...maulForm, whatILove: e.target.value })}
                    className="w-full p-2 border border-gray-150 rounded-xl focus:ring-1 focus:ring-pink-400 focus:outline-none leading-relaxed text-xs"
                    placeholder="Aku suka banget kalau kamu..."
                  />
                </div>

              </div>
            ) : (
              /* Display mode for Maul's profile */
              <div className="space-y-4 text-xs">
                {/* Short Bio Slogan */}
                {maulProfile.bio && (
                  <div className="bg-pink-50/30 border border-pink-100/50 p-3 rounded-2xl italic text-gray-600 font-medium text-center relative select-none">
                    <span className="text-xl text-pink-300 absolute -top-2 left-3">“</span>
                    "{maulProfile.bio}"
                    <span className="text-xl text-pink-300 absolute -bottom-5 right-3">”</span>
                  </div>
                )}

                {/* Info Grid */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Cake className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Lahir</span>
                      <span className="font-semibold text-gray-700">{maulProfile.birthdate || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Dribbble className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Hobi</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]">{maulProfile.hobby || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Flame className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Makanan Fav</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]">{maulProfile.favFood || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Star className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Minuman Fav</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]">{maulProfile.favDrink || '-'}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Palette className="w-4 h-4 text-[#FF85B2] shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Warna & Sepatu</span>
                      <span className="font-semibold text-gray-700">
                        {maulProfile.favColor || '-'} (Sz: {maulProfile.shoeSize || '-'})
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                    <Music className="w-4 h-4 text-pink-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-[9px] font-bold text-gray-400 uppercase">Lagu Terfavorit</span>
                      <span className="font-semibold text-gray-700 truncate block max-w-[130px]" title={maulProfile.favSong}>
                        {maulProfile.favSong || '-'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Full-width Questions */}
                <div className="space-y-2.5 pt-2">
                  <div className="p-3 bg-pink-50/10 border border-pink-100/30 rounded-2xl">
                    <span className="block text-[9px] font-extrabold text-pink-600 uppercase tracking-wide mb-1 flex items-center gap-1 select-none">
                      <BookOpen className="w-3 h-3 text-pink-500" />
                      Kesan Pertama Tentang Tegar 🌸
                    </span>
                    <p className="text-gray-700 italic font-medium leading-relaxed">
                      {maulProfile.firstImpression ? `"${maulProfile.firstImpression}"` : 'Belum diisi...'}
                    </p>
                  </div>

                  <div className="p-3 bg-pink-50/10 border border-pink-100/30 rounded-2xl">
                    <span className="block text-[9px] font-extrabold text-rose-600 uppercase tracking-wide mb-1 flex items-center gap-1 select-none">
                      <Heart className="w-3 h-3 text-rose-500" />
                      Hal Paling Aku Suka dari Tegar 💕
                    </span>
                    <p className="text-gray-700 italic font-medium leading-relaxed">
                      {maulProfile.whatILove ? `"${maulProfile.whatILove}"` : 'Belum diisi...'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>

      </div>

      {/* Sweet compatibility banner at the bottom when both profiles are complete */}
      {tegarCompletion === 100 && maulCompletion === 100 && (
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto bg-gradient-to-r from-pink-500 to-rose-400 rounded-3xl p-5 border border-pink-200 text-white shadow-md text-center space-y-2 select-none"
        >
          <div className="flex justify-center gap-1 text-2xl animate-bounce">💖✨👑✨💖</div>
          <h3 className="font-serif text-base font-black">Chemistry Kalian Terisi Sempurna!</h3>
          <p className="text-[11px] text-pink-50 font-medium leading-relaxed max-w-md mx-auto">
            Luar biasa! Tegar dan Maul telah mengisi seluruh kartu identitas masing-masing dengan lengkap. Terus jaga kehangatan, komunikasi, dan rasa saling memiliki ini ya! Bahagia selalu selamanya! 💕🏡
          </p>
        </motion.div>
      )}
    </div>
  );
}
