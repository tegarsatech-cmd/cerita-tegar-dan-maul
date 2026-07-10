import React, { useState, useEffect, useRef } from 'react';
import { User, BackgroundSettings } from '../types';
import { 
  Heart, LogOut, Calendar, Compass, Image as ImageIcon, Mail, PlusCircle, Sparkles, 
  Sliders, Gift, Cake, X, Play, Pause, SkipForward, SkipBack, Volume2, VolumeX, Music,
  Camera, Upload, CheckSquare, HelpCircle, Ticket, Smile, Trash2, RotateCcw, Plus, Link, Sprout, User as UserIcon, ListMusic,
  Menu, Search, Lock
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync, useFirestoreQuota, setQuotaExceeded } from '../lib/firebase';

const DEFAULT_SONGS = [
  {
    title: 'Kisah Indah Kita (Soft Piano)',
    artist: 'Beautiful Melodies',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3'
  },
  {
    title: 'Melodi Hangat Tegar & Maul (Acoustic Guitar)',
    artist: 'Sweet Strings',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3'
  },
  {
    title: 'Detak Jantung Cinta (Lofi Chill Beat)',
    artist: 'Chillout Romance',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3'
  },
  {
    title: 'Selamanya Bersamamu (Sweet Violin)',
    artist: 'Celestial Orchestral',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3'
  },
  {
    title: 'Janji Suci & Setia (Warm Piano Serenade)',
    artist: 'Soft Dreamers Ensemble',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3'
  },
  {
    title: 'Lentera Malam Indah (Calm Chill Guitar)',
    artist: 'Luna Serenade',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3'
  },
  {
    title: 'Genggam Tanganmu Erat (Romantic Violin)',
    artist: 'Elysian Strings',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3'
  },
  {
    title: 'Sinar Pagi Cinta Kita (Bright Acoustic Folk)',
    artist: 'Morning Dew Whispers',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3'
  },
  {
    title: 'Detik Waktu Berharga (Lofi Piano Beat)',
    artist: 'Romantic Beats',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3'
  },
  {
    title: 'Pelukan Hangat Selamanya (Cinematic Orchestral)',
    artist: 'Symphony of Love',
    url: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3'
  }
];

const AVATAR_PRESETS = [
  {
    name: 'Tegar Cartoon Boy',
    url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80'
  },
  {
    name: 'Maul Cartoon Girl',
    url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80'
  },
  {
    name: 'Panda Cute',
    url: 'https://images.unsplash.com/photo-1598188311751-244b41392994?auto=format&fit=crop&w=150&h=150&q=80'
  },
  {
    name: 'Cute Kitten',
    url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=150&h=150&q=80'
  },
  {
    name: 'Cute Bear',
    url: 'https://images.unsplash.com/photo-1559251606-c623743a6d76?auto=format&fit=crop&w=150&h=150&q=80'
  },
  {
    name: 'Love Balloon',
    url: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=150&h=150&q=80'
  }
];

const getDefaultAvatar = (role: string) => {
  if (role === 'tegar') return AVATAR_PRESETS[0].url;
  if (role === 'maul') return AVATAR_PRESETS[1].url;
  return 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80'; // Visitor / Guest
};

const getSpotifyEmbedUrl = (url: string) => {
  if (!url) return '';
  if (url.includes('/embed/')) return url;
  
  const match = url.match(/spotify\.com\/(playlist|track|album)\/([a-zA-Z0-9]+)/);
  if (match) {
    const type = match[1];
    const id = match[2];
    return `https://open.spotify.com/embed/${type}/${id}`;
  }
  return '';
};

