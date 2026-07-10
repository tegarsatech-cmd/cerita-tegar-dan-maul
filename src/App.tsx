/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { User, Memory, LoveLetter, BackgroundSettings } from './types';
import { 
  INITIAL_MEMORIES, 
  INITIAL_LOVE_LETTERS, 
  INITIAL_BACKGROUND_SETTINGS 
} from './data';

import LoginView from './components/LoginView';
import DashboardView from './components/DashboardView';
import TimelineView from './components/TimelineView';
import GalleryView from './components/GalleryView';
import AddMemoryView from './components/AddMemoryView';
import LettersVaultView from './components/LettersVaultView';
import AddLetterView from './components/AddLetterView';
import BackgroundSettingsView from './components/BackgroundSettingsView';
import AccountSettingsView from './components/AccountSettingsView';
import BucketListView from './components/BucketListView';
import LoveQuizView from './components/LoveQuizView';
import LoveCouponsView from './components/LoveCouponsView';
import LoveMoodView from './components/LoveMoodView';
import DateProposalView from './components/DateProposalView';
import VirtualGardenView from './components/VirtualGardenView';
import CoupleIdentityView from './components/CoupleIdentityView';
import { motion, AnimatePresence } from 'motion/react';
import { useFirestoreSync } from './lib/firebase';

