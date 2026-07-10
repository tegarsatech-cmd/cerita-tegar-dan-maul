import React, { useState, useEffect } from 'react';
import { User } from '../types';
import { 
  Heart, Sparkles, Plus, Trash2, Sprout, Send, Calendar, Clock, Lock, 
  RotateCcw, History, ArrowLeft, ArrowRight, Eye, Smile, Star, Droplets, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from '../lib/firebase';

// Define Virtual Garden Types
export interface WateringNote {
  id: string;
  waterer: 'tegar' | 'maul';
  note: string;
  timestamp: string;
}

export interface GardenPlant {
  id: string;
  type: 'rose' | 'sunflower' | 'tulip' | 'lily';
  name: string;
  planter: 'tegar' | 'maul';
  growth: number; // 0 to 100
  wateringCount: number;
  createdAt: string;
  lastWatered: string;
  wateringNotes: WateringNote[];
}

interface VirtualGardenViewProps {
  currentUser: User;
  isReadOnly?: boolean;
}

const PLANT_TYPES = {
  rose: {
    name: 'Mawar Cinta Sejati 🌹',
    emoji: '🌹',
    color: 'from-rose-400 to-red-500',
    borderColor: 'border-rose-200',
    bgLight: 'bg-rose-50',
    description: 'Mawar merah yang melambangkan rasa cinta kita yang membara dan mendalam.',
    growthRate: 15, // growth per water
  },
  sunflower: {
    name: 'Bunga Matahari Harapan 🌻',
    emoji: '🌻',
    color: 'from-amber-400 to-yellow-500',
    borderColor: 'border-yellow-200',
    bgLight: 'bg-yellow-50',
    description: 'Melambangkan kehangatan, kesetiaan, dan masa depan kita yang selalu cerah.',
    growthRate: 20,
  },
  tulip: {
    name: 'Tulip Kepercayaan 🌷',
    emoji: '🌷',
    color: 'from-pink-400 to-rose-400',
    borderColor: 'border-pink-200',
    bgLight: 'bg-pink-50',
    description: 'Melambangkan cinta yang sempurna dan rasa percaya satu sama lain yang kokoh.',
    growthRate: 25,
  },
  lily: {
    name: 'Lily Kemurnian 🪻',
    emoji: '🪻',
    color: 'from-purple-400 to-indigo-400',
    borderColor: 'border-purple-200',
    bgLight: 'bg-purple-50',
    description: 'Melambangkan ketulusan hati dan keindahan hubungan yang suci.',
    growthRate: 18,
  },
};

const DEFAULT_PLANTS: GardenPlant[] = [];

export default function VirtualGardenView({ currentUser, isReadOnly }: VirtualGardenViewProps) {
  const [plants, setPlants] = useFirestoreSync<GardenPlant[]>(
    'virtual_garden',
    DEFAULT_PLANTS,
    isReadOnly
  );

  const [selectedPlantId, setSelectedPlantId] = useState<string | null>(null);

  // Set the first plant as selected once plants are loaded
  useEffect(() => {
    if (plants.length > 0 && !selectedPlantId) {
      setSelectedPlantId(plants[0].id);
    }
  }, [plants, selectedPlantId]);

  const [showAddPlantModal, setShowAddPlantModal] = useState(false);
  const [newPlantName, setNewPlantName] = useState('');
  const [newPlantType, setNewPlantType] = useState<keyof typeof PLANT_TYPES>('rose');

  // Watering modal/input states
  const [showWateringInput, setShowWateringInput] = useState(false);
  const [wateringNoteText, setWateringNoteText] = useState('');
  
  // Animation overlays
  const [isWateringAnimating, setIsWateringAnimating] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);

  const activePlant = plants.find(p => p.id === selectedPlantId) || plants[0] || null;

  const handlePlantSeed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlantName.trim()) {
      alert('Beri nama bunga kalian dulu ya sayang! 💕');
      return;
    }

    const currentRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const newPlant: GardenPlant = {
      id: `plant-${Date.now()}`,
      type: newPlantType,
      name: newPlantName.trim(),
      planter: currentRole,
      growth: 10, // starts as seed with 10% growth
      wateringCount: 0,
      createdAt: new Date().toISOString().split('T')[0],
      lastWatered: '-',
      wateringNotes: [],
    };

    const updated = [newPlant, ...plants];
    setPlants(updated);
    setSelectedPlantId(newPlant.id);
    setNewPlantName('');
    setShowAddPlantModal(false);
  };

  const handleWaterPlant = () => {
    if (!activePlant) return;
    if (!wateringNoteText.trim()) {
      alert('Harap tulis satu pesan cinta, apresiasi, atau gombalan manis untuk menyiram bunga ini! 💖🌸');
      return;
    }

    const currentRole = (currentUser.role === 'visitor' ? 'tegar' : currentUser.role) as 'tegar' | 'maul';
    const growthIncrement = PLANT_TYPES[activePlant.type].growthRate;
    const nextGrowth = Math.min(100, activePlant.growth + growthIncrement);
    const dateToday = new Date().toISOString().split('T')[0];
    const timeNow = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

    const newNote: WateringNote = {
      id: `note-${Date.now()}`,
      waterer: currentRole,
      note: wateringNoteText.trim(),
      timestamp: `${dateToday} ${timeNow}`,
    };

    // Trigger watering animation
    setIsWateringAnimating(true);
    
    setTimeout(() => {
      // Plant sparkles if reaching 100
      if (nextGrowth === 100 && activePlant.growth < 100) {
        setShowSparkles(true);
        setTimeout(() => setShowSparkles(false), 4000);
      }

      const updatedPlants = plants.map((p) => {
        if (p.id === activePlant.id) {
          return {
            ...p,
            growth: nextGrowth,
            wateringCount: p.wateringCount + 1,
            lastWatered: dateToday,
            wateringNotes: [newNote, ...p.wateringNotes],
          };
        }
        return p;
      });

      setPlants(updatedPlants);
      setIsWateringAnimating(false);
      setShowWateringInput(false);
      setWateringNoteText('');
    }, 1800);
  };

  const handleDeletePlant = (plantId: string) => {
    if (confirm('Yakin ingin mencabut bunga cinta ini? Semua riwayat siraman manis di dalamnya akan hilang selamanya... 🥺💔')) {
      const updated = plants.filter(p => p.id !== plantId);
      setPlants(updated);
      if (selectedPlantId === plantId) {
        setSelectedPlantId(updated.length > 0 ? updated[0].id : null);
      }
    }
  };

  // Helper to render plant graphics
  const renderPlantGraphic = (growth: number, type: keyof typeof PLANT_TYPES) => {
    const config = PLANT_TYPES[type];
    
    // Growth stages:
    // 0-20% Seed/Dirt pod
    // 21-50% Small Sprout
    // 51-80% Large Bud
    // 81-100% Fully Grown & Blooming
    
    if (growth <= 20) {
      return (
        <div className="relative flex flex-col items-center justify-end h-48 w-48">
          {/* Soil/Pot */}
          <div className="w-24 h-10 bg-amber-800 rounded-t-2xl shadow-inner border border-amber-900 relative">
            <div className="absolute top-2 left-6 w-12 h-1 bg-amber-700 rounded-full opacity-50"></div>
          </div>
          {/* Tiny seed sprout */}
          <motion.div 
            animate={{ scale: [1, 1.05, 1], rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 4 }}
            className="absolute bottom-10 flex flex-col items-center"
          >
            <div className="w-1.5 h-6 bg-emerald-500 rounded-full origin-bottom"></div>
            <div className="flex gap-1 -mt-5">
              <div className="w-3 h-2 bg-emerald-400 rounded-full transform -rotate-45 origin-right"></div>
              <div className="w-3 h-2 bg-emerald-400 rounded-full transform rotate-45 origin-left"></div>
            </div>
          </motion.div>
          <span className="text-[10px] font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full mt-2 select-none">Fase Benih 🌱</span>
        </div>
      );
    } else if (growth <= 50) {
      return (
        <div className="relative flex flex-col items-center justify-end h-48 w-48">
          {/* Soil/Pot */}
          <div className="w-28 h-12 bg-amber-800 rounded-t-2xl shadow-inner border border-amber-900"></div>
          {/* Sprouting plant */}
          <motion.div 
            animate={{ rotate: [-2, 2, -2] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
            className="absolute bottom-12 flex flex-col items-center"
          >
            {/* Stem */}
            <div className="w-2 h-16 bg-emerald-500 rounded-full origin-bottom relative">
              {/* Leaf left */}
              <div className="absolute top-8 -left-4 w-5 h-3 bg-emerald-400 rounded-full transform -rotate-12 origin-right"></div>
              {/* Leaf right */}
              <div className="absolute top-4 -right-4 w-5 h-3 bg-emerald-400 rounded-full transform rotate-12 origin-left"></div>
            </div>
            {/* Tiny closed bud */}
            <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${config.color} border border-white/20 -mt-1 shadow-sm animate-pulse`}></div>
          </motion.div>
          <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full mt-2 select-none">Fase Tunas 🌿</span>
        </div>
      );
    } else if (growth <= 80) {
      return (
        <div className="relative flex flex-col items-center justify-end h-48 w-48">
          {/* Soil/Pot */}
          <div className="w-28 h-12 bg-amber-800 rounded-t-2xl shadow-inner border border-amber-900"></div>
          {/* Budding plant */}
          <motion.div 
            animate={{ rotate: [-1.5, 1.5, -1.5] }}
            transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
            className="absolute bottom-12 flex flex-col items-center"
          >
            {/* Stem */}
            <div className="w-2.5 h-24 bg-emerald-500 rounded-full origin-bottom relative">
              {/* Leaf left */}
              <div className="absolute top-12 -left-6 w-7 h-4 bg-emerald-400 rounded-full transform -rotate-30 origin-right"></div>
              {/* Leaf right */}
              <div className="absolute top-6 -right-6 w-7 h-4 bg-emerald-400 rounded-full transform rotate-30 origin-left"></div>
            </div>
            {/* Half blooming flower bud */}
            <div className={`w-8 h-10 rounded-t-full bg-gradient-to-b ${config.color} border-2 border-white/25 -mt-2 shadow flex items-center justify-center`}>
              <span className="text-xs select-none">{config.emoji}</span>
            </div>
          </motion.div>
          <span className="text-[10px] font-bold text-[#FF85B2] bg-pink-50 border border-pink-100 px-2 py-0.5 rounded-full mt-2 select-none">Kuncup Bunga 🌸</span>
        </div>
      );
    } else {
      // Fully Blooming & Grown!
      return (
        <div className="relative flex flex-col items-center justify-end h-56 w-48">
          {/* Soil/Pot */}
          <div className="w-32 h-14 bg-gradient-to-b from-amber-800 to-amber-900 rounded-t-3xl shadow-md border border-amber-950 relative flex items-center justify-center">
            {/* Heart on pot */}
            <Heart className="w-3.5 h-3.5 text-white/40 fill-white/15 animate-pulse" />
          </div>
          {/* Blooming plant */}
          <motion.div 
            animate={{ 
              y: [0, -3, 0], 
              rotate: [-1, 1, -1]
            }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
            className="absolute bottom-14 flex flex-col items-center"
          >
            {/* Stem */}
            <div className="w-3 h-32 bg-emerald-600 rounded-full origin-bottom relative">
              {/* Detailed leaves */}
              <div className="absolute top-16 -left-7 w-9 h-5 bg-emerald-500 rounded-full transform -rotate-45 origin-right flex items-center justify-center">
                <div className="w-full h-0.5 bg-emerald-600/30"></div>
              </div>
              <div className="absolute top-8 -right-7 w-9 h-5 bg-emerald-500 rounded-full transform rotate-45 origin-left flex items-center justify-center">
                <div className="w-full h-0.5 bg-emerald-600/30"></div>
              </div>
            </div>

            {/* Giant Blooming Flower Head */}
            <motion.div 
              animate={{ scale: [1, 1.03, 1] }}
              transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              className={`w-18 h-18 rounded-full bg-gradient-to-br ${config.color} border-4 border-white/40 shadow-lg -mt-3 flex items-center justify-center relative`}
            >
              <span className="text-3xl filter drop-shadow select-none animate-pulse">{config.emoji}</span>
              {/* Sparkling glowing rings if growth is 100 */}
              {growth === 100 && (
                <div className="absolute -inset-1.5 border border-yellow-300 rounded-full animate-ping opacity-35"></div>
              )}
            </motion.div>
          </motion.div>

          {growth === 100 ? (
            <span className="text-[10px] font-extrabold text-amber-600 bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full mt-2 flex items-center gap-1 select-none animate-pulse">
              <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
              Mekar Sempurna! ✨
            </span>
          ) : (
            <span className="text-[10px] font-bold text-[#FF4D8D] bg-[#FFF0F3] border border-pink-100 px-2 py-0.5 rounded-full mt-2 select-none animate-pulse">
              Fase Mekar 💖
            </span>
          )}
        </div>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Banner / Header */}
      <div className="text-center max-w-md mx-auto space-y-2">
        <h2 className="font-serif text-2xl md:text-3xl font-extrabold text-gray-800 flex items-center justify-center gap-2">
          <Sprout className="w-7 h-7 text-emerald-500 animate-bounce" />
          <span>Kebun Cinta Kita 🌸🌱</span>
        </h2>
        <p className="text-xs text-gray-500 font-medium leading-relaxed">
          Pilih benih bunga cinta favorit kalian, lalu siram bersama dengan pesan cinta manis sehari-hari sampai bunganya mekar indah seutuhnya! 🥰
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Plants Selector Side Rail */}
        <div className="lg:col-span-4 bg-white/95 backdrop-blur-md p-5 rounded-3xl border border-pink-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-pink-50 pb-3">
            <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
              <Heart className="w-4 h-4 text-[#FF4D8D]" />
              <span>Daftar Bunga Cinta ({plants.length})</span>
            </span>
            <button
              onClick={() => setShowAddPlantModal(true)}
              className="bg-[#FF85B2] hover:bg-[#FF4D8D] text-white p-1.5 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer"
              title="Tanam Bunga Baru"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {plants.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-400">
              Belum ada bunga yang ditanam. Yuk tanam bunga cinta pertama kalian sekarang! 🌱💕
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
              {plants.map((plant) => {
                const config = PLANT_TYPES[plant.type];
                const isSelected = plant.id === selectedPlantId;
                return (
                  <div
                    key={plant.id}
                    onClick={() => setSelectedPlantId(plant.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between relative group ${
                      isSelected
                        ? 'bg-[#FFF0F3] border-[#FF85B2] shadow-sm font-bold text-[#FF4D8D]'
                        : 'bg-white hover:bg-pink-50/20 border-pink-50/50 text-gray-600'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-2xl select-none">{config.emoji}</span>
                      <div className="truncate">
                        <h4 className="text-xs font-bold truncate">{plant.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] font-semibold text-gray-400 uppercase tracking-wide">
                            Planter: {plant.planter}
                          </span>
                          <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-md bg-white/60 border border-pink-50 text-[#FF85B2]">
                            GP: {plant.growth}%
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {/* Delete icon */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePlant(plant.id);
                        }}
                        className="p-1 text-gray-300 hover:text-rose-500 hover:bg-rose-50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                        title="Cabut bunga"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right column: Active Plant Canvas & Interaction */}
        <div className="lg:col-span-8 space-y-6">
          {activePlant ? (
            <div className="bg-white/95 backdrop-blur-md p-6 rounded-3xl border border-pink-100 shadow-sm relative overflow-hidden flex flex-col items-center">
              
              {/* Background garden patterns */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-100/10 rounded-full -mr-10 -mt-10 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-100/10 rounded-full -ml-10 -mb-10 pointer-events-none" />

              {/* Water pouring animation overlay */}
              <AnimatePresence>
                {isWateringAnimating && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-[#FFF0F3]/30 backdrop-blur-[0.5px] z-30 flex flex-col items-center justify-center"
                  >
                    {/* Pouring watering can animation */}
                    <motion.div
                      animate={{ 
                        rotate: [0, -35, -35, 0],
                        y: [0, -10, -10, 0],
                        x: [30, 20, 20, 30]
                      }}
                      transition={{ duration: 1.8, ease: 'easeInOut' }}
                      className="text-4xl filter drop-shadow mb-2"
                    >
                      🫖💦
                    </motion.div>
                    
                    {/* Water droplets particles */}
                    <div className="flex gap-1.5 mt-1">
                      <motion.div animate={{ y: [0, 20, 45], opacity: [1, 1, 0] }} transition={{ duration: 0.8, repeat: 2 }} className="text-[#FF85B2] font-serif">💧</motion.div>
                      <motion.div animate={{ y: [0, 25, 40], opacity: [1, 1, 0] }} transition={{ duration: 0.6, repeat: 3, delay: 0.1 }} className="text-[#FF85B2] font-serif">💧</motion.div>
                      <motion.div animate={{ y: [0, 15, 50], opacity: [1, 1, 0] }} transition={{ duration: 0.7, repeat: 2, delay: 0.2 }} className="text-[#FF85B2] font-serif">💧</motion.div>
                    </div>

                    <span className="text-xs font-bold text-[#FF4D8D] mt-4 uppercase tracking-wider animate-pulse">
                      Menyiram dengan Pesan Cinta... ✨💖
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Celebration sparkles for reaching 100% */}
              <AnimatePresence>
                {showSparkles && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 z-30 pointer-events-none flex flex-col items-center justify-center bg-white/85 text-center p-6"
                  >
                    <div className="text-5xl animate-bounce">🎉🌸✨🌷💖</div>
                    <h3 className="font-serif text-xl font-black text-[#FF4D8D] mt-4">
                      Selamat, Bunga Cinta Kalian Mekar Sempurna!
                    </h3>
                    <p className="text-xs text-gray-500 mt-2 max-w-sm">
                      Bunga <span className="font-extrabold text-[#FF85B2]">"{activePlant.name}"</span> telah tumbuh sebesar 100%! Ini adalah buah dari kepedulian, kata-kata manis, dan komitmen kalian berdua. Indah sekali hubungan kalian! 💕
                    </p>
                    <button 
                      onClick={() => setShowSparkles(false)}
                      className="mt-4 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-4 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer"
                    >
                      Terima Kasih 🥺❤️
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Top Meta info */}
              <div className="w-full flex items-center justify-between border-b border-pink-50 pb-4 mb-4 select-none">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-gray-400">Judul Bunga:</span>
                  <span className="text-xs font-extrabold text-gray-800">{activePlant.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-bold text-emerald-500 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <Sprout className="w-3 h-3" />
                    <span>Ditanam: {activePlant.createdAt}</span>
                  </span>
                  <span className="text-[10px] font-bold text-[#FF85B2] bg-[#FFF0F3] px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <Heart className="w-3 h-3 fill-pink-400 text-pink-400" />
                    <span>Disiram: {activePlant.wateringCount} kali</span>
                  </span>
                </div>
              </div>

              {/* Graphical Plant Representation Container */}
              <div className="my-6 flex items-center justify-center w-full min-h-[220px]">
                {renderPlantGraphic(activePlant.growth, activePlant.type)}
              </div>

              {/* Growth Progress Bar */}
              <div className="w-full max-w-md bg-gray-100 rounded-full h-3 relative overflow-hidden mt-4 shadow-inner border border-gray-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${activePlant.growth}%` }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  className={`h-full bg-gradient-to-r ${PLANT_TYPES[activePlant.type].color} rounded-full`}
                />
              </div>
              <div className="w-full max-w-md flex justify-between text-[10px] font-bold text-gray-400 mt-1.5 select-none">
                <span>0% Benih</span>
                <span className="text-emerald-500">Tingkat Pertumbuhan: {activePlant.growth}%</span>
                <span>100% Mekar</span>
              </div>

              {/* Watering Action Button & Collapsible input */}
              <div className="w-full max-w-md mt-6 pt-5 border-t border-pink-50 flex flex-col gap-3">
                {!showWateringInput ? (
                  <button
                    onClick={() => setShowWateringInput(true)}
                    className="w-full bg-gradient-to-r from-[#FF85B2] to-rose-400 hover:from-[#FF4D8D] hover:to-[#FF85B2] text-white py-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 shadow-md shadow-pink-100 hover:shadow-lg transition-all hover:scale-[1.01] active:scale-95 cursor-pointer animate-pulse"
                    title="Siram bunga dengan menuliskan pesan manis"
                  >
                    <Droplets className="w-4 h-4 text-white animate-bounce" />
                    <span>Siram Bunga dengan Pesan Cinta 💧💖</span>
                  </button>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-pink-50/10 p-4 rounded-2xl border border-pink-100/40 flex flex-col gap-3"
                  >
                    <div>
                      <label className="block text-[10px] font-extrabold text-[#FF4D8D] uppercase tracking-wider mb-1.5 select-none">
                        Tulis Pesan Cinta / Gombalan Manis untuk Hubungan Kalian:
                      </label>
                      <textarea
                        rows={2}
                        placeholder="Sayang, makasih ya hari ini udah bantuin aku... / Aku kangen banget sama kamu hari ini, bunga kita siram dulu ya biar mekar! 🥰"
                        value={wateringNoteText}
                        onChange={(e) => setWateringNoteText(e.target.value)}
                        className="w-full text-xs p-3 rounded-xl border border-pink-100 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF85B2] text-gray-700 placeholder:text-gray-300 font-medium leading-relaxed"
                      />
                    </div>
                    <div className="flex gap-2 self-end">
                      <button
                        onClick={() => {
                          setShowWateringInput(false);
                          setWateringNoteText('');
                        }}
                        className="text-[11px] font-bold text-gray-400 hover:text-gray-600 bg-white border border-gray-150 px-3.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleWaterPlant}
                        className="bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        Siram Bunga! 💦
                      </button>
                    </div>
                  </motion.div>
                )}
              </div>

              {/* History: Log Siraman Cinta */}
              <div className="w-full mt-6 pt-5 border-t border-pink-50">
                <h4 className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-3 flex items-center gap-1.5 select-none">
                  <History className="w-4 h-4 text-[#FF85B2]" />
                  <span>Log Siraman Cinta ({activePlant.wateringNotes.length})</span>
                </h4>

                {activePlant.wateringNotes.length === 0 ? (
                  <p className="text-[11px] text-center text-gray-400 italic py-4 select-none">
                    Belum ada riwayat siraman di bunga ini. Yuk siram bunga ini dengan pesan cinta pertamamu! 💧
                  </p>
                ) : (
                  <div className="space-y-2.5 max-h-52 overflow-y-auto pr-1">
                    {activePlant.wateringNotes.map((note) => {
                      const isTegar = note.waterer === 'tegar';
                      return (
                        <div
                          key={note.id}
                          className={`p-3 rounded-2xl border text-xs leading-relaxed flex flex-col gap-1 ${
                            isTegar
                              ? 'bg-blue-50/20 border-blue-100/50 ml-3'
                              : 'bg-pink-50/20 border-pink-100/50 mr-3'
                          }`}
                        >
                          <div className="flex items-center justify-between border-b border-black/[0.02] pb-1 mb-1 text-[9px] text-gray-400 font-semibold select-none uppercase tracking-wide">
                            <span className="flex items-center gap-1">
                              <span className="text-xs">👤</span>
                              <span className={isTegar ? 'text-blue-500 font-bold' : 'text-pink-500 font-bold'}>
                                {isTegar ? 'Tegar' : 'Maul'}
                              </span>
                            </span>
                            <span className="flex items-center gap-0.5 font-mono text-[8.5px]">
                              <Clock className="w-2.5 h-2.5" />
                              {note.timestamp}
                            </span>
                          </div>
                          <p className="text-gray-700 italic font-medium">"{note.note}"</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur-md p-10 rounded-3xl border border-pink-100 text-center shadow-sm">
              <p className="text-sm font-semibold text-gray-500">
                Silakan pilih atau tanam bunga cinta kalian di menu sebelah kiri! 🌱
              </p>
            </div>
          )}
        </div>

      </div>

      {/* Modal: Tanam Bunga Baru */}
      <AnimatePresence>
        {showAddPlantModal && (
          <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl p-6 border border-pink-100 shadow-xl max-w-md w-full relative"
            >
              <button
                onClick={() => setShowAddPlantModal(false)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-gray-600 rounded-full bg-gray-50 cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <h3 className="font-serif text-lg font-extrabold text-gray-800 mb-4 flex items-center gap-2">
                <Sprout className="w-5 h-5 text-emerald-500" />
                Tanam Bunga Cinta Baru 🌱
              </h3>

              <form onSubmit={handlePlantSeed} className="space-y-4">
                {/* Plant Name input */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 select-none">
                    Nama / Harapan Bunga Ini:
                  </label>
                  <input
                    type="text"
                    placeholder="Contoh: Cinta Selamanya, Harapan Masa Depan, dll."
                    value={newPlantName}
                    onChange={(e) => setNewPlantName(e.target.value)}
                    className="w-full text-xs px-3.5 py-2.5 rounded-2xl border border-pink-50 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#FF85B2]"
                    maxLength={35}
                  />
                </div>

                {/* Plant Type Selector */}
                <div>
                  <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wide mb-1.5 select-none">
                    Pilih Jenis Benih Bunga Cinta:
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {Object.entries(PLANT_TYPES).map(([key, config]) => {
                      const isSelected = key === newPlantType;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setNewPlantType(key as keyof typeof PLANT_TYPES)}
                          className={`p-3 rounded-2xl border text-left flex flex-col items-center justify-center transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-[#FFF0F3] border-[#FF85B2] shadow-sm ring-1 ring-[#FF85B2]'
                              : 'bg-white hover:bg-pink-50/10 border-pink-50/50'
                          }`}
                        >
                          <span className="text-3xl mb-1 select-none">{config.emoji}</span>
                          <span className="text-[10px] font-extrabold text-gray-800 text-center leading-tight">
                            {config.name.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Description of current seed type */}
                <div className="p-3.5 bg-pink-50/30 rounded-2xl border border-pink-100/30 text-[10.5px] text-gray-400 italic leading-relaxed select-none">
                  {PLANT_TYPES[newPlantType].description}
                </div>

                <div className="flex gap-2.5 pt-2 justify-end">
                  <button
                    type="button"
                    onClick={() => setShowAddPlantModal(false)}
                    className="text-xs font-bold text-gray-400 hover:text-gray-600 bg-white border border-gray-150 px-4 py-2 rounded-2xl active:scale-95 transition-all cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Tanam Benih! 🌱
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
