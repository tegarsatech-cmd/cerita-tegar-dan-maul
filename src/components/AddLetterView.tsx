import React, { useState } from 'react';
import { LoveLetter, User } from '../types';
import { ArrowLeft, Save, Mail, FileText, Calendar, PenTool } from 'lucide-react';
import { motion } from 'motion/react';

interface AddLetterViewProps {
  currentUser: User;
  onAddLetter: (letter: Omit<LoveLetter, 'id' | 'createdAt'>) => void;
  onNavigateToVault: () => void;
}

export default function AddLetterView({ currentUser, onAddLetter, onNavigateToVault }: AddLetterViewProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  // Set default unlock date to tomorrow
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const [unlockDate, setUnlockDate] = useState(tomorrowStr);
  const [sender, setSender] = useState<string>(currentUser.name);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Berikan judul surat yang manis dulu ya sayang! 💕');
      return;
    }
    if (!content.trim()) {
      alert('Tuliskan isi surat cintamu ya sayang! Minimal beberapa baris luapan perasaanmu... ✍️');
      return;
    }
    if (!unlockDate) {
      alert('Tentukan tanggal buka kunci suratnya ya sayang! 📅');
      return;
    }

    onAddLetter({
      title,
      content,
      unlockDate,
      sender
    });

    // Reset forms
    setTitle('');
    setContent('');
    setUnlockDate(tomorrowStr);

    alert('Surat cinta berhasil disimpan di dalam Vault rahasia! 💌🔒');
    onNavigateToVault();
  };

  return (
    <div className="max-w-xl mx-auto space-y-6">
      {/* Back button header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onNavigateToVault}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-pink-600 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Vault</span>
        </button>
        <div className="text-right">
          <h2 className="font-serif text-2xl font-bold text-gray-800">Tambah Surat Cinta 💌</h2>
          <p className="text-[10px] text-gray-400 font-medium">Kirim surat masa depan penuh kasih sayang</p>
        </div>
      </div>

      {/* Writing form container */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-5 relative overflow-hidden">
        {/* Subtle background graphic */}
        <div className="absolute -bottom-10 -right-10 w-32 h-32 text-pink-50/40 pointer-events-none select-none">
          <Mail className="w-full h-full transform -rotate-12" />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="letter-title">
            Judul Surat Cinta
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#FF85B2]">
              <PenTool className="w-4 h-4" />
            </span>
            <input
              id="letter-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Baca Saat Kamu Rindu, Untuk Sayangku..."
              className="w-full pl-10 pr-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="letter-unlock-date">
              Tanggal Buka (Unlock Date)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-[#FF85B2]">
                <Calendar className="w-4 h-4" />
              </span>
              <input
                id="letter-unlock-date"
                type="date"
                value={unlockDate}
                onChange={(e) => setUnlockDate(e.target.value)}
                className="w-full pl-10 pr-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-mono font-medium"
              />
            </div>
            <span className="text-[9px] text-gray-400 mt-1 block">
              *Surat hanya bisa dibaca setelah tanggal ini terlewati.
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="letter-sender">
              Pengirim Surat
            </label>
            <select
              id="letter-sender"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              className="w-full px-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-semibold"
            >
              <option value="Tegar">Tegar (Ganteng)</option>
              <option value="Maul">Maul (Cantik)</option>
            </select>
            <span className="text-[9px] text-gray-400 mt-1 block">
              *Tulis surat atas nama siapa.
            </span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="letter-content">
            Isi Surat Cinta (Tumpahkan Saja Semua Perasaanmu)
          </label>
          <div className="relative">
            <span className="absolute top-3.5 left-3.5 text-[#FF85B2]">
              <FileText className="w-4 h-4" />
            </span>
            <textarea
              id="letter-content"
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Sayang, hari ini aku memikirkanmu... Tuliskan semua pesan rahasia, ungkapan terdalam, doa-doa tulus, atau kejutan kecil di sini."
              className="w-full pl-10 pr-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-serif leading-relaxed italic resize-none"
            />
          </div>
          <div className="text-right text-[10px] text-gray-400 font-mono mt-1">
            {content.length} karakter terisi
          </div>
        </div>

        <div className="pt-2">
          <button
            id="save-letter-btn"
            type="submit"
            className="w-full py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold uppercase tracking-wider border border-black/10 active:scale-95 transition-all shadow-md shadow-pink-100 flex items-center justify-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Simpan Surat ke Vault</span>
          </button>
        </div>
      </form>
    </div>
  );
}
