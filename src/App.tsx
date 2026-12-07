import React, { useState, useEffect } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { GothicBackground } from './components/GothicBackground';
import { AgeGate } from './components/AgeGate';
import { WelcomeScreen } from './components/WelcomeScreen';
import { CategoriesView } from './components/CategoriesView';
import { CharactersShowView } from './components/CharactersShowView';
import { CharacterDetailModal } from './components/CharacterDetailModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/AdminDashboard';
import {
  INITIAL_CATEGORIES,
  INITIAL_CHARACTERS,
  INITIAL_STORIES,
  INITIAL_INFOS,
  INITIAL_NPCS,
  INITIAL_LINKS,
} from './data/initialData';
import {
  Category,
  Character,
  Story,
  InfoDetail,
  NPCList,
  LinkDestination,
  CharacterFullAggregate,
} from './types';
import { RelationalDatabaseService, JoinQueryStats } from './services/dbService';
import { auth } from './firebase';
import { Moon, Lock, LayoutDashboard, RefreshCw, AlertTriangle } from 'lucide-react';

export default function App() {
  // Navigation state for Public UI Flow (Pages 1 to 5)
  const [isAgeVerified, setIsAgeVerified] = useState(false);
  const [welcomeEntered, setWelcomeEntered] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  
  // Step 5 Fetch & Join States
  const [selectedCharacterAggregate, setSelectedCharacterAggregate] = useState<CharacterFullAggregate | null>(null);
  const [selectedCharacterStats, setSelectedCharacterStats] = useState<JoinQueryStats | null>(null);
  const [isFetchingDetail, setIsFetchingDetail] = useState(false);

  // Admin state (Firebase Google Auth)
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [showAdminLoginModal, setShowAdminLoginModal] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState<'public' | 'admin'>('public');
  const [toastError, setToastError] = useState<string | null>(null);

  // App Data synced live from Firebase Cloud Firestore
  const [categories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [characters, setCharacters] = useState<Character[]>(INITIAL_CHARACTERS);
  const [stories, setStories] = useState<Story[]>(INITIAL_STORIES);
  const [infos, setInfos] = useState<InfoDetail[]>(INITIAL_INFOS);
  const [npcs, setNpcs] = useState<NPCList[]>(INITIAL_NPCS);
  const [links, setLinks] = useState<LinkDestination[]>(INITIAL_LINKS);

  // Track Firebase Auth session for Admin access
  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (user && user.emailVerified) {
        const isAdmin = await RelationalDatabaseService.checkIsCurrentUserAdmin();
        setIsAdminLoggedIn(isAdmin);
        setAdminEmail(isAdmin ? user.email : null);
      } else {
        setIsAdminLoggedIn(false);
        setAdminEmail(null);
        setActiveViewMode((mode) => (mode === 'admin' ? 'public' : mode));
      }
    });
    return () => unsubAuth();
  }, []);

  // Subscribe to public Cloud Firestore collections in real time (no Google login required for visitors)
  useEffect(() => {
    const unsubDb = RelationalDatabaseService.subscribePublicData({
      onCharacters: setCharacters,
      onStories: setStories,
      onInfos: setInfos,
      onNpcs: setNpcs,
      onLinks: setLinks,
      onError: (err) => {
        if (err.message.includes('Quota exceeded')) {
          setToastError(
            'Firebase Firestore đã tạm đạt giới hạn miễn phí trong ngày và sẽ tự động đặt lại vào ngày mai.'
          );
        }
      },
    });
    return () => unsubDb();
  }, []);

  // Atomic push: Writes character + 4 linked sub-records to Cloud Firestore in one writeBatch
  const handleAddCharacterRelational = async (
    newChar: Character,
    newStory: Story,
    newInfo: InfoDetail,
    newNpc: NPCList,
    newLink: LinkDestination
  ) => {
    await RelationalDatabaseService.saveCharacterToFirestore({
      character: newChar,
      story: newStory,
      info: newInfo,
      npcs: newNpc,
      link: newLink,
    });
  };

  // Atomic delete: Removes character and cascaded records from all 5 Firestore collections
  const handleDeleteCharacterRelational = async (charId: string) => {
    await RelationalDatabaseService.deleteCharacterFromFirestore(charId);
    if (selectedCharacterAggregate?.character.id === charId) {
      setSelectedCharacterAggregate(null);
      setSelectedCharacterStats(null);
    }
  };

  // Fetch and join character data across all 5 Firestore collections
  const handleSelectCharacter = async (charId: string) => {
    setIsFetchingDetail(true);
    setToastError(null);
    try {
      const { data, stats } = await RelationalDatabaseService.fetchAndJoinCharacter(
        charId,
        categories,
        characters,
        stories,
        infos,
        npcs,
        links
      );
      setSelectedCharacterAggregate(data);
      setSelectedCharacterStats(stats);
    } catch (error) {
      console.error('Lỗi khi fetch và join dữ liệu nhân vật:', error);
      setToastError('Không thể kéo dữ liệu nhân vật từ Firebase Firestore.');
    } finally {
      setIsFetchingDetail(false);
    }
  };

  // Derived selected category
  const selectedCategory = categories.find((c) => c.id === selectedCategoryId) || categories[0];

  return (
    <GothicBackground>
      {/* Top Header / Status bar */}
      <header className="w-full glass-gothic border-b border-red-500/15 px-4 sm:px-8 py-3 flex items-center justify-between sticky top-0 z-40">
        <div 
          onClick={() => {
            if (activeViewMode === 'admin') {
              setActiveViewMode('public');
            } else if (isAgeVerified) {
              setWelcomeEntered(true);
              setSelectedCategoryId(null);
              setSelectedCharacterAggregate(null);
            }
          }}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-700 via-rose-900 to-purple-900 p-0.5 shadow-[0_0_15px_rgba(239,68,68,0.4)] flex items-center justify-center group-hover:scale-105 transition-transform">
            <Moon className="w-5 h-5 text-rose-200" />
          </div>
          <div>
            <div 
              className="text-lg font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-rose-200 to-purple-300 font-gothic-title"
            >
              BELONG TO HER _ LSD PARADISE
            </div>
            <div className="text-[10px] tracking-wider text-purple-300/80 uppercase font-medium">
              Character AI Roleplay web
            </div>
          </div>
        </div>

        {/* Step indicator & Admin Toggle controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Admin Switcher */}
          {isAdminLoggedIn ? (
            <button
              type="button"
              onClick={() => setActiveViewMode(activeViewMode === 'admin' ? 'public' : 'admin')}
              className={`text-xs px-3 py-1.5 rounded-lg border flex items-center gap-1.5 font-semibold transition-all cursor-pointer ${
                activeViewMode === 'admin'
                  ? 'bg-red-950/80 border-red-500/60 text-rose-200 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
                  : 'bg-purple-950/60 border-purple-500/40 text-purple-200 hover:bg-purple-900/60'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>{activeViewMode === 'admin' ? 'Về Public UI' : 'Admin Panel'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowAdminLoginModal(true)}
              className="text-xs px-3 py-1.5 rounded-lg border border-red-500/30 hover:border-red-400 bg-red-950/40 text-rose-300 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5 text-rose-400" />
              <span>Admin Login</span>
            </button>
          )}

          {/* Quick Reset Age Gate */}
          {isAgeVerified && activeViewMode === 'public' && (
            <button
              type="button"
              onClick={() => {
                setIsAgeVerified(false);
                setWelcomeEntered(false);
                setSelectedCategoryId(null);
                setSelectedCharacterAggregate(null);
              }}
              className="hidden sm:inline-flex text-xs px-2.5 py-1.5 rounded-lg border border-slate-700/80 hover:border-red-500/50 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
            >
              Đặt lại Gate
            </button>
          )}
        </div>
      </header>

      {/* Inline Error Toast */}
      {toastError && (
        <div className="max-w-3xl mx-auto mt-3 px-4 w-full">
          <div className="p-3 rounded-xl bg-red-950/85 border border-red-500/50 text-xs text-red-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>{toastError}</span>
            </div>
            <button
              type="button"
              onClick={() => setToastError(null)}
              className="text-red-300 hover:text-white cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Main View Area (Separated Admin vs Public UI) */}
      <main className="flex-1 flex flex-col justify-center items-center py-4 sm:py-6">
        {activeViewMode === 'admin' && isAdminLoggedIn ? (
          <AdminDashboard
            categories={categories}
            characters={characters}
            stories={stories}
            infos={infos}
            npcs={npcs}
            links={links}
            adminEmail={adminEmail}
            onAddCharacterRelational={handleAddCharacterRelational}
            onDeleteCharacterRelational={handleDeleteCharacterRelational}
            onExitAdmin={() => setActiveViewMode('public')}
            onLogout={async () => {
              await signOut(auth);
              setIsAdminLoggedIn(false);
              setAdminEmail(null);
              setActiveViewMode('public');
            }}
          />
        ) : (
          /* ======================================================== */
          /* PUBLIC UI (BƯỚC 1, 2, 5): Luồng Người Dùng Công Khai     */
          /* ======================================================== */
          <>
            {!isAgeVerified ? (
              /* Page 1: Age Gate */
              <AgeGate onVerified={() => setIsAgeVerified(true)} />
            ) : !welcomeEntered ? (
              /* Page 2: Welcome Screen */
              <WelcomeScreen
                onEnter={() => setWelcomeEntered(true)}
                onRecheckAge={() => {
                  setIsAgeVerified(false);
                  setWelcomeEntered(false);
                }}
              />
            ) : !selectedCategoryId ? (
              /* Page 3: Categories View (12 categories) */
              <CategoriesView
                categories={categories}
                characters={characters}
                onSelectCategory={(catId) => setSelectedCategoryId(catId)}
                onBackToWelcome={() => setWelcomeEntered(false)}
              />
            ) : (
              /* Page 4: Characters Show View */
              <CharactersShowView
                currentCategory={selectedCategory}
                categories={categories}
                characters={characters}
                onSelectCharacter={handleSelectCharacter}
                onSwitchCategory={(catId) => setSelectedCategoryId(catId)}
                onBackToCategories={() => setSelectedCategoryId(null)}
              />
            )}
          </>
        )}
      </main>

      {/* Fetching Loading Overlay when pulling from 5 databases */}
      {isFetchingDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-md">
          <div className="p-6 rounded-2xl bg-[#0a0210] border border-red-500/40 text-center space-y-3 shadow-2xl">
            <RefreshCw className="w-8 h-8 text-rose-400 animate-spin mx-auto" />
            <div className="text-sm font-bold text-rose-200 font-gothic-title">
              ĐANG KÉO DỮ LIỆU TỪ 5 DATABASE CON...
            </div>
            <div className="text-xs text-purple-300 font-mono">
              [Characters_DB + Stories_DB + Infos_DB + NPCs_DB + Links_DB]
            </div>
          </div>
        </div>
      )}

      {/* Page 5: Character Detail Modal Popup (Trang 5) - Rendered from fetched & joined aggregate */}
      {selectedCharacterAggregate && activeViewMode === 'public' && (
        <CharacterDetailModal
          character={selectedCharacterAggregate.character}
          category={selectedCharacterAggregate.category}
          story={selectedCharacterAggregate.story}
          info={selectedCharacterAggregate.info}
          npcs={selectedCharacterAggregate.npcs}
          link={selectedCharacterAggregate.link}
          stats={selectedCharacterStats || undefined}
          onClose={() => {
            setSelectedCharacterAggregate(null);
            setSelectedCharacterStats(null);
          }}
        />
      )}

      {/* Admin Login Modal (Triggered by Admin Login button) */}
      {showAdminLoginModal && (
        <AdminLoginModal
          onSuccessLogin={(email) => {
            setIsAdminLoggedIn(true);
            setAdminEmail(email);
            setShowAdminLoginModal(false);
            setActiveViewMode('admin');
          }}
          onCancel={() => setShowAdminLoginModal(false)}
        />
      )}

      {/* Footer */}
      <footer className="w-full glass-gothic border-t border-purple-500/10 px-4 py-3 text-center">
        <p className="text-[11px] text-slate-500 font-times-italic">
          BELONG TO HER _ LSD PARADISE • "It's not a bad trip, it just another way to the paradise."
        </p>
      </footer>
    </GothicBackground>
  );
}