interface DashboardViewProps {
  currentUser: User;
  onLogout: () => void;
  onUpdateAvatar?: (avatarUrl: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  bgSettings: BackgroundSettings;
  children: React.ReactNode;
}

export default function DashboardView({
  currentUser,
  onLogout,
  onUpdateAvatar,
  activeTab,
  setActiveTab,
  bgSettings,
  children
}: DashboardViewProps) {
  // Sidebar & Navigation states
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return true;
  });
  const [isMusicDropdownOpen, setIsMusicDropdownOpen] = useState<boolean>(false);
  const isQuotaExceeded = useFirestoreQuota();

  // Music player states
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasRestoredTimeRef = useRef<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentSongIndex, setCurrentSongIndex] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mdl_music_song_index');
      return stored ? parseInt(stored, 10) : 0;
    }
    return 0;
  });
  const [duration, setDuration] = useState<number>(0);
  const [currentTime, setCurrentTime] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mdl_music_current_time');
      return stored ? parseFloat(stored) : 0;
    }
    return 0;
  });
  const [volume, setVolume] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mdl_music_volume');
      return stored ? parseFloat(stored) : 0.5;
    }
    return 0.5;
  });
  const [showPlaylist, setShowPlaylist] = useState<boolean>(false);

  // Custom playlist states synchronized with Firestore
  const isReadOnly = currentUser?.role === 'visitor';
  const [musicSettings, setMusicSettings] = useFirestoreSync<{
    songs: Array<{title: string, artist: string, url: string}>;
    spotifyUrl: string;
    musicPlayerMode: 'mp3' | 'spotify';
  }>(
    'music_settings',
    {
      songs: DEFAULT_SONGS,
      spotifyUrl: 'https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO',
      musicPlayerMode: 'mp3'
    },
    isReadOnly
  );

  const songs = musicSettings.songs;
  const spotifyUrl = musicSettings.spotifyUrl;
  const musicPlayerMode = musicSettings.musicPlayerMode;

  const setSongs = (newSongs: Array<{title: string, artist: string, url: string}> | ((prev: any) => any)) => {
    setMusicSettings(prev => {
      const resolvedSongs = typeof newSongs === 'function' ? newSongs(prev.songs) : newSongs;
      return { ...prev, songs: resolvedSongs };
    });
  };

  const setSpotifyUrl = (newUrl: string | ((prev: any) => any)) => {
    setMusicSettings(prev => {
      const resolvedUrl = typeof newUrl === 'function' ? newUrl(prev.spotifyUrl) : newUrl;
      return { ...prev, spotifyUrl: resolvedUrl };
    });
  };

  const setMusicPlayerMode = (newMode: 'mp3' | 'spotify' | ((prev: any) => any)) => {
    setMusicSettings(prev => {
      const resolvedMode = typeof newMode === 'function' ? newMode(prev.musicPlayerMode) : newMode;
      return { ...prev, musicPlayerMode: resolvedMode };
    });
  };

  // Inputs for adding new song
  const [newSongTitle, setNewSongTitle] = useState('');
  const [newSongArtist, setNewSongArtist] = useState('');
  const [newSongUrl, setNewSongUrl] = useState('');

  // Profile picture states
  const [showAvatarModal, setShowAvatarModal] = useState<boolean>(false);
  const [avatarUrlInput, setAvatarUrlInput] = useState<string>('');
  const [avatarError, setAvatarError] = useState<string | null>(null);

  // Search state variables
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement | null>(null);

  // Close search suggestions on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard shortcut to focus search: Ctrl+K or /
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        const searchInput = document.getElementById('dashboard-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      } else if (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        e.preventDefault();
        const searchInput = document.getElementById('dashboard-search-input');
        if (searchInput) {
          searchInput.focus();
        }
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchTargets = [
    { id: 'timeline', title: 'Timeline & Garis Waktu Perjalanan Cinta 💖', label: 'Timeline & Garis Waktu', keywords: ['timeline', 'garis', 'waktu', 'perjalanan', 'cinta', 'maul', 'tegar', 'momen', 'kenangan', 'hari', 'sejarah'] },
    { id: 'gallery', title: 'Memory Gallery (Galeri Foto & Album) 📷', label: 'Memory Gallery', keywords: ['gallery', 'galeri', 'foto', 'gambar', 'album', 'kenangan', 'momen', 'visual'] },
    { id: 'vault', title: 'Love Letters Vault (Brankas Surat Cinta) 💌', label: 'Love Letters Vault', keywords: ['vault', 'brankas', 'surat', 'cinta', 'pesan', 'rahasia', 'baca', 'tulis'] },
    { id: 'bucket-list', title: 'Bucket List (Target & Impian Bersama) 🗺️', label: 'Bucket List', keywords: ['bucket', 'list', 'target', 'impian', 'bersama', 'rencana', 'tujuan', 'map', 'travel'] },
    { id: 'couple-identity', title: 'Identitas Kita (Profil & Biodata Pasangan) 👤', label: 'Identitas Kita', keywords: ['identity', 'identitas', 'profil', 'biodata', 'pasangan', 'tegar', 'maul', 'umur', 'tanggal', 'ultah'] },
    ...(currentUser.role !== 'visitor' ? [
      { id: 'love-quiz', title: 'Kuis Cinta (Tes Kecocokan Romantis) 📝', label: 'Kuis Cinta', keywords: ['quiz', 'kuis', 'tes', 'kecocokan', 'romantis', 'pertanyaan', 'game', 'permainan'] },
      { id: 'love-coupons', title: 'Kupon Cinta (Kupon Hadiah Spesial) 🎫', label: 'Kupon Cinta', keywords: ['coupons', 'kupon', 'hadiah', 'voucher', 'spesial', 'klaim', 'reward'] },
      { id: 'love-mood', title: 'Love Mood Tracker (Status Mood Hari Ini) 🧸', label: 'Love Mood Tracker', keywords: ['mood', 'tracker', 'status', 'perasaan', 'sedih', 'senang', 'marah', 'capek', 'kabar'] },
      { id: 'date-proposal', title: 'Date Proposal (Ajakan Ngedate & Jalan) 🌹', label: 'Date Proposal', keywords: ['date', 'proposal', 'ajakan', 'ngedate', 'jalan', 'kencan', 'resto', 'pergi'] },
      { id: 'virtual-garden', title: 'Kebun Cinta Virtual (Siram & Rawat Bunga) 🌸', label: 'Kebun Cinta Virtual', keywords: ['garden', 'kebun', 'bunga', 'tanaman', 'virtual', 'siram', 'rawat', 'tumbuh', 'mawar', 'tulip'] },
      { id: 'add-letter', title: 'Tambah Surat Cinta Baru ✍️', label: 'Tambah Surat Cinta', keywords: ['add', 'write', 'letter', 'tambah', 'surat', 'tulis', 'kirim'] },
      { id: 'add-memory', title: 'Tambah Kenangan Foto Baru 📸', label: 'Tambah Kenangan', keywords: ['add', 'memory', 'tambah', 'kenangan', 'foto', 'unggah', 'upload'] },
      { id: 'settings', title: 'Ganti Wallpaper & Musik Background ⚙️', label: 'Ganti Background', keywords: ['settings', 'wallpaper', 'background', 'ganti', 'tema', 'warna', 'musik'] }
    ] : [])
  ];

  const filteredSearchTargets = searchQuery.trim() === ''
    ? [
        { id: 'timeline', label: 'Garis Waktu Perjalanan Cinta 💖', desc: 'Timeline kenangan indah kita' },
        { id: 'gallery', label: 'Memory Gallery 📷', desc: 'Album foto romantis kita' },
        { id: 'vault', label: 'Love Letters Vault 💌', desc: 'Brankas surat cinta rahasia' },
        { id: 'love-mood', label: 'Love Mood Tracker 🧸', desc: 'Status perasaan harian kita' },
        { id: 'virtual-garden', label: 'Kebun Cinta Virtual 🌸', desc: 'Siram & rawat bunga bersama' }
      ].filter(item => {
        if (currentUser.role === 'visitor') {
          return ['timeline', 'gallery', 'vault'].includes(item.id);
        }
        return true;
      })
    : searchTargets.filter(item => {
        const query = searchQuery.toLowerCase();
        return (
          item.title.toLowerCase().includes(query) ||
          item.id.toLowerCase().includes(query) ||
          item.keywords.some(kw => kw.toLowerCase().includes(query))
        );
      });

  const formatTime = (time: number) => {
    if (isNaN(time)) return '0:00';
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
  };

  const handlePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.log('Audio autoplay prevented:', err);
      });
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      const curTime = audioRef.current.currentTime;
      setCurrentTime(curTime);
      localStorage.setItem('mdl_music_current_time', curTime.toString());
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
      if (!hasRestoredTimeRef.current) {
        const storedTime = localStorage.getItem('mdl_music_current_time');
        if (storedTime) {
          const parsedTime = parseFloat(storedTime);
          if (!isNaN(parsedTime) && parsedTime > 0 && parsedTime < audioRef.current.duration) {
            audioRef.current.currentTime = parsedTime;
            setCurrentTime(parsedTime);
          }
        }
        hasRestoredTimeRef.current = true;
      }
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const newTime = parseFloat(e.target.value);
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVol = parseFloat(e.target.value);
    setVolume(newVol);
    if (audioRef.current) {
      audioRef.current.volume = newVol;
    }
  };

  const toggleMute = () => {
    if (audioRef.current) {
      if (volume > 0) {
        audioRef.current.volume = 0;
        setVolume(0);
      } else {
        audioRef.current.volume = 0.5;
        setVolume(0.5);
      }
    }
  };

  const handleNextSong = () => {
    if (songs.length === 0) return;
    setCurrentSongIndex((prev) => (prev + 1) % songs.length);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handlePrevSong = () => {
    if (songs.length === 0) return;
    setCurrentSongIndex((prev) => (prev - 1 + songs.length) % songs.length);
    setIsPlaying(false);
    setCurrentTime(0);
  };

  const handleSongEnded = () => {
    handleNextSong();
  };

  // Auto-play song change if was already playing
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.load();
      audioRef.current.volume = volume;
      if (isPlaying) {
        audioRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(err => {
          setIsPlaying(false);
          console.log('Audio play error:', err);
        });
      }
    }
  }, [currentSongIndex]);

  // Save currentSongIndex to localStorage
  useEffect(() => {
    localStorage.setItem('mdl_music_song_index', currentSongIndex.toString());
  }, [currentSongIndex]);

  // Save volume to localStorage
  useEffect(() => {
    localStorage.setItem('mdl_music_volume', volume.toString());
  }, [volume]);

  // Real-time countdown state
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  // Birthday modal states
  const [showBirthdayModal, setShowBirthdayModal] = useState<boolean>(() => {
    if (currentUser?.role === 'visitor') {
      return false;
    }
    const today = new Date();
    const month = today.getMonth() + 1; // 1-12
    const date = today.getDate(); // 1-31
    const isBirthday = (month === 6 && date === 21) || (month === 5 && date === 4);
    
    if (isBirthday) {
      const hasShown = sessionStorage.getItem('has_shown_birthday_v1');
      if (!hasShown) {
        return true;
      }
    }
    return false;
  });

  const [selectedBirthdayTab, setSelectedBirthdayTab] = useState<'tegar' | 'maul'>(() => {
    const today = new Date();
    const month = today.getMonth() + 1;
    const date = today.getDate();
    if (month === 6 && date === 21) return 'tegar';
    if (month === 5 && date === 4) return 'maul';
    
    // Default to the logged-in user if not their actual birthday
    return currentUser.name.toLowerCase() === 'tegar' ? 'tegar' : 'maul';
  });

  const startDate = new Date('2026-03-07T00:00:00');

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const diffMs = now.getTime() - startDate.getTime();

      if (diffMs > 0) {
        const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
        const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
        const seconds = Math.floor((diffMs / 1000) % 60);

        setTimeLeft({ days, hours, minutes, seconds });
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);

    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: 'timeline', label: 'Lihat Timeline', icon: Compass },
    { id: 'gallery', label: 'Memory Gallery', icon: ImageIcon },
    { id: 'vault', label: 'Love Letters Vault', icon: Mail },
    { id: 'bucket-list', label: 'Bucket List 🗺️', icon: CheckSquare },
    { id: 'couple-identity', label: 'Identitas Kita 👤', icon: UserIcon },
    ...(currentUser.role !== 'visitor' ? [
      { id: 'love-quiz', label: 'Kuis Cinta 📝', icon: HelpCircle },
      { id: 'love-coupons', label: 'Kupon Cinta 🎫', icon: Ticket },
      { id: 'love-mood', label: 'Love Mood 🧸', icon: Smile },
      { id: 'date-proposal', label: 'Pengen Ngedate 🌹', icon: Heart },
      { id: 'virtual-garden', label: 'Kebun Cinta 🌸', icon: Sprout },
      { id: 'add-letter', label: 'Tambah Surat Cinta', icon: PlusCircle },
      { id: 'add-memory', label: 'Tambah Kenangan', icon: Sparkles },
    ] : [])
  ];

  return (
    <div className="w-full flex min-h-screen bg-transparent">
      {/* Mobile Sidebar backdrop */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* LEFT SIDEBAR (VERTICAL NAVIGATION) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white/95 backdrop-blur-md border-r border-pink-100 flex flex-col h-screen transition-transform duration-300 lg:sticky lg:top-0 lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } ${!isSidebarOpen ? 'lg:hidden' : 'lg:flex'}`}
      >
        {/* Sidebar Header */}
        <div className="p-5 border-b border-pink-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-[#FF85B2] animate-bounce">💖</span>
            <h2 className="font-serif text-lg font-bold text-[#FF4D8D] tracking-tight">Our Memories</h2>
          </div>
          {/* Close button on mobile */}
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 hover:bg-pink-50 rounded-lg text-gray-400 hover:text-pink-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Navigation Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-1.5 scrollbar-thin scrollbar-thumb-pink-100">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                id={`nav-btn-${item.id}`}
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  if (window.innerWidth < 1024) {
                    setIsSidebarOpen(false);
                  }
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold border transition-all active:scale-95 cursor-pointer text-left ${
                  isActive
                    ? 'bg-[#FF85B2] text-white border-black/5 shadow-md shadow-pink-100'
                    : 'bg-transparent hover:bg-[#FFF0F3]/50 text-gray-600 hover:text-[#FF4D8D] border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'animate-spin' : ''}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer / User Card */}
        <div className="p-4 border-t border-pink-50 bg-[#FFF0F3]/30">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full border border-pink-200 overflow-hidden bg-pink-50 flex-shrink-0">
              <img
                src={currentUser.avatarUrl || getDefaultAvatar(currentUser.role)}
                alt={currentUser.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none truncate">Role</p>
              <p className="text-xs font-bold text-gray-850 leading-tight truncate">{currentUser.name}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* RIGHT CONTENT CONTAINER */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Banner / Header */}
        <header className="bg-white/85 backdrop-blur-md border-b border-pink-100 py-4 px-6 sticky top-0 z-40 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-3">
            {/* Hamburger button */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 hover:bg-pink-50 rounded-xl text-gray-500 hover:text-[#FF4D8D] transition-colors border border-pink-100 bg-white/50 cursor-pointer flex-shrink-0"
              aria-label="Toggle Navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[#FF85B2] animate-bounce">💖</span>
                <h1 className="font-serif text-xl md:text-2xl font-bold text-[#FF4D8D] tracking-tight">Our Digital Memory Lane</h1>
              </div>
              <p className="text-xs text-gray-500 font-medium lowercase hidden sm:block">
                garis waktu perjalanan cinta <span className="font-semibold text-gray-700">tegar</span> & <span className="font-semibold text-gray-700">maul</span> •{' '}
                <span className="text-[#FF4D8D] font-semibold bg-[#FFF0F3] px-2 py-0.5 rounded-full">
                  Background: {
                    bgSettings.mainBgType === 'pink' ? 'Pink Soft (Default)' :
                    bgSettings.mainBgType === 'black' ? 'Hitam' :
                    bgSettings.mainBgType === 'white' ? 'Putih' :
                    'Custom Wallpaper'
                  }
                </span>
              </p>
            </div>
          </div>

          {/* Account and Logout Info */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 bg-[#FFF0F3]/50 p-2 rounded-2xl border border-pink-100/50">
            <div className="flex items-center gap-3 px-2">
              {/* Profile Picture with Edit Overlay */}
              <div className="relative group">
                <div className="w-10 h-10 rounded-full border-2 border-[#FF85B2] overflow-hidden bg-pink-100 shadow-sm transition-transform group-hover:scale-105 relative select-none">
                  <img
                    src={currentUser.avatarUrl || getDefaultAvatar(currentUser.role)}
                    alt={currentUser.name}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  {/* Hover Edit Overlay */}
                  <button
                    onClick={() => setShowAvatarModal(true)}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
                    title="Ganti Foto Profil"
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                </div>
                {/* Tiny Edit button on the corner for mobile / discoverability */}
                <button
                  onClick={() => setShowAvatarModal(true)}
                  className="absolute -bottom-1 -right-1 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white p-1 rounded-full border border-white shadow-sm cursor-pointer transition-colors"
                  title="Ganti Foto Profil"
                >
                  <Camera className="w-2.5 h-2.5" />
                </button>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF85B2] opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4D8D]"></span>
                  </span>
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider select-none">LOGIN SEBAGAI</span>
                </div>
                <p className="text-xs font-bold text-gray-800 leading-tight">
                  <span className="text-[#FF4D8D] font-black">{currentUser.name}</span>
                </p>
              </div>
            </div>
            
            {/* Birthday Alert Button */}
            {currentUser?.role !== 'visitor' && (
              <button
                id="birthday-alert-btn"
                onClick={() => {
                  setShowBirthdayModal(true);
                }}
                className="flex items-center gap-1 bg-gradient-to-r from-[#FF85B2] to-rose-400 hover:from-[#FF4D8D] hover:to-[#FF85B2] text-white px-3 py-1.5 rounded-xl text-xs font-bold border border-black/10 shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer animate-pulse"
                title="Klik untuk melihat ucapan spesial ulang tahun kita"
              >
                <Gift className="w-3.5 h-3.5" />
                <span>Ucapan Ultah 🎁</span>
              </button>
            )}

            {/* Elegant Search Bar Column */}
            <div ref={searchContainerRef} className="relative z-50">
              <div className="relative flex items-center">
                <Search className="w-3.5 h-3.5 absolute left-3 text-pink-400" />
                <input
                  id="dashboard-search-input"
                  type="text"
                  placeholder="Cari fitur/surat... 🔍"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsSearchFocused(true);
                  }}
                  onFocus={() => setIsSearchFocused(true)}
                  className="pl-8 pr-8 py-1.5 w-[140px] sm:w-[200px] focus:w-[180px] sm:focus:w-[260px] bg-white hover:bg-pink-50/50 focus:bg-white text-xs font-semibold text-gray-750 placeholder-gray-400 rounded-xl border border-pink-100 focus:border-[#FF4D8D] outline-none shadow-sm transition-all duration-300"
                  title="Tekan '/' atau 'Ctrl+K' untuk mencari"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 px-1 hover:bg-pink-100 rounded-md text-gray-450 hover:text-[#FF4D8D] transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                )}
              </div>

              {/* Suggestions Dropdown */}
              <AnimatePresence>
                {isSearchFocused && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute right-0 mt-2 w-[260px] sm:w-[320px] max-h-[380px] overflow-y-auto bg-white/95 backdrop-blur-md rounded-2xl border border-pink-100 shadow-xl py-2 scrollbar-thin scrollbar-thumb-pink-100"
                  >
                    <div className="px-3 py-1.5 text-[10px] font-bold text-pink-400 uppercase tracking-wider select-none border-b border-pink-50/50 mb-1 flex items-center justify-between">
                      <span>{searchQuery.trim() === '' ? 'Rekomendasi Menu 💖' : 'Hasil Pencarian ✨'}</span>
                      <span className="text-[9px] bg-pink-50 text-[#FF4D8D] px-1.5 py-0.5 rounded-md font-mono font-normal">
                        {filteredSearchTargets.length} fitur
                      </span>
                    </div>

                    {filteredSearchTargets.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-gray-400">
                        Tidak ada fitur atau destinasi yang cocok 😢
                        <p className="text-[10px] text-gray-300 mt-1">Coba gunakan kata kunci lain</p>
                      </div>
                    ) : (
                      <div className="space-y-0.5 px-1.5">
                        {filteredSearchTargets.map((item) => (
                          <button
                            key={item.id}
                            onClick={() => {
                              setActiveTab(item.id);
                              setSearchQuery('');
                              setIsSearchFocused(false);
                              if (window.innerWidth < 1024) {
                                setIsSidebarOpen(false);
                              }
                            }}
                            className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FFF0F3] transition-colors flex items-center justify-between group cursor-pointer"
                          >
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-bold text-gray-700 group-hover:text-[#FF4D8D] transition-colors truncate">
                                {item.label}
                              </p>
                              <p className="text-[10px] text-gray-400 truncate">
                                {'desc' in item ? item.desc : ('title' in item ? item.title : '')}
                              </p>
                            </div>
                            <span className="text-[10px] font-bold text-pink-300 group-hover:text-[#FF4D8D] group-hover:translate-x-0.5 transition-all shrink-0 ml-2">
                              Buka ➜
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Ganti Background Button */}
            {currentUser?.role !== 'visitor' && (
              <button
                id="header-bg-settings-btn"
                onClick={() => {
                  setActiveTab('settings');
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer border ${
                  activeTab === 'settings'
                    ? 'bg-[#FF4D8D] text-white border-[#FF4D8D]'
                    : 'bg-white hover:bg-pink-50 text-gray-700 hover:text-[#FF4D8D] border-pink-100'
                }`}
                title="Ganti Wallpaper & Musik Background"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>Ganti Background ⚙️</span>
              </button>
            )}

            {/* Playlist/Music Button */}
            {currentUser?.role !== 'visitor' && (
              <div className="relative">
                <button
                  id="header-playlist-btn"
                  onClick={() => {
                    setIsMusicDropdownOpen(!isMusicDropdownOpen);
                  }}
                  className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer border ${
                    isMusicDropdownOpen 
                      ? 'bg-[#FF4D8D] text-white border-[#FF4D8D]' 
                      : 'bg-white hover:bg-pink-50 text-gray-700 hover:text-[#FF4D8D] border-pink-100'
                  }`}
                  title="Klik untuk memutar musik / playlist kita"
                >
                  <Music className="w-3.5 h-3.5 animate-pulse" />
                  <span>Playlist 🎵</span>
                </button>

                {/* Floating Playlist Card */}
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={isMusicDropdownOpen ? {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    display: 'block'
                  } : {
                    opacity: 0,
                    y: 10,
                    scale: 0.95,
                    transitionEnd: {
                      display: 'none'
                    }
                  }}
                  transition={{ duration: 0.25 }}
                  className="absolute right-0 mt-2 w-[340px] md:w-[460px] bg-white rounded-3xl border border-pink-100 shadow-2xl p-5 z-50 overflow-hidden"
                >
                      {/* Close button for convenient mobile use */}
                      <div className="flex items-center justify-between border-b border-pink-50 pb-3 mb-4 select-none">
                        <div className="flex items-center gap-2">
                          <Music className="w-4 h-4 text-[#FF4D8D]" />
                          <h3 className="font-serif text-sm font-extrabold text-gray-800">
                            Musik Romantis Kita 🎵
                          </h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1 bg-pink-50/50 p-0.5 rounded-xl border border-pink-100/30">
                            <button
                              onClick={() => setMusicPlayerMode('mp3')}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer select-none ${
                                musicPlayerMode === 'mp3'
                                  ? 'bg-[#FF85B2] text-white shadow-sm'
                                  : 'text-gray-500 hover:text-pink-500'
                              }`}
                            >
                              MP3
                            </button>
                            <button
                              onClick={() => setMusicPlayerMode('spotify')}
                              className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-all cursor-pointer select-none ${
                                musicPlayerMode === 'spotify'
                                  ? 'bg-[#FF85B2] text-white shadow-sm'
                                  : 'text-gray-500 hover:text-pink-500'
                              }`}
                            >
                              Spotify
                            </button>
                          </div>
                          <button 
                            onClick={() => setIsMusicDropdownOpen(false)}
                            className="p-1 hover:bg-pink-50 rounded-lg text-gray-400 hover:text-pink-500 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Content of Music Player */}
                      {musicPlayerMode === 'spotify' ? (
                        <div className="flex flex-col gap-3 text-left">
                          {/* Spotify Link Connector Input */}
                          <div className="bg-pink-50/20 p-2.5 rounded-2xl border border-pink-100/50 flex flex-col gap-2">
                            <label className="block text-[9px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1 select-none">
                              <Link className="w-3 h-3 text-[#FF85B2]" />
                              Playlist / Lagu Spotify:
                            </label>
                            <div className="flex gap-1.5 items-center">
                              <input
                                type="text"
                                placeholder="https://open.spotify.com/playlist/..."
                                value={spotifyUrl}
                                onChange={(e) => setSpotifyUrl(e.target.value)}
                                className="w-full text-[11px] px-2.5 py-1.5 rounded-xl border border-pink-100 bg-white focus:outline-none focus:ring-1 focus:ring-[#FF85B2] text-gray-700 min-w-0"
                              />
                              <button
                                onClick={() => {
                                  setSpotifyUrl('https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO');
                                }}
                                className="text-[9px] font-bold text-gray-400 hover:text-[#FF4D8D] bg-white border border-gray-150 p-2 rounded-xl flex items-center gap-1 transition-all active:scale-95 cursor-pointer flex-shrink-0"
                                title="Reset"
                              >
                                <RotateCcw className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          {/* Spotify Embedded Player */}
                          {getSpotifyEmbedUrl(spotifyUrl) ? (
                            <div className="flex flex-col gap-2">
                              <div className="w-full rounded-2xl overflow-hidden border border-pink-100/80 shadow-inner bg-[#191414]/5">
                                <iframe
                                  src={getSpotifyEmbedUrl(spotifyUrl)}
                                  width="100%"
                                  height="240"
                                  frameBorder="0"
                                  allowFullScreen={true}
                                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                                  loading="lazy"
                                  className="w-full transition-all duration-300"
                                ></iframe>
                              </div>
                            </div>
                          ) : (
                            <div className="p-4 text-center text-[10px] text-gray-400 border border-dashed border-pink-100 rounded-2xl bg-pink-50/10">
                              Masukkan URL Spotify yang valid di atas! 💕
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="text-left">
                          {/* Audio element is rendered inside layout */}
                          <div className="flex flex-col gap-4">
                            {/* Album Art & Info & Controls */}
                            <div className="flex items-center gap-3">
                              {/* Vinyl disk animation */}
                              <div className="relative flex-shrink-0 select-none">
                                <div
                                  className={`w-12 h-12 rounded-full bg-zinc-950 border-4 border-zinc-700 shadow-lg flex items-center justify-center relative overflow-hidden ${
                                    isPlaying ? 'animate-spin' : ''
                                  }`}
                                  style={{ animationDuration: '6s' }}
                                >
                                  <div className="w-4 h-4 rounded-full bg-white flex items-center justify-center">
                                    <Heart className="w-2.5 h-2.5 text-[#FF4D8D] fill-[#FF4D8D]" />
                                  </div>
                                </div>
                              </div>

                              <div className="flex-1 min-w-0">
                                <h3 className="font-serif text-xs font-extrabold text-gray-800 truncate">
                                  {songs[currentSongIndex]?.title || 'Tidak ada lagu'}
                                </h3>
                                <p className="text-[9px] text-gray-400 uppercase tracking-wide truncate">
                                  {songs[currentSongIndex]?.artist || ''}
                                </p>
                              </div>

                              {/* Simple Playback controls */}
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={handlePrevSong}
                                  className="p-1.5 hover:bg-pink-50 rounded-lg text-gray-500 hover:text-[#FF4D8D] transition-colors cursor-pointer"
                                  title="Lagu Sebelumnya"
                                >
                                  <SkipBack className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={handlePlayPause}
                                  className="p-2 bg-[#FFF0F3] hover:bg-[#FFE0E6] rounded-xl text-[#FF4D8D] transition-colors cursor-pointer"
                                  title={isPlaying ? 'Pause' : 'Play'}
                                >
                                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                                </button>
                                <button
                                  onClick={handleNextSong}
                                  className="p-1.5 hover:bg-pink-50 rounded-lg text-gray-500 hover:text-[#FF4D8D] transition-colors cursor-pointer"
                                  title="Lagu Berikutnya"
                                >
                                  <SkipForward className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>

                            {/* Seek Bar */}
                            <div className="space-y-1">
                              <input
                                type="range"
                                min="0"
                                max={duration || 100}
                                value={currentTime}
                                onChange={(e) => {
                                  const newTime = parseFloat(e.target.value);
                                  setCurrentTime(newTime);
                                  if (audioRef.current) {
                                    audioRef.current.currentTime = newTime;
                                  }
                                }}
                                className="w-full h-1 bg-pink-100 rounded-lg appearance-none cursor-pointer accent-[#FF85B2]"
                              />
                              <div className="flex justify-between text-[9px] font-mono text-gray-400 font-bold select-none">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(duration)}</span>
                              </div>
                            </div>

                            {/* Song manager - collapsible */}
                            <div className="border-t border-pink-50/50 pt-2.5">
                              <div className="flex items-center justify-between mb-2">
                                <button
                                  onClick={() => setShowPlaylist(!showPlaylist)}
                                  className="text-[10px] font-bold text-gray-400 hover:text-[#FF4D8D] uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                                >
                                  <ListMusic className="w-3 h-3" />
                                  <span>Daftar Lagu ({songs.length})</span>
                                  <span>{showPlaylist ? '▲' : '▼'}</span>
                                </button>
                                <button
                                  onClick={() => {
                                    if (window.confirm('Apakah kamu yakin ingin mengembalikan ke daftar lagu awal sayang? ❤️')) {
                                      setSongs(DEFAULT_SONGS);
                                      setCurrentSongIndex(0);
                                      setIsPlaying(false);
                                    }
                                  }}
                                  className="text-[8.5px] font-bold text-gray-400 hover:text-[#FF4D8D] bg-white border border-gray-150 px-1.5 py-0.5 rounded transition-all cursor-pointer"
                                >
                                  Reset List
                                </button>
                              </div>

                              {showPlaylist && (
                                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                                  {songs.map((song, idx) => {
                                    const isSelected = idx === currentSongIndex;
                                    return (
                                      <div
                                        key={idx}
                                        className={`p-1.5 rounded-lg text-[11px] flex items-center justify-between border ${
                                          isSelected
                                            ? 'bg-[#FFF0F3] text-[#FF4D8D] border-[#FF85B2] font-bold'
                                            : 'bg-white hover:bg-pink-50/30 text-gray-600 border-pink-50'
                                        }`}
                                      >
                                        <button
                                          onClick={() => {
                                            setCurrentSongIndex(idx);
                                            setIsPlaying(false);
                                            setTimeout(() => {
                                              if (audioRef.current) {
                                                audioRef.current.load();
                                                audioRef.current.play().then(() => {
                                                  setIsPlaying(true);
                                                }).catch(err => {
                                                  console.log('Audio autoplay prevented:', err);
                                                });
                                              }
                                            }, 50);
                                          }}
                                          className="flex-1 text-left truncate cursor-pointer"
                                        >
                                          {song.title} - {song.artist}
                                        </button>
                                        {songs.length > 1 && (
                                          <button
                                            onClick={() => {
                                              const updated = songs.filter((_, songIdx) => songIdx !== idx);
                                              setSongs(updated);
                                              if (isSelected) {
                                                setCurrentSongIndex(0);
                                                setIsPlaying(false);
                                              } else if (idx < currentSongIndex) {
                                                setCurrentSongIndex((prev) => prev - 1);
                                              }
                                            }}
                                            className="p-0.5 text-gray-300 hover:text-rose-500 rounded cursor-pointer"
                                          >
                                            <Trash2 className="w-3 h-3" />
                                          </button>
                                        )}
                                      </div>
                                    );
                                  })}

                                  {/* Add song button inside playlist */}
                                  <div className="bg-pink-50/10 p-2 rounded-xl border border-pink-100/30 mt-2 space-y-1.5 text-left">
                                    <p className="text-[8.5px] font-extrabold text-[#FF85B2] uppercase">Tambah Lagu (.mp3 URL):</p>
                                    <div className="grid grid-cols-2 gap-1">
                                      <input
                                        type="text"
                                        placeholder="Judul"
                                        value={newSongTitle}
                                        onChange={(e) => setNewSongTitle(e.target.value)}
                                        className="text-[9px] px-2 py-1 rounded bg-white border border-pink-50 w-full"
                                      />
                                      <input
                                        type="text"
                                        placeholder="Artis"
                                        value={newSongArtist}
                                        onChange={(e) => setNewSongArtist(e.target.value)}
                                        className="text-[9px] px-2 py-1 rounded bg-white border border-pink-50 w-full"
                                      />
                                    </div>
                                    <div className="flex gap-1.5">
                                      <input
                                        type="text"
                                        placeholder="Direct URL Audio"
                                        value={newSongUrl}
                                        onChange={(e) => setNewSongUrl(e.target.value)}
                                        className="text-[9px] px-2 py-1 rounded bg-white border border-pink-50 flex-1 min-w-0"
                                      />
                                      <button
                                        onClick={() => {
                                          if (!newSongTitle || !newSongUrl) {
                                            alert('Harap isi Judul Lagu dan URL Audio!');
                                            return;
                                          }
                                          setSongs((prev) => [...prev, {
                                            title: newSongTitle.trim(),
                                            artist: newSongArtist.trim() || 'Custom',
                                            url: newSongUrl.trim()
                                          }]);
                                          setNewSongTitle('');
                                          setNewSongArtist('');
                                          setNewSongUrl('');
                                        }}
                                        className="bg-[#FF85B2] text-white px-2 py-1 rounded text-[9px] font-bold cursor-pointer flex-shrink-0"
                                      >
                                        Ok
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                </motion.div>
              </div>
            )}

            {currentUser?.role !== 'visitor' && (
              <button
                id="header-account-settings-btn"
                onClick={() => {
                  setActiveTab('account-settings');
                }}
                className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer border ${
                  activeTab === 'account-settings'
                    ? 'bg-[#FF4D8D] text-white border-[#FF4D8D]'
                    : 'bg-white hover:bg-pink-50 text-gray-700 hover:text-[#FF4D8D] border-pink-100'
                }`}
                title="Pengaturan Akun Pasangan"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Pengaturan Akun 🔐</span>
              </button>
            )}

            <button
              id="logout-btn"
              onClick={onLogout}
              className="flex items-center gap-1 bg-white hover:bg-red-50 text-red-500 hover:text-red-600 px-3 py-1.5 rounded-xl text-xs font-semibold border border-red-100 shadow-sm transition-all hover:scale-105 active:scale-95 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 space-y-6">
        
        {/* Quota Notice Banner */}
        {isQuotaExceeded && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-pink-50 to-rose-50 border-2 border-pink-100 rounded-3xl p-5 md:p-6 shadow-sm flex flex-col md:flex-row items-center gap-4 relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 text-pink-100/40 text-8xl font-serif select-none pointer-events-none">☁️</div>
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-pink-500 border border-pink-100 shadow-sm shrink-0">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div className="text-center md:text-left space-y-1 relative z-10 flex-1">
              <h3 className="font-bold text-gray-800 text-sm md:text-base flex items-center justify-center md:justify-start gap-1.5">
                Awan Romantis Kita Sedang Istirahat ☁️✨
              </h3>
              <p className="text-xs md:text-sm text-gray-600 leading-relaxed max-w-3xl">
                Tegar & Maul sayang, kuota sinkronisasi awan harian kita sedang beristirahat sejenak demi kenyamanan bersama. 
                Tapi tenang saja! <span className="font-semibold text-pink-600">Semua memori, surat cinta, foto baru, & perubahan yang kamu buat tetap tersimpan 100% aman di browser ini</span>, 
                dan akan otomatis terunggah selamanya ketika awan cinta kita pulih besok pagi! 💕
              </p>
              <div className="mt-3 flex justify-center md:justify-start">
                <button
                  onClick={() => {
                    setQuotaExceeded(false);
                    window.location.reload();
                  }}
                  className="bg-white/80 hover:bg-white text-pink-600 border border-pink-200 text-xs font-semibold px-4 py-1.5 rounded-2xl shadow-sm transition-all active:scale-95 cursor-pointer flex items-center gap-1"
                >
                  <span>Coba Hubungkan Ulang 🔄</span>
                </button>
              </div>
            </div>
          </motion.div>
        )}
        
        {/* Countdown / Milestone Section */}
        {activeTab === 'timeline' && (
          <motion.section 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="bg-white/90 backdrop-blur-md p-6 rounded-3xl border border-pink-100 shadow-sm relative overflow-hidden"
          >
            {/* Decorative small heart details */}
            <div className="absolute right-4 top-4 text-pink-200 text-5xl opacity-40 select-none font-serif">♥</div>
            <div className="absolute left-4 bottom-4 text-pink-100 text-6xl opacity-30 select-none font-serif">♥</div>

            <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4 text-center md:text-left">
                <div className="w-12 h-12 bg-[#FFF0F3] rounded-2xl flex items-center justify-center text-[#FF85B2] border border-pink-200">
                  <Calendar className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest">Timeline / Countdown</h2>
                  <p className="text-sm font-semibold text-[#FF4D8D] mt-0.5">
                    Mulai Jadian: <span className="font-mono">Sabtu, 7 Maret 2026</span>
                  </p>
                </div>
              </div>

              {/* Time ticking block */}
              <div className="grid grid-cols-4 gap-3 w-full md:w-auto">
                {[
                  { label: 'Hari', value: timeLeft.days },
                  { label: 'Jam', value: timeLeft.hours },
                  { label: 'Menit', value: timeLeft.minutes },
                  { label: 'Detik', value: timeLeft.seconds },
                ].map((item, index) => (
                  <div 
                    key={index} 
                    className="bg-[#FFF0F3]/70 border border-pink-100/60 rounded-2xl p-2 md:p-3 text-center min-w-[70px] md:min-w-[90px] shadow-sm flex flex-col justify-center items-center"
                  >
                    <span className="font-mono text-xl md:text-3xl font-extrabold text-[#FF4D8D] tabular-nums">
                      {item.value}
                    </span>
                    <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mt-1">
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* Permanent Global Audio Player for Background Music */}
        <audio
          ref={audioRef}
          src={songs[currentSongIndex]?.url || ''}
          onTimeUpdate={handleTimeUpdate}
          onLoadedMetadata={handleLoadedMetadata}
          onEnded={handleSongEnded}
        />

        {/* Disabled Music Player Section */}
        {false && currentUser?.role !== 'visitor' && (
          <motion.section
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white/90 backdrop-blur-md p-5 rounded-3xl border border-pink-100 shadow-sm relative overflow-hidden"
          >
            {/* Mode Selector Toggle */}
            <div className="flex items-center justify-between border-b border-pink-50 pb-3 mb-4">
              <div className="flex items-center gap-2">
                <Music className="w-5 h-5 text-[#FF4D8D]" />
                <h3 className="font-serif text-base font-extrabold text-gray-800">
                  Latar Musik Romantis 🎵
                </h3>
              </div>
              <div className="flex items-center gap-1.5 bg-pink-50/50 p-1 rounded-xl border border-pink-100/30">
                <button
                  onClick={() => setMusicPlayerMode('mp3')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer select-none ${
                    musicPlayerMode === 'mp3'
                      ? 'bg-[#FF85B2] text-white shadow-sm'
                      : 'text-gray-500 hover:text-pink-500'
                  }`}
                >
                  Pemutar Musik
                </button>
                <button
                  onClick={() => setMusicPlayerMode('spotify')}
                  className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer select-none ${
                    musicPlayerMode === 'spotify'
                      ? 'bg-[#FF85B2] text-white shadow-sm'
                      : 'text-gray-500 hover:text-pink-500'
                  }`}
                >
                  Spotify Playlist 🟢
                </button>
              </div>
            </div>

            {musicPlayerMode === 'spotify' ? (
              <div className="flex flex-col gap-4">
                {/* Spotify Link Connector Input */}
                <div className="bg-pink-50/20 p-3.5 rounded-2xl border border-pink-100/50 flex flex-col md:flex-row gap-3 items-end">
                  <div className="flex-1 w-full">
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 flex items-center gap-1 select-none">
                      <Link className="w-3.5 h-3.5 text-[#FF85B2]" />
                      Hubungkan Playlist / Lagu Spotify Favorit Kalian:
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO"
                      value={spotifyUrl}
                      onChange={(e) => setSpotifyUrl(e.target.value)}
                      className="w-full text-xs px-3 py-2 rounded-xl border border-pink-100 bg-white focus:outline-none focus:ring-1 focus:ring-[#FF85B2] text-gray-700"
                    />
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => {
                        setSpotifyUrl('https://open.spotify.com/playlist/37i9dQZF1DX4sWSpwq3LiO');
                      }}
                      className="text-[10px] font-bold text-gray-400 hover:text-[#FF4D8D] bg-white border border-gray-150 px-2.5 py-2 rounded-xl flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                      title="Reset ke Playlist Default"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>
                </div>

                {/* Spotify Embedded Player */}
                {getSpotifyEmbedUrl(spotifyUrl) ? (
                  <div className="flex flex-col gap-3">
                    <div className="w-full rounded-2xl overflow-hidden border border-pink-100/80 shadow-inner bg-[#191414]/5">
                      <iframe
                        src={getSpotifyEmbedUrl(spotifyUrl)}
                        width="100%"
                        height={spotifyUrl.includes('playlist') || spotifyUrl.includes('album') ? '380' : '152'}
                        frameBorder="0"
                        allowFullScreen={true}
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        className="w-full transition-all duration-300"
                      ></iframe>
                    </div>

                    {/* Spotify Tips box */}
                    <div className="bg-pink-50/30 p-3.5 rounded-2xl border border-pink-100/50 text-[11px] text-gray-500 leading-relaxed flex flex-col gap-1.5">
                      <p className="font-bold text-[#FF85B2] flex items-center gap-1 select-none">
                        💡 Tips Pemutar Musik Spotify:
                      </p>
                      <ul className="list-disc pl-4 space-y-1.5 text-gray-600">
                        <li>
                          <strong>Daftar Lagu Terpotong (Visual):</strong> Tinggi tampilan playlist sudah diperbesar otomatis menjadi <strong>380px</strong> agar daftar lagunya tidak terpotong dan bisa di-scroll seluruhnya!
                        </li>
                        <li>
                          <strong>Durasi Lagu Terpotong (Hanya Putar 30 Detik):</strong> Ini adalah batasan keamanan & hak cipta resmi dari Spotify. Agar lagu bisa diputar penuh di web, kamu cukup <strong>login ke akun Spotify kamu</strong> di browser ini (buka <a href="https://open.spotify.com" target="_blank" rel="noopener noreferrer" className="text-[#FF85B2] hover:text-[#FF4D8D] underline font-semibold">spotify.com</a> di tab baru dan login). Setelah login, silakan refresh web memori digital ini!
                        </li>
                      </ul>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-gray-400 border border-dashed border-pink-100 rounded-2xl bg-pink-50/10">
                    Masukkan URL Spotify yang valid di atas untuk memuat pemutar musik romantis spotify kalian! 💕
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
                  {/* Left side: Album Art & Info */}
                  <div className="flex items-center gap-4 w-full lg:w-auto">
                    {/* Vinyl disk animation */}
                    <div className="relative flex-shrink-0">
                      <div
                        className={`w-14 h-14 rounded-full bg-zinc-950 border-4 border-zinc-700 shadow-lg flex items-center justify-center relative overflow-hidden ${
                          isPlaying ? 'animate-spin' : ''
                        }`}
                        style={{ animationDuration: '6s' }}
                      >
                        {/* Heart in middle of vinyl disk */}
                        <div className="w-5 h-5 rounded-full bg-white flex items-center justify-center">
                          <Heart className="w-3 h-3 text-[#FF4D8D] fill-[#FF4D8D]" />
                        </div>
                        {/* Vinyl grooves */}
                        <div className="absolute inset-2 border border-zinc-850 rounded-full opacity-40 pointer-events-none"></div>
                        <div className="absolute inset-3 border border-zinc-850 rounded-full opacity-40 pointer-events-none"></div>
                      </div>
                      {/* Tone arm on the disk */}
                      <div
                        className={`absolute -top-1 -right-1 w-4 h-8 origin-top-left transition-transform duration-500 pointer-events-none ${
                          isPlaying ? 'rotate-12' : '-rotate-12'
                        }`}
                      >
                        <div className="w-1.5 h-6 bg-gray-400 rounded-full transform rotate-45 shadow-sm"></div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold text-[#FF85B2] uppercase tracking-wider bg-[#FFF0F3] px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Music className="w-3 h-3 animate-pulse" />
                          <span>Latar Musik Cinta 💖</span>
                        </span>
                        {isPlaying && (
                          <span className="flex gap-0.5 items-end h-2.5">
                            <span className="w-0.5 h-1.5 bg-[#FF85B2] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                            <span className="w-0.5 h-2.5 bg-[#FF85B2] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                            <span className="w-0.5 h-2 bg-[#FF85B2] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                          </span>
                        )}
                      </div>
                      <h3 className="font-serif text-sm font-extrabold text-gray-800 mt-1 truncate">
                        {songs[currentSongIndex]?.title || 'Tidak ada lagu'}
                      </h3>
                      <p className="text-[10px] text-gray-400 mt-0.5 uppercase tracking-wide">
                        {songs[currentSongIndex]?.artist || ''}
                      </p>
                    </div>
                  </div>

                  {/* Middle: Playback controls & Seek Bar */}
                  <div className="flex-1 w-full max-w-md flex flex-col gap-2">
                    {/* Seek Bar */}
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono text-gray-400 select-none w-8 text-right">{formatTime(currentTime)}</span>
                      <div className="flex-1 relative group h-4 flex items-center">
                        <input
                          type="range"
                          min="0"
                          max={duration || 100}
                          value={currentTime}
                          onChange={handleSeek}
                          className="w-full h-1 bg-[#FFF0F3] rounded-lg appearance-none cursor-pointer accent-[#FF85B2] focus:outline-none"
                        />
                      </div>
                      <span className="text-[9px] font-mono text-gray-400 select-none w-8">{formatTime(duration)}</span>
                    </div>

                    {/* Controls buttons */}
                    <div className="flex items-center justify-center gap-4">
                      <button
                        onClick={handlePrevSong}
                        className="p-1.5 text-gray-400 hover:text-[#FF4D8D] active:scale-90 transition-all cursor-pointer"
                        title="Lagu Sebelumnya"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>

                      <button
                        onClick={handlePlayPause}
                        className="p-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-full shadow-md shadow-pink-100 active:scale-95 transition-all cursor-pointer flex items-center justify-center"
                        title={isPlaying ? "Jeda" : "Putar"}
                      >
                        {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white" />}
                      </button>

                      <button
                        onClick={handleNextSong}
                        className="p-1.5 text-gray-400 hover:text-[#FF4D8D] active:scale-90 transition-all cursor-pointer"
                        title="Lagu Selanjutnya"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Right: Volume & Playlist Trigger */}
                  <div className="w-full lg:w-auto flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-3 bg-[#FFF0F3]/30 px-3 py-2 rounded-2xl border border-pink-50/50">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={toggleMute}
                        className="text-gray-400 hover:text-[#FF4D8D] transition-all cursor-pointer"
                      >
                        {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.01"
                        value={volume}
                        onChange={handleVolumeChange}
                        className="w-20 h-1 bg-[#FFF0F3] rounded-lg appearance-none cursor-pointer accent-[#FF85B2]"
                        title={`Volume: ${Math.round(volume * 100)}%`}
                      />
                    </div>
                    
                    <button
                      onClick={() => setShowPlaylist(!showPlaylist)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer select-none ${
                        showPlaylist 
                          ? 'bg-[#FF85B2] text-white' 
                          : 'bg-white text-gray-600 hover:text-[#FF4D8D] border border-pink-100 hover:border-[#FF85B2]'
                      }`}
                      title="Pilih / Atur Daftar Lagu"
                    >
                      <Music className="w-3.5 h-3.5" />
                      <span>Atur Playlist ({songs.length})</span>
                    </button>
                  </div>
                </div>

                {/* Collapsible Playlist selection panel */}
                <AnimatePresence>
                  {showPlaylist && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="mt-4 pt-4 border-t border-pink-100 overflow-hidden"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <h4 className="text-xs font-bold text-[#FF85B2] uppercase tracking-wider flex items-center gap-1.5 select-none">
                          <Music className="w-3.5 h-3.5 animate-pulse" />
                          <span>Daftar Musik Cinta Favorit Kalian:</span>
                        </h4>
                        <button
                          onClick={() => {
                            if (window.confirm('Reset daftar lagu ke default romantis?')) {
                              setSongs(DEFAULT_SONGS);
                              setCurrentSongIndex(0);
                              setIsPlaying(false);
                            }
                          }}
                          className="text-[9px] font-bold text-gray-400 hover:text-[#FF4D8D] bg-white border border-gray-150 px-2 py-1 rounded-lg flex items-center gap-1 transition-all active:scale-95 cursor-pointer self-start sm:self-auto"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          Ganti Playlist Default
                        </button>
                      </div>

                      {/* Songs list with Delete Option */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1 mb-4">
                        {songs.map((song, idx) => {
                          const isSelected = idx === currentSongIndex;
                          return (
                            <div
                              key={idx}
                              className={`p-2 rounded-xl text-xs flex items-center justify-between border ${
                                isSelected
                                  ? 'bg-[#FFF0F3] text-[#FF4D8D] border-[#FF85B2] font-bold shadow-sm'
                                  : 'bg-white hover:bg-pink-50/30 text-gray-600 border-pink-50'
                              }`}
                            >
                              <button
                                onClick={() => {
                                  setCurrentSongIndex(idx);
                                  // Auto play when selected
                                  setIsPlaying(false);
                                  setTimeout(() => {
                                    if (audioRef.current) {
                                      audioRef.current.load();
                                      audioRef.current.play().then(() => {
                                        setIsPlaying(true);
                                      }).catch(err => {
                                        console.log('Audio autoplay prevented:', err);
                                      });
                                    }
                                  }, 50);
                                }}
                                className="flex-1 text-left flex items-center gap-2.5 min-w-0 cursor-pointer"
                              >
                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono flex-shrink-0 ${
                                  isSelected ? 'bg-[#FF85B2] text-white animate-bounce' : 'bg-gray-100 text-gray-400'
                                }`}>
                                  {idx + 1}
                                </span>
                                <div className="truncate">
                                  <p className="truncate font-medium">{song.title}</p>
                                  <p className="text-[9px] text-gray-400 font-normal uppercase tracking-wider">{song.artist}</p>
                                </div>
                              </button>

                              <div className="flex items-center gap-1">
                                {isSelected && (
                                  <span className="flex gap-0.5 items-end h-3 mr-2">
                                    <span className="w-0.5 h-2 bg-[#FF4D8D] rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                                    <span className="w-0.5 h-3 bg-[#FF4D8D] rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                                    <span className="w-0.5 h-1.5 bg-[#FF4D8D] rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                                  </span>
                                )}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (songs.length <= 1) {
                                      alert('Minimal harus ada 1 lagu di dalam playlist!');
                                      return;
                                    }
                                    const updated = songs.filter((_, songIdx) => songIdx !== idx);
                                    setSongs(updated);
                                    if (isSelected) {
                                      setCurrentSongIndex(0);
                                      setIsPlaying(false);
                                    } else if (idx < currentSongIndex) {
                                      setCurrentSongIndex((prev) => prev - 1);
                                    }
                                  }}
                                  className="p-1 text-gray-300 hover:text-rose-500 rounded-lg hover:bg-rose-50 cursor-pointer transition-colors"
                                  title="Hapus lagu ini"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Form to Add Custom Music */}
                      <div className="bg-pink-50/10 p-3 rounded-2xl border border-pink-100/30">
                        <span className="block text-[10px] font-extrabold text-[#FF85B2] uppercase tracking-wider mb-2 flex items-center gap-1.5">
                          <Plus className="w-3 h-3" />
                          Tambah Lagu Favorit Kalian Sendiri (Input Storage URL):
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                          <input
                            type="text"
                            placeholder="Judul Lagu"
                            value={newSongTitle}
                            onChange={(e) => setNewSongTitle(e.target.value)}
                            className="text-xs px-2.5 py-1.5 rounded-xl border border-pink-50 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#FF85B2]"
                          />
                          <input
                            type="text"
                            placeholder="Artis"
                            value={newSongArtist}
                            onChange={(e) => setNewSongArtist(e.target.value)}
                            className="text-xs px-2.5 py-1.5 rounded-xl border border-pink-50 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#FF85B2]"
                          />
                          <div className="flex gap-1.5">
                            <input
                              type="text"
                              placeholder="Direct Audio URL (.mp3)"
                              value={newSongUrl}
                              onChange={(e) => setNewSongUrl(e.target.value)}
                              className="text-xs px-2.5 py-1.5 rounded-xl border border-pink-50 bg-white text-gray-700 focus:outline-none focus:ring-1 focus:ring-[#FF85B2] flex-1 min-w-0"
                            />
                            <button
                              onClick={() => {
                                if (!newSongTitle || !newSongUrl) {
                                  alert('Harap isi Judul Lagu dan URL Audio!');
                                  return;
                                }
                                const cleanUrl = newSongUrl.trim();
                                if (!cleanUrl.startsWith('http://') && !cleanUrl.startsWith('https://')) {
                                  alert('Harap masukkan URL http:// atau https:// yang valid!');
                                  return;
                                }
                                const added = {
                                  title: newSongTitle.trim(),
                                  artist: newSongArtist.trim() || 'Custom Song',
                                  url: cleanUrl,
                                };
                                setSongs((prev) => [...prev, added]);
                                setNewSongTitle('');
                                setNewSongArtist('');
                                setNewSongUrl('');
                              }}
                              className="bg-[#FF85B2] hover:bg-[#FF4D8D] text-white px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              Tambah
                            </button>
                          </div>
                        </div>
                        <span className="block text-[8.5px] text-gray-400 mt-1.5 select-none leading-relaxed">
                          *Tips: Kamu bisa menggunakan direct link file mp3 dari Cloud Storage, Discord, CDN, atau server mana pun yang dapat diakses publik.
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </motion.section>
        )}

        {/* Dynamic Inner Page Content */}
        <section className="min-h-[400px]">
          {children}
        </section>
      </main>

      {/* Footer */}
      <footer className="py-8 text-center bg-transparent mt-12">
        <p className="text-xs font-medium text-gray-400 uppercase tracking-widest italic flex items-center justify-center gap-1.5">
          <span>selamat datang di our digital memory lane</span>
        </p>
      </footer>
    </div>

      {/* Birthday Modal Overlay */}
      <AnimatePresence>
        {showBirthdayModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-white rounded-3xl p-6 shadow-2xl border-2 border-pink-100 overflow-hidden"
            >
              {/* Confetti decoration banner */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-pink-300 via-[#FF85B2] to-yellow-300" />
              
              {/* Close button */}
              <button
                onClick={() => {
                  sessionStorage.setItem('has_shown_birthday_v1', 'true');
                  setShowBirthdayModal(false);
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Title & Celebration Header */}
              <div className="text-center mt-2 mb-6">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FFF0F3] text-[#FF4D8D] mb-3 animate-bounce">
                  <Cake className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-2xl font-black text-gray-800 tracking-tight">
                  Hari Spesial & Ucapan Romantis 🎂
                </h3>
                <p className="text-xs text-gray-400 font-medium lowercase mt-1">
                  saat salah satu dari kita merayakan hari menetas yang indah
                </p>
              </div>

              {/* Toggle Tabs */}
              <div className="bg-[#FFF0F3] rounded-2xl p-1 border border-pink-100 flex shadow-sm mb-6">
                <button
                  type="button"
                  onClick={() => setSelectedBirthdayTab('tegar')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    selectedBirthdayTab === 'tegar'
                      ? 'bg-[#FF85B2] text-white shadow-sm'
                      : 'text-[#FF4D8D] hover:bg-white/50'
                  }`}
                >
                  <span>Tegar (21 Juni)</span>
                  {selectedBirthdayTab === 'tegar' && <span>🎂</span>}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedBirthdayTab('maul')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold tracking-wide transition-all flex items-center justify-center gap-2 cursor-pointer ${
                    selectedBirthdayTab === 'maul'
                      ? 'bg-[#FF85B2] text-white shadow-sm'
                      : 'text-[#FF4D8D] hover:bg-white/50'
                  }`}
                >
                  <span>Maul (4 Mei)</span>
                  {selectedBirthdayTab === 'maul' && <span>💝</span>}
                </button>
              </div>

              {/* Card Container */}
              <div className="bg-gradient-to-br from-[#FFF0F3]/40 to-pink-50/20 border border-pink-100/50 rounded-2xl p-5 relative overflow-hidden min-h-[220px]">
                {/* Background soft hearts decoration */}
                <div className="absolute right-2 bottom-2 text-pink-200/20 text-8xl font-serif select-none">♥</div>
                
                {selectedBirthdayTab === 'tegar' ? (
                  <motion.div
                    key="tegar-wish"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold bg-[#FF85B2] text-white px-2.5 py-0.5 rounded-full">Untuk Tegar</span>
                      <span className="text-xs font-semibold text-gray-400">Setiap 21 Juni</span>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-[#FF4D8D] leading-tight">
                      Selamat Ulang Tahun, Tegarku sayang! ❤️
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-sans whitespace-pre-line italic">
                      Hari ini adalah hari istimewa untuk cowok paling berharga dalam hidupku. Terima kasih telah hadir membawa kehangatan, tawa, dan rasa aman yang luar biasa. Setiap detik bersamamu adalah anugerah terindah.

                      Semoga di usia yang baru ini, kamu selalu diberikan kesehatan, kelancaran dalam segala hal, dan kebahagiaan yang tak pernah putus. Aku akan selalu ada di sampingmu, menemani setiap langkah dan mimpimu.

                      Tiup lilinnya dan rasakan peluk hangatku dari jauh! Love you so much! 🥰✨
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="maul-wish"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="space-y-3"
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold bg-[#FF85B2] text-white px-2.5 py-0.5 rounded-full">Untuk Maul</span>
                      <span className="text-xs font-semibold text-gray-400">Setiap 4 Mei</span>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-[#FF4D8D] leading-tight">
                      Selamat Ulang Tahun, Maulku sayang! 💖
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed font-sans whitespace-pre-line italic">
                      Selamat bertambah usia untuk gadis tercantik, termanis, dan paling penyayang yang selalu berhasil meluluhkan hatiku. Terima kasih sudah menjadi warna terindah di duniaku, sabar menghadapi segala kurangku, dan mencintaiku setulus ini.

                      Semoga semua doa, harapan, dan impian manis yang kamu langitkan hari ini segera dikabulkan oleh-Nya. Aku berjanji untuk terus menjagamu, membuatmu tersenyum setiap hari, dan mencintaimu lebih banyak lagi.

                      Selamat hari menetas, bidadariku! I love you to the moon and back! 🎂💝
                    </p>
                  </motion.div>
                )}
              </div>

              {/* Action/Close button */}
              <div className="mt-6">
                <button
                  onClick={() => {
                    sessionStorage.setItem('has_shown_birthday_v1', 'true');
                    setShowBirthdayModal(false);
                  }}
                  className="w-full py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold uppercase tracking-wider transition-all border border-black/10 active:scale-95 cursor-pointer shadow-md shadow-pink-100 flex items-center justify-center gap-2"
                >
                  <span>Tutup Ucapan & Lanjut Menelusuri Cinta ❤️</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Ganti Foto Profil Modal */}
      <AnimatePresence>
        {showAvatarModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-md bg-white rounded-3xl p-6 shadow-2xl border-2 border-pink-100 overflow-hidden"
            >
              {/* Decorative top accent line */}
              <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-pink-300 via-[#FF85B2] to-rose-400" />

              {/* Close button */}
              <button
                onClick={() => {
                  setShowAvatarModal(false);
                  setAvatarError(null);
                  setAvatarUrlInput('');
                }}
                className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Header */}
              <div className="text-center mt-2 mb-6 select-none">
                <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#FFF0F3] text-[#FF4D8D] mb-3">
                  <Camera className="w-7 h-7" />
                </div>
                <h3 className="font-serif text-2xl font-black text-gray-800 tracking-tight">
                  Ganti Foto Profil 📸
                </h3>
                <p className="text-xs text-gray-400 font-medium lowercase mt-1">
                  ekspresikan dirimu dengan foto profil favoritmu
                </p>
              </div>

              {/* Real-time avatar preview */}
              <div className="flex flex-col items-center justify-center mb-6">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2 select-none">Pratinjau Foto Baru:</p>
                <div className="w-24 h-24 rounded-full border-4 border-[#FF85B2] overflow-hidden bg-pink-100 shadow-md">
                  <img
                    src={avatarUrlInput || currentUser.avatarUrl || getDefaultAvatar(currentUser.role)}
                    alt="Pratinjau Avatar"
                    className="w-full h-full object-cover"
                    onError={() => {
                      if (avatarUrlInput) {
                        setAvatarError('URL gambar tidak valid atau tidak bisa dimuat! 😢');
                      }
                    }}
                  />
                </div>
                {avatarError && (
                  <p className="text-[11px] text-red-500 font-medium mt-2 bg-red-50 px-3 py-1 rounded-full border border-red-100">
                    {avatarError}
                  </p>
                )}
              </div>

              {/* Avatar choices: Preset Grid */}
              <div className="space-y-4">
                <div>
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2.5 select-none">Pilih dari Preset Lucu:</h4>
                  <div className="grid grid-cols-6 gap-2">
                    {AVATAR_PRESETS.map((preset, idx) => {
                      const isSelected = avatarUrlInput === preset.url || (!avatarUrlInput && currentUser.avatarUrl === preset.url) || (!avatarUrlInput && !currentUser.avatarUrl && getDefaultAvatar(currentUser.role) === preset.url);
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setAvatarUrlInput(preset.url);
                            setAvatarError(null);
                          }}
                          className={`w-11 h-11 rounded-full border-2 overflow-hidden transition-all active:scale-90 cursor-pointer shadow-sm relative ${
                            isSelected ? 'border-[#FF4D8D] scale-110 ring-2 ring-pink-100' : 'border-gray-200 hover:border-pink-300'
                          }`}
                          title={preset.name}
                        >
                          <img src={preset.url} alt={preset.name} className="w-full h-full object-cover" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Options Divider */}
                <div className="flex items-center my-3 select-none">
                  <div className="flex-1 border-t border-pink-100"></div>
                  <span className="px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">atau</span>
                  <div className="flex-1 border-t border-pink-100"></div>
                </div>

                {/* Upload custom file or URL */}
                <div className="space-y-3">
                  {/* File Upload Box */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 select-none">Upload Foto Kamu Sendiri:</label>
                    <div className="relative border-2 border-dashed border-pink-200 hover:border-[#FF85B2] rounded-2xl p-4 transition-colors flex flex-col items-center justify-center bg-pink-50/20 group cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            if (file.size > 5 * 1024 * 1024) {
                              setAvatarError('Ukuran file terlalu besar! Maksimal 5MB ya sayang! 🥺');
                              return;
                            }
                            const reader = new FileReader();
                            reader.onload = (event) => {
                              if (event.target?.result) {
                                setAvatarUrlInput(event.target.result as string);
                                setAvatarError(null);
                              }
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                      />
                      <Upload className="w-6 h-6 text-[#FF85B2] group-hover:scale-110 transition-transform duration-200 mb-1" />
                      <p className="text-xs font-semibold text-gray-600">Klik / Tarik foto ke sini</p>
                      <p className="text-[10px] text-gray-400">Format JPG, PNG, GIF (Maks 5MB)</p>
                    </div>
                  </div>

                  {/* URL Input */}
                  <div>
                    <label className="block text-[11px] font-bold text-gray-400 uppercase tracking-wider mb-1 select-none">Atau Masukkan URL Foto:</label>
                    <input
                      type="text"
                      placeholder="https://example.com/foto-kamu.jpg"
                      value={avatarUrlInput.startsWith('data:') ? '' : avatarUrlInput}
                      onChange={(e) => {
                        setAvatarUrlInput(e.target.value);
                        setAvatarError(null);
                      }}
                      className="w-full px-4 py-2 text-xs border border-pink-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#FF85B2] bg-pink-50/10 placeholder-gray-300 font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="flex gap-2.5 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setShowAvatarModal(false);
                    setAvatarError(null);
                    setAvatarUrlInput('');
                  }}
                  className="flex-1 py-3 bg-gray-50 hover:bg-gray-100 text-gray-500 rounded-2xl text-xs font-bold tracking-wider transition-all border border-gray-100 active:scale-95 cursor-pointer text-center uppercase"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onUpdateAvatar) {
                      const finalUrl = avatarUrlInput || currentUser.avatarUrl || getDefaultAvatar(currentUser.role);
                      onUpdateAvatar(finalUrl);
                    }
                    setShowAvatarModal(false);
                    setAvatarError(null);
                    setAvatarUrlInput('');
                  }}
                  className="flex-1 py-3 bg-[#FF85B2] hover:bg-[#FF4D8D] text-white rounded-2xl text-xs font-bold tracking-wider transition-all border border-black/10 active:scale-95 cursor-pointer shadow-md shadow-pink-100 flex items-center justify-center gap-1.5 uppercase"
                >
                  <span>Simpan</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