export default function App() {
  // 1. App States (synchronized with localStorage)
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const stored = localStorage.getItem('mdl_user');
    if (stored) {
      const parsed = JSON.parse(stored);
      const persistedAvatar = localStorage.getItem(`mdl_avatar_${parsed.role}`);
      if (persistedAvatar) {
        parsed.avatarUrl = persistedAvatar;
      }
      return parsed;
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('mdl_active_tab') || 'timeline';
  });

  const isVisitor = !currentUser || currentUser.role === 'visitor';

  const [memories, setMemories] = useFirestoreSync<Memory[]>(
    'memories',
    INITIAL_MEMORIES,
    isVisitor
  );

  const [letters, setLetters] = useFirestoreSync<LoveLetter[]>(
    'letters',
    INITIAL_LOVE_LETTERS,
    isVisitor
  );

  const [bgSettings, setBgSettings] = useFirestoreSync<BackgroundSettings>(
    'bg_settings',
    INITIAL_BACKGROUND_SETTINGS,
    isVisitor
  );

  const [tegarProfile, setTegarProfile] = useFirestoreSync<any>(
    'profile_tegar',
    {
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
    },
    isVisitor
  );

  const [maulProfile, setMaulProfile] = useFirestoreSync<any>(
    'profile_maul',
    {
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
    },
    isVisitor
  );

  const [credentials, setCredentials] = useFirestoreSync<any>(
    'user_credentials',
    {
      tegarName: 'tegar',
      tegarPin: '210606',
      maulName: 'maul',
      maulPin: '040508'
    },
    isVisitor
  );

  // Dynamically synchronize the currentUser with real-time Firestore profile
  const activeTegarAvatar = tegarProfile?.avatarImage || localStorage.getItem('mdl_avatar_tegar') || '';
  const activeMaulAvatar = maulProfile?.avatarImage || localStorage.getItem('mdl_avatar_maul') || '';

  const activeTegarName = tegarProfile?.nickname || 'Tegar';
  const activeMaulName = maulProfile?.nickname || 'Maul';

  const syncedCurrentUser = currentUser ? {
    ...currentUser,
    name: currentUser.role === 'tegar' ? activeTegarName : currentUser.role === 'maul' ? activeMaulName : currentUser.name,
    avatarUrl: currentUser.role === 'tegar' ? activeTegarAvatar : currentUser.role === 'maul' ? activeMaulAvatar : currentUser.avatarUrl
  } : null;

  // 2. Persistance Handlers
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('mdl_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('mdl_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('mdl_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    if (currentUser?.role === 'visitor') {
      const allowedTabsForVisitor = ['timeline', 'gallery', 'vault', 'bucket-list', 'couple-identity'];
      if (!allowedTabsForVisitor.includes(activeTab)) {
        setActiveTab('timeline');
      }
    }
  }, [currentUser, activeTab]);

  // 3. App Actions
  const handleLoginSuccess = (user: User) => {
    const persistedAvatar = localStorage.getItem(`mdl_avatar_${user.role}`);
    const userWithAvatar = {
      ...user,
      avatarUrl: persistedAvatar || user.avatarUrl
    };
    setCurrentUser(userWithAvatar);
    setActiveTab('timeline');
  };

  const handleLogout = () => {
    if (confirm('Yakin ingin keluar dari galeri cinta kita, sayang? 🥺❤️')) {
      setCurrentUser(null);
    }
  };

  const handleUpdateAvatar = (avatarUrl: string) => {
    if (currentUser) {
      const updated = { ...currentUser, avatarUrl };
      setCurrentUser(updated);
      localStorage.setItem(`mdl_avatar_${currentUser.role}`, avatarUrl);

      // Real-time Firestore sync of avatar
      if (currentUser.role === 'tegar') {
        setTegarProfile((prev: any) => ({ ...prev, avatarImage: avatarUrl }));
      } else if (currentUser.role === 'maul') {
        setMaulProfile((prev: any) => ({ ...prev, avatarImage: avatarUrl }));
      }
    }
  };

  const handleAddMemory = (newMem: Omit<Memory, 'id' | 'uploadDate'>) => {
    const dateToday = new Date().toISOString().split('T')[0];
    const createdItem: Memory = {
      ...newMem,
      id: `mem-${Date.now()}`,
      uploadDate: dateToday
    };
    setMemories((prev) => [createdItem, ...prev]);
  };

  const handleDeleteMemory = (id: string) => {
    setMemories((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAddLetter = (newLetter: Omit<LoveLetter, 'id' | 'createdAt'>) => {
    const dateToday = new Date().toISOString().split('T')[0];
    const createdLetter: LoveLetter = {
      ...newLetter,
      id: `let-${Date.now()}`,
      createdAt: dateToday
    };
    setLetters((prev) => [createdLetter, ...prev]);
  };

  const handleDeleteLetter = (id: string) => {
    setLetters((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSaveBgSettings = (settings: BackgroundSettings) => {
    setBgSettings(settings);
    setActiveTab('timeline'); // route back to dashboard
  };

  const handleCancelBgSettings = () => {
    setActiveTab('timeline');
  };

  // 4. Background styling logic
  const mainStyle: React.CSSProperties = bgSettings.mainBgType === 'custom' && bgSettings.mainBgCustomUrl
    ? {
        backgroundImage: `url(${bgSettings.mainBgCustomUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }
    : bgSettings.mainBgType === 'black'
    ? {
        backgroundColor: '#121212',
      }
    : bgSettings.mainBgType === 'white'
    ? {
        backgroundColor: '#FFFFFF',
      }
    : {
        backgroundColor: '#FFF0F3', // Natural Tones lovely pink/white background
      };

  // 5. Active Tab Router
  const renderActiveContent = () => {
    switch (activeTab) {
      case 'timeline':
        return <TimelineView memories={memories} />;
      case 'gallery':
        return (
          <GalleryView 
            memories={memories} 
            onDeleteMemory={handleDeleteMemory} 
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'add-memory':
        return (
          <AddMemoryView
            onAddMemory={handleAddMemory}
            onNavigateToGallery={() => setActiveTab('gallery')}
          />
        );
      case 'vault':
        return (
          <LettersVaultView 
            letters={letters} 
            onDeleteLetter={handleDeleteLetter} 
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'add-letter':
        return (
          <AddLetterView
            currentUser={syncedCurrentUser!}
            onAddLetter={handleAddLetter}
            onNavigateToVault={() => setActiveTab('vault')}
          />
        );
      case 'settings':
        return (
          <BackgroundSettingsView
            currentSettings={bgSettings}
            onSaveSettings={handleSaveBgSettings}
            onCancel={handleCancelBgSettings}
          />
        );
      case 'account-settings':
        return (
          <AccountSettingsView
            credentials={credentials}
            onSaveCredentials={setCredentials}
            onCancel={() => setActiveTab('timeline')}
          />
        );
      case 'bucket-list':
        return (
          <BucketListView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'love-quiz':
        return (
          <LoveQuizView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'love-coupons':
        return (
          <LoveCouponsView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'love-mood':
        return (
          <LoveMoodView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'date-proposal':
        return (
          <DateProposalView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'virtual-garden':
        return (
          <VirtualGardenView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
          />
        );
      case 'couple-identity':
        return (
          <CoupleIdentityView
            currentUser={syncedCurrentUser!}
            isReadOnly={syncedCurrentUser?.role === 'visitor'}
            tegarProfile={tegarProfile}
            setTegarProfile={setTegarProfile}
            maulProfile={maulProfile}
            setMaulProfile={setMaulProfile}
          />
        );
      default:
        return <TimelineView memories={memories} />;
    }
  };

  // Render LoginView if user session is inactive
  if (!currentUser) {
    return (
      <LoginView 
        onLoginSuccess={handleLoginSuccess} 
        bgSettings={bgSettings} 
        credentials={credentials}
      />
    );
  }

  return (
    <div 
      className="min-h-screen w-full transition-all duration-500 relative flex flex-col"
      style={mainStyle}
    >
      {/* Absolute Translucent glassmorphism overlay if using custom background to guarantee contrast readability */}
      {bgSettings.mainBgType === 'custom' && (
        <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] pointer-events-none" />
      )}

      {/* Main Dashboard Layout wrapper */}
      <div className="relative z-10 flex-1 flex flex-col">
        <DashboardView
          currentUser={syncedCurrentUser!}
          onLogout={handleLogout}
          onUpdateAvatar={handleUpdateAvatar}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          bgSettings={bgSettings}
        >
          {/* Animated page enter / exit effects */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.35, ease: 'easeInOut' }}
            >
              {renderActiveContent()}
            </motion.div>
          </AnimatePresence>
        </DashboardView>
      </div>
    </div>
  );
}
