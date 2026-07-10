import React, { useState } from 'react';
import { User, Lock, Check, X, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';

interface AccountSettingsViewProps {
  credentials: any;
  onSaveCredentials: (creds: any) => void;
  onCancel: () => void;
}

export default function AccountSettingsView({
  credentials,
  onSaveCredentials,
  onCancel
}: AccountSettingsViewProps) {
  // Local state for credentials
  const [tegarName, setTegarName] = useState<string>(credentials ? (credentials.tegarName || 'Tegar') : 'Tegar');
  const [tegarPin, setTegarPin] = useState<string>(credentials ? (credentials.tegarPin || '210606') : '210606');
  const [maulName, setMaulName] = useState<string>(credentials ? (credentials.maulName || 'Maul') : 'Maul');
  const [maulPin, setMaulPin] = useState<string>(credentials ? (credentials.maulPin || '040508') : '040508');

  const handleSave = () => {
    if (!tegarName.trim() || !tegarPin.trim() || !maulName.trim() || !maulPin.trim()) {
      alert('Nama login dan PIN tidak boleh kosong ya sayang! ❤️');
      return;
    }

    onSaveCredentials({
      tegarName: tegarName.trim(),
      tegarPin: tegarPin.trim(),
      maulName: maulName.trim(),
      maulPin: maulPin.trim()
    });

    alert('Kredensial login kita berhasil diperbarui! Jangan sampai lupa ya sayang! 🥰🔐💖');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center max-w-md mx-auto space-y-2">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-gray-800">Pengaturan Akun Pasangan 🔐</h2>
        <p className="text-xs text-gray-500 font-medium">
          Kelola nama panggilan dan PIN keamanan masuk untuk kalian berdua.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-6">
        
        <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl flex gap-3">
          <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-amber-800">Pemberitahuan Keamanan Penting</h4>
            <p className="text-[11px] text-amber-750 leading-relaxed">
              Pastikan Anda mencatat atau mengingat kombinasi Nama & PIN baru sebelum menyimpan perubahan. Perubahan ini akan langsung berlaku pada halaman login utama.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Tegar Credentials */}
          <div className="p-5 bg-pink-50/10 border border-pink-100 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-pink-100/50 pb-2.5 select-none">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                👦 Akun Tegar
              </span>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 select-none">
                  Nama Login Tegar
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={tegarName}
                    onChange={(e) => setTegarName(e.target.value)}
                    placeholder="Nama login Tegar"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-pink-100 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#FF85B2] text-gray-700 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 select-none">
                  PIN Login Tegar
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={tegarPin}
                    onChange={(e) => setTegarPin(e.target.value)}
                    placeholder="PIN Tegar"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-pink-100 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#FF85B2] text-gray-700 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Maul Credentials */}
          <div className="p-5 bg-pink-50/10 border border-pink-100 rounded-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-pink-100/50 pb-2.5 select-none">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                👧 Akun Maul
              </span>
            </div>
            
            <div className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 select-none">
                  Nama Login Maul
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={maulName}
                    onChange={(e) => setMaulName(e.target.value)}
                    placeholder="Nama login Maul"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-pink-100 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#FF85B2] text-gray-700 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 select-none">
                  PIN Login Maul
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
                    <Lock className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={maulPin}
                    onChange={(e) => setMaulPin(e.target.value)}
                    placeholder="PIN Maul"
                    className="w-full pl-9 pr-3 py-2.5 bg-white border border-pink-100 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-[#FF85B2] text-gray-700 font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex gap-4 pt-4 border-t border-pink-50">
          <button
            id="save-account-btn"
            onClick={handleSave}
            className="flex-1 py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold uppercase tracking-widest border border-black/10 active:scale-95 transition-all shadow-md shadow-pink-100 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>Simpan</span>
          </button>
          
          <button
            id="cancel-account-btn"
            onClick={onCancel}
            className="flex-1 py-3 bg-white hover:bg-gray-100 text-gray-500 rounded-2xl text-xs font-bold uppercase tracking-widest border border-gray-200 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <X className="w-4 h-4" />
            <span>Batal</span>
          </button>
        </div>

      </div>
    </div>
  );
}
