import React, { useState, useRef, useEffect } from 'react';
import { Memory } from '../types';
import { Sparkles, ArrowLeft, Image as ImageIcon, Video, Crop, RotateCw, ZoomIn, Sliders, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface AddMemoryViewProps {
  onAddMemory: (memory: Omit<Memory, 'id' | 'uploadDate'>) => void;
  onNavigateToGallery: () => void;
}

export default function AddMemoryView({ onAddMemory, onNavigateToGallery }: AddMemoryViewProps) {
  const [activeTab, setActiveTab] = useState<'normal' | 'crop'>('normal');
  
  // Form states
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');

  // Cropper states
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<number>(1); // 1:1, 4:3 (1.33), 16:9 (1.77)
  const [croppedPreviewUrl, setCroppedPreviewUrl] = useState<string>('');

  const fileInputRefNormal = useRef<HTMLInputElement>(null);
  const fileInputRefCrop = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sourceImgRef = useRef<HTMLImageElement | null>(null);

  // Handle standard file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setMediaFile(file);
      const isVideo = file.type.startsWith('video/');
      setMediaType(isVideo ? 'video' : 'image');

      // Convert to base64 for persistent preview and storage
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          const resultStr = event.target.result as string;
          setMediaUrl(resultStr);
          if (activeTab === 'crop' && !isVideo) {
            // Load image into HTML Image object for Canvas cropping
            const img = new Image();
            img.src = resultStr;
            img.onload = () => {
              sourceImgRef.current = img;
              applyCrop();
            };
          }
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Canvas-based real cropping logic!
  const applyCrop = () => {
    const img = sourceImgRef.current;
    const canvas = canvasRef.current;
    if (!img || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Define fixed output size based on aspect ratio
    const outputWidth = 500;
    const outputHeight = Math.round(500 / aspectRatio);
    canvas.width = outputWidth;
    canvas.height = outputHeight;

    ctx.clearRect(0, 0, outputWidth, outputHeight);
    ctx.save();

    // Center point of canvas for rotation and scale
    ctx.translate(outputWidth / 2, outputHeight / 2);
    ctx.rotate((rotation * Math.PI) / 180);
    ctx.scale(zoom, zoom);

    // Draw image centered
    const imgRatio = img.width / img.height;
    let drawWidth = outputWidth;
    let drawHeight = outputWidth / imgRatio;

    // Cover fill simulation
    if (drawHeight < outputHeight) {
      drawHeight = outputHeight;
      drawWidth = outputHeight * imgRatio;
    }

    ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
    ctx.restore();

    // Set preview URL
    setCroppedPreviewUrl(canvas.toDataURL('image/jpeg', 0.85));
  };

  // Re-run crop preview whenever parameters change
  useEffect(() => {
    if (activeTab === 'crop' && sourceImgRef.current) {
      applyCrop();
    }
  }, [zoom, rotation, aspectRatio, activeTab]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      alert('Tuliskan judul kenangannya dulu ya sayang! ❤️');
      return;
    }
    if (!caption.trim()) {
      alert('Ceritakan sedikit tentang kenangan ini biar selalu berkesan! 📝');
      return;
    }

    let finalMediaUrl = mediaUrl;

    if (activeTab === 'crop' && mediaType === 'image') {
      if (!croppedPreviewUrl) {
        alert('Pilih foto terlebih dahulu untuk dipotong! 📸');
        return;
      }
      finalMediaUrl = croppedPreviewUrl;
    } else {
      if (!mediaUrl) {
        alert('Pilih foto atau videomu terlebih dahulu ya! 📎');
        return;
      }
    }

    // Pass data back
    onAddMemory({
      title,
      date,
      caption,
      mediaUrl: finalMediaUrl,
      mediaType
    });

    // Reset form states
    setTitle('');
    setCaption('');
    setMediaFile(null);
    setMediaUrl('');
    setCroppedPreviewUrl('');
    
    // Alert success and route back
    alert('Hore! Kenangan manis kita berhasil diunggah! 🥰✨');
    onNavigateToGallery();
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header navigasi */}
      <div className="flex items-center justify-between">
        <button
          onClick={onNavigateToGallery}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-pink-600 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Gallery</span>
        </button>
        <div className="text-right">
          <h2 className="font-serif text-2xl font-bold text-gray-800">Tambah Kenangan Baru 📸</h2>
          <p className="text-[10px] text-gray-400 font-medium">Abadikan momen kebersamaan Tegar & Maul</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white/80 rounded-2xl p-1 border border-pink-100 flex shadow-sm">
        <button
          id="tab-normal"
          type="button"
          onClick={() => {
            setActiveTab('normal');
            setCroppedPreviewUrl('');
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'normal'
              ? 'bg-[#FF85B2] text-white shadow-sm'
              : 'text-[#FF4D8D] hover:bg-[#FFF0F3]'
          }`}
        >
          <ImageIcon className="w-4 h-4" />
          <span>Upload Normal</span>
        </button>
        <button
          id="tab-crop"
          type="button"
          onClick={() => {
            setActiveTab('crop');
            if (mediaUrl && mediaType === 'image') {
              // trigger canvas reload
              const img = new Image();
              img.src = mediaUrl;
              img.onload = () => {
                sourceImgRef.current = img;
                applyCrop();
              };
            }
          }}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === 'crop'
              ? 'bg-[#FF85B2] text-white shadow-sm'
              : 'text-[#FF4D8D] hover:bg-[#FFF0F3]'
          }`}
        >
          <Crop className="w-4 h-4" />
          <span>Crop & Resize</span>
        </button>
      </div>

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-white rounded-3xl p-6 border border-pink-100 shadow-sm space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="mem-title">
              Judul Kenangan
            </label>
            <input
              id="mem-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Kencan pertama kita, jalan-jalan sore..."
              className="w-full px-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="mem-date">
              Tanggal Kenangan
            </label>
            <input
              id="mem-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-mono font-medium"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2" htmlFor="mem-caption">
            Cerita Kenangan (Caption)
          </label>
          <textarea
            id="mem-caption"
            rows={4}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Tulis cerita manis, keseruan, atau perasaanmu waktu kenangan ini diabadikan..."
            className="w-full px-4 py-3 bg-[#FFF0F3]/30 border border-pink-100 rounded-2xl text-xs focus:outline-none focus:ring-2 focus:ring-[#FF85B2] focus:border-transparent text-gray-700 font-medium leading-relaxed resize-none"
          />
        </div>

        {/* Normal Upload Tab View */}
        {activeTab === 'normal' && (
          <div className="space-y-4">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Pilih Foto / Video
            </label>
            <div 
              onClick={() => fileInputRefNormal.current?.click()}
              className="border-2 border-dashed border-pink-200 hover:border-[#FF85B2] rounded-3xl p-6 text-center cursor-pointer transition-all bg-[#FFF0F3]/10 hover:bg-[#FFF0F3]/30 flex flex-col items-center justify-center gap-2 group"
            >
              <input
                type="file"
                ref={fileInputRefNormal}
                onChange={handleFileChange}
                accept="image/*,video/*"
                className="hidden"
              />
              <div className="w-10 h-10 bg-[#FFF0F3] rounded-full flex items-center justify-center text-[#FF85B2] group-hover:scale-110 transition-transform">
                <ImageIcon className="w-5 h-5" />
              </div>
              <p className="text-xs font-semibold text-[#FF4D8D]">
                {mediaFile ? mediaFile.name : 'Klik untuk memilih foto atau video kenangan'}
              </p>
              <p className="text-[10px] text-gray-400">Format yang didukung: JPG, PNG, MP4, GIF</p>
            </div>

            {/* Normal Preview */}
            {mediaUrl && (
              <div className="mt-4 rounded-2xl overflow-hidden border border-pink-100 max-h-64 flex justify-center bg-zinc-50 relative group">
                {mediaType === 'video' ? (
                  <video src={mediaUrl} controls className="max-h-64 object-contain" />
                ) : (
                  <img src={mediaUrl} alt="Preview" className="max-h-64 object-contain" referrerPolicy="no-referrer" />
                )}
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-mono px-2 py-0.5 rounded">
                  {mediaType.toUpperCase()}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Crop & Resize Tab View */}
        {activeTab === 'crop' && (
          <div className="space-y-4">
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Pilih Foto untuk Crop
            </label>
            <div 
              onClick={() => fileInputRefCrop.current?.click()}
              className="border-2 border-dashed border-pink-200 hover:border-[#FF85B2] rounded-3xl p-4 text-center cursor-pointer transition-all bg-[#FFF0F3]/10 hover:bg-[#FFF0F3]/30 flex flex-col items-center justify-center gap-1 group"
            >
              <input
                type="file"
                ref={fileInputRefCrop}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <p className="text-xs font-semibold text-[#FF4D8D]">
                {mediaFile && mediaType === 'image' ? mediaFile.name : 'Pilih Foto Pasangan'}
              </p>
              <p className="text-[10px] text-gray-400">Khusus berkas gambar untuk crop rasio</p>
            </div>

            {/* Cropping Workspace Panel */}
            {mediaUrl && mediaType === 'image' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                
                {/* Left controls and raw canvas settings */}
                <div className="bg-[#FFF0F3]/35 p-4 rounded-2xl border border-pink-100/50 space-y-4">
                  <h4 className="text-xs font-extrabold text-[#FF4D8D] uppercase tracking-widest flex items-center gap-1">
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Pengaturan Potong</span>
                  </h4>

                  {/* Ratio Selector */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-bold text-gray-400 uppercase">Rasio Aspek</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {[
                        { label: '1:1 Square', value: 1 },
                        { label: '4:3 Classic', value: 4/3 },
                        { label: '16:9 Bioskop', value: 16/9 },
                      ].map((ratio) => (
                        <button
                          type="button"
                          key={ratio.label}
                          onClick={() => setAspectRatio(ratio.value)}
                          className={`py-1.5 rounded-lg text-[10px] font-bold border transition-all cursor-pointer ${
                            aspectRatio === ratio.value
                              ? 'bg-[#FF85B2] text-white border-[#FF4D8D]'
                              : 'bg-white text-[#FF4D8D] border-pink-100'
                          }`}
                        >
                          {ratio.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Zoom slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
                      <span>Perbesar (Zoom)</span>
                      <span className="font-mono text-[#FF4D8D]">{zoom.toFixed(1)}x</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <ZoomIn className="w-4 h-4 text-[#FF85B2]" />
                      <input
                        type="range"
                        min="1"
                        max="3"
                        step="0.1"
                        value={zoom}
                        onChange={(e) => setZoom(parseFloat(e.target.value))}
                        className="flex-1 accent-[#FF85B2]"
                      />
                    </div>
                  </div>

                  {/* Rotation Slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-bold text-gray-400 uppercase">
                      <span>Putar (Rotate)</span>
                      <span className="font-mono text-[#FF4D8D]">{rotation}°</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <RotateCw className="w-4 h-4 text-[#FF85B2]" />
                      <input
                        type="range"
                        min="0"
                        max="360"
                        step="45"
                        value={rotation}
                        onChange={(e) => setRotation(parseInt(e.target.value))}
                        className="flex-1 accent-[#FF85B2]"
                      />
                    </div>
                  </div>
                </div>

                {/* Right Result Preview with Canvas (hidden) */}
                <div className="flex flex-col items-center justify-center p-4 bg-zinc-900 rounded-2xl relative shadow-inner">
                  <span className="absolute top-2 left-3 text-[10px] font-mono text-zinc-500 uppercase">Hasil Potongan (Canvas Preview)</span>
                  
                  {/* Real Canvas element */}
                  <canvas ref={canvasRef} className="hidden" />

                  {/* Cropped active Image preview */}
                  {croppedPreviewUrl ? (
                    <img 
                      src={croppedPreviewUrl} 
                      alt="Cropped visual" 
                      className="max-w-full max-h-48 object-contain rounded-lg border border-white/10 shadow-lg"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="text-xs text-zinc-500 italic">Memproses potongan gambar...</div>
                  )}
                </div>

              </div>
            )}
          </div>
        )}

        {/* Submit action */}
        <div className="pt-2 flex flex-col gap-3">
          <button
            id="upload-memory-btn"
            type="submit"
            className="w-full py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold uppercase tracking-wider border border-black/10 active:scale-95 transition-all shadow-md shadow-pink-100 flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Unggah Kenangan</span>
          </button>
        </div>
      </form>
    </div>
  );
}
