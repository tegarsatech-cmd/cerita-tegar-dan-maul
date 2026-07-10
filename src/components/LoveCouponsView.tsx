import React, { useState, useEffect } from 'react';
import { LoveCoupon, User } from '../types';
import { Gift, Heart, Calendar, PlusCircle, Check, Trash2, Award, Sparkles, Filter, Ticket, UserCheck, Coffee, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

interface LoveCouponsViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

const PRESET_COUPONS: Omit<LoveCoupon, 'id' | 'createdAt'>[] = [];

const COUPON_ICONS = {
  hug: { emoji: '🤗', bg: 'bg-rose-50 text-rose-500 border-rose-100', label: 'Pelukan' },
  food: { emoji: '🍰', bg: 'bg-amber-50 text-amber-600 border-amber-100', label: 'Kuliner' },
  date: { emoji: '🎟️', bg: 'bg-blue-50 text-blue-500 border-blue-100', label: 'Kencan' },
  forgive: { emoji: '🕊️', bg: 'bg-green-50 text-green-600 border-green-100', label: 'Bebas Marahan' },
  custom: { emoji: '✨', bg: 'bg-purple-50 text-purple-500 border-purple-100', label: 'Kejutan' },
};

export default function LoveCouponsView({ currentUser, isReadOnly }: LoveCouponsViewProps) {
  const [coupons, setCoupons] = useFirestoreSync<LoveCoupon[]>(
    'love_coupons',
    PRESET_COUPONS.map((cp, idx) => ({
      ...cp,
      id: `coupon-${idx}-init`,
      createdAt: '2026-05-10',
    })),
    isReadOnly
  );

  const [activeTab, setActiveTab] = useState<'all' | 'received' | 'sent'>('all');
  const [activeStatus, setActiveStatus] = useState<'all' | 'available' | 'claimed_used'>('all');

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [receiverRole, setReceiverRole] = useState<'tegar' | 'maul'>(() => {
    return currentUser.role === 'tegar' ? 'maul' : 'tegar';
  });
  const [iconType, setIconType] = useState<LoveCoupon['iconType']>('custom');
  const [error, setError] = useState<string | null>(null);
  const [confettiActive, setConfettiActive] = useState<string | null>(null);

  // Handle claims
  const handleClaimCoupon = (id: string, cpTitle: string) => {
    if (isReadOnly) return;
    setCoupons((prev) =>
      prev.map((cp) => {
        if (cp.id === id) {
          return {
            ...cp,
            status: 'claimed',
            claimedDate: new Date().toISOString().split('T')[0],
          };
        }
        return cp;
      })
    );
    setConfettiActive(cpTitle);
    setTimeout(() => {
      setConfettiActive(null);
    }, 4000);
  };

  const handleUseCoupon = (id: string) => {
    if (isReadOnly) return;
    if (confirm('Gunakan voucher ini sekarang? Tindakan ini menandakan voucher telah selesai dipakai! 💕')) {
      setCoupons((prev) =>
        prev.map((cp) => {
          if (cp.id === id) {
            return {
              ...cp,
              status: 'used',
              usedDate: new Date().toISOString().split('T')[0],
            };
          }
          return cp;
        })
      );
    }
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul voucher tidak boleh kosong ya sayang! 😊');
      return;
    }

    const currentRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const finalReceiver = currentUser.role === 'visitor' ? 'maul' : receiverRole;

    const newCp: LoveCoupon = {
      id: `coupon-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      sender: currentRole,
      receiver: finalReceiver,
      status: 'available',
      iconType,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setCoupons((prev) => [newCp, ...prev]);
    setTitle('');
    setDescription('');
    setIconType('custom');
    setShowAddForm(false);
    setError(null);
  };

  const handleDeleteCoupon = (id: string, cpTitle: string) => {
    if (isReadOnly) return;
    if (confirm(`Hapus voucher "${cpTitle}"?`)) {
      setCoupons((prev) => prev.filter((cp) => cp.id !== id));
    }
  };

  // Filtered lists
  const filteredCoupons = coupons.filter((cp) => {
    const currentRole = currentUser.role;

    // Tab Filter
    let matchesTab = true;
    if (activeTab === 'received') {
      matchesTab = cp.receiver === currentRole || (currentRole === 'visitor' && cp.receiver === 'maul');
    } else if (activeTab === 'sent') {
      matchesTab = cp.sender === currentRole || (currentRole === 'visitor' && cp.sender === 'tegar');
    }

    // Status Filter
    let matchesStatus = true;
    if (activeStatus === 'available') {
      matchesStatus = cp.status === 'available';
    } else if (activeStatus === 'claimed_used') {
      matchesStatus = cp.status === 'claimed' || cp.status === 'used';
    }

    return matchesTab && matchesStatus;
  });

  const availableCount = coupons.filter(c => c.status === 'available').length;

  return (
    <div className="space-y-6">
      {/* Celebration Overlay */}
      <AnimatePresence>
        {confettiActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            <motion.div
              initial={{ scale: 0.3, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.3, y: 50 }}
              className="bg-white rounded-3xl p-8 max-w-md border-4 border-[#FF85B2] shadow-2xl relative overflow-hidden"
            >
              {/* Confetti heart emojis floating */}
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                {[...Array(12)].map((_, i) => (
                  <motion.span
                    key={i}
                    initial={{ y: '100%', x: `${Math.random() * 100}%`, scale: 0.5 + Math.random() }}
                    animate={{ y: '-10%', rotate: Math.random() * 360 }}
                    transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: 'linear' }}
                    className="absolute text-pink-400 opacity-60 text-xl"
                  >
                    ❤️
                  </motion.span>
                ))}
              </div>

              <span className="text-6xl animate-bounce inline-block mb-4">🎫💖🎉</span>
              <h3 className="font-serif text-2xl font-black text-[#FF4D8D] tracking-tight">Voucher Berhasil Diklaim!</h3>
              <p className="text-gray-700 font-bold mt-2 text-sm italic">
                "{confettiActive}"
              </p>
              <p className="text-xs text-gray-500 leading-relaxed mt-3">
                Sekarang voucher ini sudah masuk ke status <span className="text-green-500 font-bold bg-green-50 px-2 py-0.5 rounded-md">DIKLAIM</span>. Jangan lupa tunjukkan ke pasanganmu saat bertemu langsung ya sayang!
              </p>
              <button
                onClick={() => setConfettiActive(null)}
                className="mt-6 w-full py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-black tracking-widest uppercase cursor-pointer transition-all border border-black/10 active:scale-95 shadow-md shadow-pink-100"
              >
                Yeeeey! Makasih Cinta! 😍
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header section */}
      <div className="text-center max-w-xl mx-auto space-y-2 select-none">
        <div className="inline-flex items-center gap-1.5 bg-[#FFF0F3] border border-pink-100 text-[#FF4D8D] px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider">
          <Ticket className="w-3.5 h-3.5 animate-pulse" />
          <span>Voucher & Kupon Cinta</span>
        </div>
        <h2 className="font-serif text-3xl font-extrabold text-gray-800">Love Coupons / Vouchers 🎫💞</h2>
        <p className="text-sm text-gray-500 leading-relaxed">
          Tukarkan voucher manis ini dengan pasanganmu untuk mendapatkan pelukan hangat, makan malam romantis, atau kejutan spesial lainnya!
        </p>
      </div>

      {/* Quick stats and action */}
      <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-white/80 backdrop-blur-md p-4 rounded-3xl border border-pink-50 shadow-sm select-none">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-pink-50 border border-pink-100 flex items-center justify-center text-xl">
            💝
          </div>
          <div>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Voucher Tersedia</p>
            <p className="text-sm font-extrabold text-gray-800">
              Ada <span className="text-[#FF4D8D] font-black">{availableCount} voucher</span> yang siap diklaim!
            </p>
          </div>
        </div>

        {/* Form toggler */}
        {!isReadOnly && currentUser.role !== 'visitor' && (
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#FF85B2] to-rose-400 hover:from-[#FF4D8D] hover:to-[#FF85B2] text-white px-4.5 py-2.5 rounded-2xl text-xs font-bold shadow-md shadow-pink-100 active:scale-95 transition-all cursor-pointer self-center"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Buat Voucher Kustom</span>
          </button>
        )}
      </div>

      {/* Add custom voucher form */}
      <AnimatePresence>
        {showAddForm && !isReadOnly && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="max-w-xl mx-auto overflow-hidden"
          >
            <form
              onSubmit={handleCreateCoupon}
              className="bg-white rounded-3xl p-5 border border-pink-100 shadow-md space-y-4 relative"
            >
              <h3 className="text-sm font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5 select-none">
                <Sparkles className="w-4 h-4 text-[#FF85B2] animate-spin" />
                <span>Rancang Voucher Cinta Baru:</span>
              </h3>

              {error && (
                <p className="text-[11px] text-red-500 font-bold bg-red-50 px-3 py-1.5 rounded-xl border border-red-100">
                  {error}
                </p>
              )}

              <div className="space-y-3">
                {/* Title */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Nama Voucher / Hadiah:</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Voucher Pijat Punggung Capek 💆‍♀️"
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Detail Cara Penukaran / Aturan:</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Tulis detail manis di sini... Misal: Berlaku kapan saja, tidak bisa kedaluwarsa!"
                    rows={2}
                    className="w-full px-3 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-sans"
                  />
                </div>

                {/* Receiver and Type selector Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 select-none">Penerima Voucher:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { role: 'tegar', label: '👦 Tegar' },
                        { role: 'maul', label: '👧 Maul' },
                      ].map((item) => {
                        const isSel = receiverRole === item.role;
                        const isDisabled = currentUser.role !== 'visitor' && currentUser.role === item.role;
                        return (
                          <button
                            key={item.role}
                            type="button"
                            disabled={isDisabled}
                            onClick={() => setReceiverRole(item.role as any)}
                            className={`py-1.5 px-2 rounded-xl text-xs font-bold text-center border transition-all ${
                              isDisabled
                                ? 'bg-gray-100 border-gray-100 text-gray-300 cursor-not-allowed'
                                : isSel
                                ? 'bg-[#FF85B2] text-white border-black/5 shadow-sm cursor-pointer'
                                : 'bg-white border-gray-100 hover:border-pink-200 text-gray-500 cursor-pointer'
                            }`}
                          >
                            {item.label} {isDisabled ? '(Anda)' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 select-none">Kategori Tema:</label>
                    <div className="grid grid-cols-5 gap-1.5">
                      {(Object.keys(COUPON_ICONS) as Array<keyof typeof COUPON_ICONS>).map((typeKey) => {
                        const isSel = iconType === typeKey;
                        const data = COUPON_ICONS[typeKey];
                        return (
                          <button
                            key={typeKey}
                            type="button"
                            onClick={() => setIconType(typeKey)}
                            className={`py-1 rounded-lg text-center border transition-all flex flex-col items-center justify-center cursor-pointer ${
                              isSel
                                ? 'bg-[#FF85B2] text-white border-black/5 shadow-sm'
                                : 'bg-white border-gray-100 hover:border-pink-200 text-gray-500'
                            }`}
                            title={data.label}
                          >
                            <span className="text-sm">{data.emoji}</span>
                          </button>
                        );
                      })}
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
                  Kirim Voucher 🎁
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs & Filter System */}
      <div className="max-w-4xl mx-auto space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-center gap-3">
          {/* Main Owner Tabs */}
          <div className="flex bg-[#FFF0F3]/60 p-1 rounded-2xl border border-pink-50 gap-1 select-none overflow-x-auto w-full sm:w-auto">
            {[
              { id: 'all', label: 'Semua Voucher 🎟️' },
              { id: 'received', label: 'Voucher Saya 📥' },
              { id: 'sent', label: 'Pemberian Saya 📤' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 sm:flex-none px-4 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#FF85B2] text-white shadow-sm'
                    : 'text-gray-500 hover:text-[#FF4D8D] hover:bg-white/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Status Sub-Filters */}
          <div className="flex bg-gray-100/70 p-1 rounded-2xl border border-gray-200/40 gap-1 select-none overflow-x-auto w-full sm:w-auto">
            {[
              { id: 'all', label: 'Semua Status' },
              { id: 'available', label: 'Tersedia ✅' },
              { id: 'claimed_used', label: 'Sudah Klaim/Pakai 🔒' },
            ].map((filt) => (
              <button
                key={filt.id}
                onClick={() => setActiveStatus(filt.id as any)}
                className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl text-[10px] font-bold transition-all whitespace-nowrap cursor-pointer ${
                  activeStatus === filt.id
                    ? 'bg-white text-gray-700 shadow-sm border border-gray-200/50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {filt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Voucher Cards Grid */}
        {filteredCoupons.length === 0 ? (
          <div className="text-center bg-white/70 backdrop-blur-md rounded-3xl p-12 border border-dashed border-pink-200 shadow-sm select-none">
            <p className="text-3xl">🎫</p>
            <h4 className="font-serif text-lg font-bold text-gray-600 mt-2">Belum ada voucher di tab ini</h4>
            <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
              Silakan rancang voucher cinta baru atau ubah filter pencarianmu ya sayang!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredCoupons.map((cp) => {
                const iconConf = COUPON_ICONS[cp.iconType] || COUPON_ICONS.custom;
                const isClaimed = cp.status === 'claimed';
                const isUsed = cp.status === 'used';
                const isAvailable = cp.status === 'available';

                // Can only claim if currentUser is the receiver
                const isMyVoucher = currentUser.role === cp.receiver || (currentUser.role === 'visitor' && cp.receiver === 'maul');
                const canClaim = isAvailable && isMyVoucher && !isReadOnly;
                const canUse = isClaimed && isMyVoucher && !isReadOnly;

                return (
                  <motion.div
                    key={cp.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className={`relative rounded-3xl border shadow-md flex flex-col justify-between overflow-hidden bg-white ${
                      isUsed
                        ? 'border-gray-200 opacity-60'
                        : isClaimed
                        ? 'border-green-200 ring-2 ring-green-50'
                        : 'border-pink-100 hover:border-pink-300'
                    }`}
                  >
                    {/* Retro Ticket Cutout left */}
                    <div className="absolute left-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#FFF5F6] border-r border-dashed border-pink-100 rounded-r-full z-10" />
                    {/* Retro Ticket Cutout right */}
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-4 h-8 bg-[#FFF5F6] border-l border-dashed border-pink-100 rounded-l-full z-10" />

                    {/* Top ticket strip decoration */}
                    <div className={`h-2 w-full ${
                      isUsed ? 'bg-gray-300' : isClaimed ? 'bg-green-400' : 'bg-gradient-to-r from-pink-300 via-[#FF85B2] to-rose-400'
                    }`} />

                    <div className="p-5 space-y-4">
                      {/* Ticket Header */}
                      <div className="flex justify-between items-start select-none">
                        <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl border ${iconConf.bg}`}>
                          {iconConf.emoji}
                        </div>
                        <div className="text-right">
                          <span className="text-[8px] font-mono font-bold text-gray-300 block">SERIAL NO.</span>
                          <span className="text-[10px] font-mono font-bold text-[#FF85B2]">
                            CP-{cp.id.split('-')[1]?.substring(0, 5) || 'LOVE'}
                          </span>
                        </div>
                      </div>

                      {/* Ticket Body */}
                      <div className="space-y-1">
                        <h4 className={`font-serif text-base font-extrabold leading-snug ${isUsed ? 'text-gray-400 line-through' : 'text-gray-800'}`}>
                          {cp.title}
                        </h4>
                        <p className={`text-xs ${isUsed ? 'text-gray-300' : 'text-gray-500'} leading-relaxed`}>
                          {cp.description}
                        </p>
                      </div>

                      {/* Ticket Divider Line */}
                      <div className="border-t border-dashed border-gray-100 my-2" />

                      {/* Ticket Metadata info */}
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] font-bold font-mono uppercase tracking-wider text-gray-400">
                        <div className="flex items-center gap-1.5">
                          <span>Dari: <span className="text-[#FF85B2]">{cp.sender}</span></span>
                          <span>→</span>
                          <span>Untuk: <span className="text-[#FF85B2]">{cp.receiver}</span></span>
                        </div>
                        <div>
                          <span>Dibuat: {cp.createdAt}</span>
                        </div>
                      </div>

                      {/* Status badges */}
                      <div className="flex flex-wrap items-center gap-1.5 select-none pt-1">
                        {isAvailable && (
                          <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-pink-50 text-[#FF4D8D] border border-pink-100 flex items-center gap-0.5">
                            ● Siap Diklaim
                          </span>
                        )}
                        {isClaimed && (
                          <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-green-50 text-green-600 border border-green-100 flex items-center gap-0.5">
                            ✓ Diklaim tgl {cp.claimedDate}
                          </span>
                        )}
                        {isUsed && (
                          <span className="text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-400 border border-gray-200 flex items-center gap-0.5">
                            ✗ Dipakai tgl {cp.usedDate}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Interactive Footer Action Panel */}
                    <div className="bg-[#FFF8F9]/50 px-5 py-3 border-t border-gray-50 flex items-center justify-between gap-4">
                      <div className="flex-1">
                        {canClaim && (
                          <button
                            onClick={() => handleClaimCoupon(cp.id, cp.title)}
                            className="w-full py-2 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-xl text-xs font-bold tracking-wider transition-all border border-black/10 active:scale-95 cursor-pointer shadow-sm text-center flex items-center justify-center gap-1.5"
                          >
                            <Gift className="w-4 h-4" />
                            <span>KLAIM SEKARANG</span>
                          </button>
                        )}

                        {canUse && (
                          <button
                            onClick={() => handleUseCoupon(cp.id)}
                            className="w-full py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold tracking-wider transition-all border border-black/10 active:scale-95 cursor-pointer shadow-sm text-center flex items-center justify-center gap-1.5"
                          >
                            <Check className="w-4 h-4" />
                            <span>GUNAKAN VOUCHER</span>
                          </button>
                        )}

                        {!canClaim && !canUse && (
                          <span className="text-[10px] font-bold text-gray-400 italic block text-center py-2 select-none">
                            {isAvailable ? `Menunggu diklaim oleh ${cp.receiver} ⏳` : isClaimed ? `Menunggu digunakan oleh ${cp.receiver} ⏳` : 'Voucher ini sudah selesai digunakan! 💖'}
                          </span>
                        )}
                      </div>

                      {/* Trash action for creator / admin */}
                      {(!isReadOnly && (currentUser.role === cp.sender || currentUser.role === 'visitor')) && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCoupon(cp.id, cp.title)}
                          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg active:scale-90 transition-all cursor-pointer"
                          title="Hapus Voucher"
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
