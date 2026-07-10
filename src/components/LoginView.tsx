import React, { useState } from 'react';
import { User, BackgroundSettings } from '../types';
import { Heart, Lock, User as UserIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface LoginViewProps {
  onLoginSuccess: (user: User) => void;
  bgSettings: BackgroundSettings;
  credentials?: any;
}

export default function LoginView({ onLoginSuccess, bgSettings, credentials }: LoginViewProps) {
  const [nameInput, setNameInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalizedName = nameInput.trim().toLowerCase();
    const pin = pinInput.trim();

    if (!normalizedName || !pin) {
      setError('Nama dan PIN tidak boleh kosong ya sayang! 💕');
      return;
    }

    const tegarName = (credentials?.tegarName || 'tegar').trim().toLowerCase();
    const tegarPin = (credentials?.tegarPin || '210606').trim();
    const maulName = (credentials?.maulName || 'maul').trim().toLowerCase();
    const maulPin = (credentials?.maulPin || '040508').trim();

    if (normalizedName === tegarName && pin === tegarPin) {
      onLoginSuccess({ name: credentials?.tegarName || 'Tegar', role: 'tegar' });
    } else if (normalizedName === maulName && pin === maulPin) {
      onLoginSuccess({ name: credentials?.maulName || 'Maul', role: 'maul' });
    } else {
      setError('Kombinasi nama & PIN salah. Coba ingat-ingat lagi tanggal berharga kita! 😢');
    }
  };

  const handleReset = () => {
    setNameInput('');
    setPinInput('');
    setError(null);
  };

  // Determine background style
  const containerStyle: React.CSSProperties = bgSettings.loginBgType === 'custom' && bgSettings.loginBgCustomUrl
    ? { backgroundImage: `url(${bgSettings.loginBgCustomUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }
    : bgSettings.loginBgType === 'black'
    ? { backgroundColor: '#121212' }
    : bgSettings.loginBgType === 'white'
    ? { backgroundColor: '#FFFFFF' }
    : { backgroundColor: '#FFF0F3' }; // Natural Tones soft pink background

  return (
    <div 
      className="min-h-screen w-full flex flex-col items-center justify-center p-4 relative overflow-hidden transition-all duration-500"
      style={containerStyle}
    >
      {/* Decorative falling floating hearts if not using custom background */}
      {bgSettings.loginBgType !== 'custom' && (
        <div className="absolute inset-0 pointer-events-none opacity-45 select-none">
          <div className="absolute top-10 left-[10%] animate-bounce text-pink-400 text-3xl">🌸</div>
          <div className="absolute top-1/4 right-[12%] animate-pulse text-pink-400 text-4xl">❤️</div>
          <div className="absolute bottom-20 left-[15%] animate-pulse text-pink-400 text-3xl">💖</div>
          <div className="absolute bottom-1/3 right-[15%] animate-bounce text-pink-400 text-2xl">✨</div>
          <div className="absolute top-1/2 left-[5%] animate-pulse text-pink-300 text-2xl">💍</div>
        </div>
      )}

      {/* Background Overlay for better readability when custom background is used */}
      {bgSettings.loginBgType === 'custom' && (
        <div className="absolute inset-0 bg-white/40 backdrop-blur-[2px] pointer-events-none" />
      )}

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        id="login-card-container" 
        className="w-full max-w-md bg-white rounded-3xl p-8 shadow-xl border border-pink-100 z-10"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-[#FFF0F3] mb-4 animate-pulse">
            <Heart className="w-8 h-8 text-[#FF85B2] fill-[#FF85B2]" />
          </div>
          <h1 className="font-serif text-3.5xl md:text-4xl font-extrabold text-[#FF4D8D] tracking-tight leading-tight">
            Our Digital Memory Lane
          </h1>
          <p className="text-sm text-gray-500 mt-2 font-medium italic lowercase">
            galeri & garis waktu perjalanan cinta <span className="font-bold text-[#FF4D8D]">tegar</span> dan <span className="font-bold text-[#FF4D8D]">maul</span>
          </p>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs font-medium text-center flex items-center justify-center gap-2"
          >
            <span>⚠️</span> {error}
          </motion.div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="login-username">
              Nama Pasangan
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
                <UserIcon className="w-4 h-4" />
              </span>
              <input
                id="login-username"
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder={`Masukkan namamu (${credentials?.tegarName || 'tegar'} / ${credentials?.maulName || 'maul'})`}
                className="w-full pl-10 pr-4 py-3 bg-[#FFF0F3]/40 border border-pink-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent transition-all placeholder:text-pink-300 text-gray-700 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="login-pin">
              PIN Spesial
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-[#FF85B2]">
                <Lock className="w-4 h-4" />
              </span>
              <input
                id="login-pin"
                type="password"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN rahasia kita"
                className="w-full pl-10 pr-4 py-3 bg-[#FFF0F3]/40 border border-pink-100 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent transition-all placeholder:text-pink-300 text-gray-700 font-mono tracking-widest font-semibold"
              />
            </div>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <button
              id="login-btn"
              type="submit"
              className="w-full py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-sm font-semibold tracking-wide border border-black/20 active:scale-95 transition-all shadow-md shadow-pink-100 cursor-pointer"
            >
              Masuk
            </button>
            
            <div className="flex items-center my-1 select-none">
              <div className="flex-1 border-t border-pink-100"></div>
              <span className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">atau</span>
              <div className="flex-1 border-t border-pink-100"></div>
            </div>

            <button
              id="visitor-login-btn"
              type="button"
              onClick={() => onLoginSuccess({ name: 'Pengunjung', role: 'visitor' })}
              className="w-full py-2.5 bg-gray-50 hover:bg-rose-50 text-gray-600 hover:text-[#FF4D8D] rounded-2xl text-xs font-semibold tracking-wide border border-gray-200 hover:border-[#FF85B2]/40 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm"
            >
              <span>Masuk sebagai Pengunjung (Lihat Saja) 👁️</span>
            </button>

            <button
              id="reset-btn"
              type="button"
              onClick={handleReset}
              className="w-full py-1.5 text-xs font-medium text-gray-400 hover:text-[#FF4D8D] hover:underline transition-all cursor-pointer"
            >
              Batal / Reset Form
            </button>
          </div>
        </form>

        <p className="mt-8 text-center text-xs text-gray-400 font-medium leading-relaxed">
          💡 <span className="italic">"Masukkan nama dan PIN pasangan untuk membuka galeri."</span>
        </p>
      </motion.div>
    </div>
  );
}
