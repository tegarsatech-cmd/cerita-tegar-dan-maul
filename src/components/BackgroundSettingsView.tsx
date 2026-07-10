import React, { useState, useRef } from 'react';
import { BackgroundSettings } from '../types';
import { Sliders, Check, X, Upload, Sparkles, Image as ImageIcon } from 'lucide-react';
import { motion } from 'motion/react';

interface BackgroundSettingsViewProps {
  currentSettings: BackgroundSettings;
  onSaveSettings: (settings: BackgroundSettings) => void;
  onCancel: () => void;
}

export default function BackgroundSettingsView({
  currentSettings,
  onSaveSettings,
  onCancel
}: BackgroundSettingsViewProps) {
  // Local state initialized with current parent state
  const [mainBgType, setMainBgType] = useState<'pink' | 'custom' | 'black' | 'white'>(currentSettings.mainBgType);
  const [mainBgCustomUrl, setMainBgCustomUrl] = useState<string>(currentSettings.mainBgCustomUrl);
  const [loginBgType, setLoginBgType] = useState<'pink' | 'custom' | 'black' | 'white'>(currentSettings.loginBgType);
  const [loginBgCustomUrl, setLoginBgCustomUrl] = useState<string>(currentSettings.loginBgCustomUrl);

  const fileInputMainRef = useRef<HTMLInputElement>(null);
  const fileInputLoginRef = useRef<HTMLInputElement>(null);

  // File to base64 handlers
  const handleFileChange = (type: 'main' | 'login', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Mohon pilih file gambar yang valid ya sayang! 📸');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const base64Url = event.target.result as string;
          if (type === 'main') {
            setMainBgCustomUrl(base64Url);
          } else {
            setLoginBgCustomUrl(base64Url);
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (mainBgType === 'custom' && !mainBgCustomUrl) {
      alert('Kamu memilih kustom background utama, harap unggah foto terlebih dahulu! 📸');
      return;
    }
    if (loginBgType === 'custom' && !loginBgCustomUrl) {
      alert('Kamu memilih kustom background login, harap unggah foto terlebih dahulu! 📸');
      return;
    }

    onSaveSettings({
      mainBgType,
      mainBgCustomUrl,
      loginBgType,
      loginBgCustomUrl
    });

    alert('Pengaturan latar belakang berhasil disimpan! Indah sekali tampilan baru kita! 🥰💖');
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="text-center max-w-md mx-auto space-y-2">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-gray-800">Pengaturan Latar Belakang 🎨</h2>
        <p className="text-xs text-gray-500 font-medium">
          Personalisasi suasana galeri cinta kita sesuai keinginanmu.
        </p>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-6">
        
        {/* SECTION 1: MAIN BACKGROUND SETTINGS */}
        <div className="space-y-4 border-b border-pink-50 pb-6">
          <h3 className="text-sm font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FF85B2]" />
            <span>1. Latar Belakang Utama (Dashboard & Fitur)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Pink Default Radio */}
            <div 
              onClick={() => setMainBgType('pink')}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                mainBgType === 'pink' 
                  ? 'border-[#FF85B2] bg-[#FFF0F3]/40' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Pink Pastel</span>
                  <input 
                    type="radio" 
                    checked={mainBgType === 'pink'} 
                    onChange={() => setMainBgType('pink')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Bawaan natural soft pink yang manis.</p>
              </div>
              <div className="w-full h-8 bg-[#FFF0F3] rounded border border-pink-100 flex items-center justify-center">
                <span className="text-[9px] font-bold text-[#FF4D8D] font-mono">#FFF0F3</span>
              </div>
            </div>

            {/* Black Background Radio */}
            <div 
              onClick={() => setMainBgType('black')}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                mainBgType === 'black' 
                  ? 'border-[#FF85B2] bg-zinc-950/10' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Hitam</span>
                  <input 
                    type="radio" 
                    checked={mainBgType === 'black'} 
                    onChange={() => setMainBgType('black')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Latar belakang hitam minimalis elegan.</p>
              </div>
              <div className="w-full h-8 bg-zinc-900 rounded border border-zinc-800 flex items-center justify-center">
                <span className="text-[9px] font-bold text-zinc-400 font-mono">#121212</span>
              </div>
            </div>

            {/* White Background Radio */}
            <div 
              onClick={() => setMainBgType('white')}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                mainBgType === 'white' 
                  ? 'border-[#FF85B2] bg-gray-50' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Putih</span>
                  <input 
                    type="radio" 
                    checked={mainBgType === 'white'} 
                    onChange={() => setMainBgType('white')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Latar belakang putih murni yang bersih.</p>
              </div>
              <div className="w-full h-8 bg-white rounded border border-gray-200 flex items-center justify-center">
                <span className="text-[9px] font-bold text-gray-400 font-mono">#FFFFFF</span>
              </div>
            </div>

            {/* Custom Photo Radio */}
            <div 
              onClick={() => {
                setMainBgType('custom');
                if (!mainBgCustomUrl) {
                  fileInputMainRef.current?.click();
                }
              }}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                mainBgType === 'custom' 
                  ? 'border-[#FF85B2] bg-[#FFF0F3]/40' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Custom Foto</span>
                  <input 
                    type="radio" 
                    checked={mainBgType === 'custom'} 
                    onChange={() => setMainBgType('custom')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Foto kustom pilihan kalian berdua.</p>
              </div>

              {mainBgCustomUrl ? (
                <div className="flex items-center justify-between bg-zinc-900 text-white rounded p-1">
                  <div className="flex items-center gap-1.5 truncate pr-2">
                    <img src={mainBgCustomUrl} alt="Main Background" className="w-6 h-6 object-cover rounded" referrerPolicy="no-referrer" />
                    <span className="text-[8px] font-mono truncate">Wallpaper-Aktif.png</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputMainRef.current?.click();
                    }}
                    className="text-[8px] uppercase tracking-wider bg-white/20 hover:bg-white/30 text-pink-300 font-bold px-1.5 py-0.5 rounded"
                  >
                    Ganti
                  </button>
                </div>
              ) : (
                <div className="w-full h-8 bg-zinc-100 rounded border border-dashed border-zinc-300 flex items-center justify-center gap-1 text-gray-500 hover:bg-zinc-200">
                  <Upload className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold">Pilih Berkas</span>
                </div>
              )}
            </div>
          </div>
          
          <input 
            type="file" 
            ref={fileInputMainRef} 
            onChange={(e) => handleFileChange('main', e)} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {/* SECTION 2: LOGIN BACKGROUND SETTINGS */}
        <div className="space-y-4">
          <h3 className="text-sm font-extrabold text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-[#FF85B2]" />
            <span>2. Latar Belakang Halaman Login</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Pink Default Radio */}
            <div 
              onClick={() => setLoginBgType('pink')}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                loginBgType === 'pink' 
                  ? 'border-[#FF85B2] bg-[#FFF0F3]/40' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Pink Bawaan</span>
                  <input 
                    type="radio" 
                    checked={loginBgType === 'pink'} 
                    onChange={() => setLoginBgType('pink')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Layar pembuka dengan aksen falling hiasan hati romantis.</p>
              </div>
              <div className="w-full h-8 bg-[#FFF0F3] rounded border border-pink-100 flex items-center justify-center">
                <span className="text-[9px] font-bold text-[#FF85B2] font-mono">Pink Canvas</span>
              </div>
            </div>

            {/* Black Background Radio */}
            <div 
              onClick={() => setLoginBgType('black')}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                loginBgType === 'black' 
                  ? 'border-[#FF85B2] bg-zinc-950/10' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Hitam</span>
                  <input 
                    type="radio" 
                    checked={loginBgType === 'black'} 
                    onChange={() => setLoginBgType('black')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Layar login elegan hitam dengan aksen hiasan falling manis.</p>
              </div>
              <div className="w-full h-8 bg-zinc-900 rounded border border-zinc-800 flex items-center justify-center">
                <span className="text-[9px] font-bold text-zinc-400 font-mono">#121212</span>
              </div>
            </div>

            {/* White Background Radio */}
            <div 
              onClick={() => setLoginBgType('white')}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                loginBgType === 'white' 
                  ? 'border-[#FF85B2] bg-gray-50' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Putih</span>
                  <input 
                    type="radio" 
                    checked={loginBgType === 'white'} 
                    onChange={() => setLoginBgType('white')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Layar login bersih modern dengan aksen hiasan falling manis.</p>
              </div>
              <div className="w-full h-8 bg-white rounded border border-gray-200 flex items-center justify-center">
                <span className="text-[9px] font-bold text-gray-400 font-mono">#FFFFFF</span>
              </div>
            </div>

            {/* Custom Photo Radio */}
            <div 
              onClick={() => {
                setLoginBgType('custom');
                if (!loginBgCustomUrl) {
                  fileInputLoginRef.current?.click();
                }
              }}
              className={`border-2 rounded-2xl p-4 cursor-pointer transition-all flex flex-col justify-between h-32 relative ${
                loginBgType === 'custom' 
                  ? 'border-[#FF85B2] bg-[#FFF0F3]/40' 
                  : 'border-pink-100 hover:border-pink-200'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 font-sans">Custom Foto</span>
                  <input 
                    type="radio" 
                    checked={loginBgType === 'custom'} 
                    onChange={() => setLoginBgType('custom')}
                    className="accent-[#FF85B2]"
                  />
                </div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">Gunakan foto indah kustom pilihan kalian berdua.</p>
              </div>

              {loginBgCustomUrl ? (
                <div className="flex items-center justify-between bg-zinc-900 text-white rounded p-1">
                  <div className="flex items-center gap-1.5 truncate pr-2">
                    <img src={loginBgCustomUrl} alt="Login Background" className="w-6 h-6 object-cover rounded" referrerPolicy="no-referrer" />
                    <span className="text-[8px] font-mono truncate">Login-Wallpaper.png</span>
                  </div>
                  <button 
                    type="button" 
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputLoginRef.current?.click();
                    }}
                    className="text-[8px] uppercase tracking-wider bg-white/20 hover:bg-white/30 text-pink-300 font-bold px-1.5 py-0.5 rounded"
                  >
                    Ganti
                  </button>
                </div>
              ) : (
                <div className="w-full h-8 bg-zinc-100 rounded border border-dashed border-zinc-300 flex items-center justify-center gap-1 text-gray-500 hover:bg-zinc-200">
                  <Upload className="w-3.5 h-3.5" />
                  <span className="text-[9px] font-bold">Pilih Berkas</span>
                </div>
              )}
            </div>
          </div>
          
          <input 
            type="file" 
            ref={fileInputLoginRef} 
            onChange={(e) => handleFileChange('login', e)} 
            accept="image/*" 
            className="hidden" 
          />
        </div>

        {/* Action Controls */}
        <div className="flex gap-4 pt-4 border-t border-pink-50">
          <button
            id="save-settings-btn"
            onClick={handleSave}
            className="flex-1 py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold uppercase tracking-widest border border-black/10 active:scale-95 transition-all shadow-md shadow-pink-100 flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Simpan</span>
          </button>
          
          <button
            id="cancel-settings-btn"
            onClick={onCancel}
            className="flex-1 py-3 bg-white hover:bg-gray-100 text-gray-500 rounded-2xl text-xs font-bold uppercase tracking-widest border border-gray-200 active:scale-95 transition-all flex items-center justify-center gap-1.5"
          >
            <X className="w-4 h-4" />
            <span>Batal</span>
          </button>
        </div>

      </div>
    </div>
  );
}
