import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  Users, 
  Sparkles, 
  Bell, 
  User as UserIcon, 
  ShieldAlert, 
  Zap, 
  Menu, 
  X,
  RefreshCw,
  LogOut,
  BarChart2,
  ArrowLeft,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { User, Post, MajlisChannel, AppNotification, CreatorRequest } from './types';
import Sidebar from './components/Sidebar';
import Feed from './components/Feed';
import Majalis from './components/Majalis';
import NotificationsPanel from './components/NotificationsPanel';
import ProfileView from './components/ProfileView';
import NurAdvisor from './components/NurAdvisor';
import BackOffice from './components/BackOffice';
import AuthPortal from './components/AuthPortal';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_current_user') || 'null');
    } catch { return null; }
  });
  const [usersList, setUsersList] = useState<User[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_users') || '[]');
    } catch { return []; }
  });
  const [posts, setPosts] = useState<Post[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_posts') || '[]');
    } catch { return []; }
  });
  const [channels, setChannels] = useState<MajlisChannel[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_channels') || '[]');
    } catch { return []; }
  });
  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_notifications') || '[]');
    } catch { return []; }
  });
  const [creatorRequests, setCreatorRequests] = useState<CreatorRequest[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_creator_requests') || '[]');
    } catch { return []; }
  });
  const [adminTab, setAdminTab] = useState<'overview' | 'moderation' | 'creators' | 'users'>('overview');
  const [reportedPosts, setReportedPosts] = useState<Post[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('ummah_cache_reported_posts') || '[]');
    } catch { return []; }
  });

  const [currentTab, setCurrentTab] = useState<string>('feed');
  const [isLoading, setIsLoading] = useState<boolean>(!posts.length);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [readingMode, setReadingMode] = useState<'classic' | 'sepia' | 'nocturnal'>(() => {
    return (localStorage.getItem('ummah_reading_mode') as any) || 'classic';
  });
  
  // Mobile states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Monitor network status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Sync reading mode to local storage and document body
  useEffect(() => {
    localStorage.setItem('ummah_reading_mode', readingMode);
  }, [readingMode]);

  // Fetch initial data from back-end Express API
  const fetchData = async () => {
    if (posts.length === 0) setIsLoading(true);
    try {
      // Parallel fetches for speed and efficiency
      const [usersRes, postsRes, majlisRes, notifRes, adminRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/posts'),
        fetch('/api/majlis'),
        fetch('/api/notifications'),
        fetch('/api/admin/data')
      ]);

      const [usersData, postsData, majlisData, notifData, adminData] = await Promise.all([
        usersRes.json(),
        postsRes.json(),
        majlisRes.json(),
        notifRes.json(),
        adminRes.json()
      ]);

      setUsersList(usersData);
      setPosts(postsData);
      setChannels(majlisData);
      setNotifications(notifData);
      const requests = adminData.creatorRequests || [];
      setCreatorRequests(requests);
      const reported = adminData.reportedPosts || [];
      setReportedPosts(reported);

      // Save caches for offline use
      localStorage.setItem('ummah_cache_users', JSON.stringify(usersData));
      localStorage.setItem('ummah_cache_posts', JSON.stringify(postsData));
      localStorage.setItem('ummah_cache_channels', JSON.stringify(majlisData));
      localStorage.setItem('ummah_cache_notifications', JSON.stringify(notifData));
      localStorage.setItem('ummah_cache_creator_requests', JSON.stringify(requests));
      localStorage.setItem('ummah_cache_reported_posts', JSON.stringify(reported));

      // If there is an active logged-in session, keep it updated
      if (currentUser) {
        const updatedMe = usersData.find((u: User) => u.id === currentUser.id);
        if (updatedMe) {
          setCurrentUser(updatedMe);
          localStorage.setItem('ummah_cache_current_user', JSON.stringify(updatedMe));
        }
      }
    } catch (err) {
      console.error("Failed to load initial data (offline fallback will be used):", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Sync data whenever tabs or actions change to ensure perfect persistence
  const refreshDataOnly = async () => {
    try {
      const [usersRes, postsRes, majlisRes, notifRes, adminRes] = await Promise.all([
        fetch('/api/users'),
        fetch('/api/posts'),
        fetch('/api/majlis'),
        fetch('/api/notifications'),
        fetch('/api/admin/data')
      ]);

      const [usersData, postsData, majlisData, notifData, adminData] = await Promise.all([
        usersRes.json(),
        postsRes.json(),
        majlisRes.json(),
        notifRes.json(),
        adminRes.json()
      ]);

      setUsersList(usersData);
      setPosts(postsData);
      setChannels(majlisData);
      setNotifications(notifData);
      const requests = adminData.creatorRequests || [];
      setCreatorRequests(requests);
      const reported = adminData.reportedPosts || [];
      setReportedPosts(reported);

      // Save caches
      localStorage.setItem('ummah_cache_users', JSON.stringify(usersData));
      localStorage.setItem('ummah_cache_posts', JSON.stringify(postsData));
      localStorage.setItem('ummah_cache_channels', JSON.stringify(majlisData));
      localStorage.setItem('ummah_cache_notifications', JSON.stringify(notifData));
      localStorage.setItem('ummah_cache_creator_requests', JSON.stringify(requests));
      localStorage.setItem('ummah_cache_reported_posts', JSON.stringify(reported));

      if (currentUser) {
        const updatedMe = usersData.find((u: User) => u.id === currentUser.id);
        if (updatedMe) {
          setCurrentUser(updatedMe);
          localStorage.setItem('ummah_cache_current_user', JSON.stringify(updatedMe));
        }
      }
    } catch (err) {
      console.error("Sync data failed (offline fallback in use)", err);
    }
  };

  const handleAuthSuccess = async (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('ummah_cache_current_user', JSON.stringify(user));
    
    // Simulate/award daily connection streak reward
    try {
      const streakRes = await fetch(`/api/users/${user.id}/daily-streak`, { method: 'POST' });
      if (streakRes.ok) {
        const updatedUser = await streakRes.json();
        setCurrentUser(updatedUser);
        localStorage.setItem('ummah_cache_current_user', JSON.stringify(updatedUser));
      }
    } catch (err) {
      console.error("Streak reward award failed", err);
    }

    await refreshDataOnly();
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('ummah_cache_current_user');
    setCurrentTab('feed');
  };

  const handleSwitchUser = (userId: string) => {
    const selected = usersList.find(u => u.id === userId);
    if (selected) {
      setCurrentUser(selected);
      localStorage.setItem('ummah_cache_current_user', JSON.stringify(selected));
      // Auto close mobile menu
      setMobileMenuOpen(false);
    }
  };

  // Interactions
  const handleLike = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleComment = async (postId: string, text: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id, text })
      });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReport = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (res.ok) {
        alert("Ce contenu spirituel a été signalé. Notre équipe d'audit va le réviser rapidement. Merci pour votre vigilance.");
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreatePost = async (content: string, imageUrl: string, category: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          content,
          imageUrl,
          category
        })
      });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (channelId: string, text: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/majlis/${channelId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          authorId: currentUser.id,
          text
        })
      });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (name: string, bio: string, interests: string[]) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/users/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: currentUser.id,
          name,
          bio,
          interests
        })
      });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRequestCreator = async (bio: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/creators/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: currentUser.id,
          bio
        })
      });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const res = await fetch('/api/notifications/read-all', { method: 'POST' });
      if (res.ok) {
        refreshDataOnly();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  if (!currentUser) {
    if (isLoading) {
      return (
        <div className="min-h-screen bg-[#FEFCF5] flex flex-col items-center justify-center space-y-4">
          <div className="w-12 h-12 rounded-full border-4 border-[#1F7A5A] border-t-transparent animate-spin"></div>
          <p className="text-sm text-stone-500 font-serif">Initialisation de la communauté Ummah...</p>
        </div>
      );
    }
    return <AuthPortal onAuthSuccess={handleAuthSuccess} usersList={usersList} />;
  }

  return (
    <div className={`min-h-screen bg-[var(--color-bg-sand)] text-[var(--color-text-dark)] flex w-full max-w-full overflow-x-hidden theme-${readingMode}`}>
      {/* Sidebar navigation on Desktop */}
      <Sidebar 
        currentUser={currentUser}
        usersList={usersList}
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        onSwitchUser={handleSwitchUser}
        unreadNotificationsCount={unreadCount}
        readingMode={readingMode}
        onSetReadingMode={setReadingMode}
        onLogout={handleLogout}
        adminTab={adminTab}
        setAdminTab={setAdminTab}
        reportedPostsCount={reportedPosts.length}
        pendingCreatorsCount={creatorRequests.filter(r => r.status === 'pending').length}
        totalUsersCount={usersList.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen h-[100dvh] w-full max-w-full min-w-0 overflow-hidden">
        
        {/* Offline Banner indicating offline resilience mode (Point 4) */}
        {!isOnline && (
          <div className="bg-amber-600 text-white py-1.5 px-4 text-xs font-semibold text-center flex items-center justify-center gap-2 shrink-0 z-50 shadow-md">
            <span className="w-2 h-2 rounded-full bg-white animate-pulse"></span>
            <span>Mode Hors-ligne : Affichage des données locales. Reconnexion automatique dès le rétablissement de la connexion...</span>
          </div>
        )}

        {/* Top Header for Mobile & Navigation bar */}
        <header className="sticky top-0 z-50 bg-[#1E3A5F] text-white border-b border-[#1F7A5A]/20 md:hidden flex items-center justify-between px-4 py-3 shadow-sm">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-full bg-[#1F7A5A] flex items-center justify-center border border-[#D4AF37]/50">
              <Sparkles className="w-4 h-4 text-[#D4AF37] animate-glow" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-wider text-[#FEFCF5] font-sans">UMMAH</h1>
              <p className="text-[8px] text-gray-300 tracking-widest uppercase">Nūr</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* Quick point indicator */}
            <span className="text-xs text-[#D4AF37] font-bold flex items-center bg-white/5 px-2 py-1 rounded-lg">
              <Zap className="w-3 h-3 mr-0.5 fill-[#D4AF37]/20" />
              {currentUser.points} B
            </span>

            {/* Mobile Reading Mode Toggle */}
            <button 
              onClick={() => {
                const modes: ('classic' | 'sepia' | 'nocturnal')[] = ['classic', 'sepia', 'nocturnal'];
                const idx = (modes.indexOf(readingMode) + 1) % modes.length;
                setReadingMode(modes[idx]);
              }}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-300 hover:text-white transition-all text-xs flex items-center gap-1"
              title="Changer mode de lecture"
            >
              {readingMode === 'classic' ? '☀️' : readingMode === 'sepia' ? '🪵' : '🌙'}
            </button>

            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </header>

        {/* Mobile menu panel overlay */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 top-[53px] z-40 bg-[#1E3A5F] text-white flex flex-col p-4 pb-20 space-y-4 md:hidden animate-fade-in overflow-y-auto">
            {/* User Details */}
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 flex items-center space-x-3">
              <img src={currentUser.avatarUrl} className="w-10 h-10 rounded-full object-cover" />
              <div>
                <h4 className="text-sm font-bold">{currentUser.name}</h4>
                <p className="text-xs text-gray-400 capitalize">{currentUser.role} • {currentUser.points} Barakāt</p>
              </div>
            </div>

            {/* Navigations */}
            <nav className="flex-1 space-y-1">
              {currentTab === 'backoffice' ? (
                /* MOBILE ADMIN NAVIGATION */
                <div className="space-y-1">
                  <div className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-red-400">
                    Espace Admin
                  </div>

                  <button
                    onClick={() => { setAdminTab('overview'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                      adminTab === 'overview' ? 'bg-red-700/40 text-red-100 border-l-4 border-red-500' : 'text-gray-300'
                    }`}
                  >
                    <BarChart2 className="w-5 h-5 text-red-400" />
                    <span>Vue d'ensemble</span>
                  </button>

                  <button
                    onClick={() => { setAdminTab('moderation'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold ${
                      adminTab === 'moderation' ? 'bg-red-700/40 text-red-100 border-l-4 border-red-500' : 'text-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <ShieldAlert className="w-5 h-5 text-red-400" />
                      <span>Signalements</span>
                    </div>
                    {reportedPosts.length > 0 && (
                      <span className="bg-red-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full animate-pulse">
                        {reportedPosts.length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => { setAdminTab('creators'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold ${
                      adminTab === 'creators' ? 'bg-red-700/40 text-red-100 border-l-4 border-red-500' : 'text-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Award className="w-5 h-5 text-amber-400" />
                      <span>Créateurs</span>
                    </div>
                    {creatorRequests.filter(r => r.status === 'pending').length > 0 && (
                      <span className="bg-amber-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                        {creatorRequests.filter(r => r.status === 'pending').length}
                      </span>
                    )}
                  </button>

                  <button
                    onClick={() => { setAdminTab('users'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold ${
                      adminTab === 'users' ? 'bg-red-700/40 text-red-100 border-l-4 border-red-500' : 'text-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Users className="w-5 h-5 text-blue-400" />
                      <span>Membres</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-400 bg-white/5 px-2 py-0.5 rounded-full">
                      {usersList.length}
                    </span>
                  </button>

                  {/* Exit Admin Mode */}
                  <div className="pt-2 mt-2 border-t border-white/10">
                    <button
                      onClick={() => { setCurrentTab('feed'); setMobileMenuOpen(false); }}
                      className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#FEFCF5] bg-[#1F7A5A]/20 hover:bg-[#1F7A5A]/30 border border-[#1F7A5A]/30 transition-all"
                    >
                      <ArrowLeft className="w-5 h-5 text-emerald-400" />
                      <span>Espace Utilisateur</span>
                    </button>
                  </div>
                </div>
              ) : (
                /* MOBILE USER NAVIGATION */
                <div className="space-y-1">
                  <button
                    onClick={() => { setCurrentTab('feed'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                      currentTab === 'feed' ? 'bg-[#1F7A5A] text-[#FEFCF5]' : 'text-gray-300'
                    }`}
                  >
                    <Compass className="w-5 h-5" />
                    <span>Accueil (Manār)</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab('majalis'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                      currentTab === 'majalis' ? 'bg-[#1F7A5A] text-[#FEFCF5]' : 'text-gray-300'
                    }`}
                  >
                    <Users className="w-5 h-5" />
                    <span>Communauté (Majālis)</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab('advisor'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                      currentTab === 'advisor' ? 'bg-[#1F7A5A] text-[#FEFCF5]' : 'text-gray-300'
                    }`}
                  >
                    <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                    <span>Conseiller Nūr AI</span>
                  </button>

                  <button
                    onClick={() => { setCurrentTab('notifications'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold ${
                      currentTab === 'notifications' ? 'bg-[#1F7A5A] text-[#FEFCF5]' : 'text-gray-300'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Bell className="w-5 h-5" />
                      <span>Notifications</span>
                    </div>
                    {unreadCount > 0 && (
                      <span className="bg-red-500 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">{unreadCount}</span>
                    )}
                  </button>

                  <button
                    onClick={() => { setCurrentTab('profile'); setMobileMenuOpen(false); }}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold ${
                      currentTab === 'profile' ? 'bg-[#1F7A5A] text-[#FEFCF5]' : 'text-gray-300'
                    }`}
                  >
                    <UserIcon className="w-5 h-5" />
                    <span>Mon Profil</span>
                  </button>

                  {currentUser.role === 'admin' && (
                    <button
                      onClick={() => { setCurrentTab('backoffice'); setMobileMenuOpen(false); }}
                      className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                        currentTab === 'backoffice'
                          ? 'bg-red-950/50 border-red-500 text-red-100'
                          : 'bg-red-950/20 border-red-500/30 text-red-300 hover:bg-red-950/40'
                      }`}
                    >
                      <ShieldAlert className="w-5 h-5 text-red-400" />
                      <span>Modération & Audit</span>
                    </button>
                  )}
                </div>
              )}

              {/* Mobile Déconnexion */}
              <div className="pt-2 mt-2 border-t border-white/10">
                <button
                  onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-red-300 hover:bg-red-500/10 transition-all"
                >
                  <LogOut className="w-5 h-5 text-red-400" />
                  <span>Se déconnecter</span>
                </button>
              </div>
            </nav>
          </div>
        )}

        {/* Tab views switcher wrapper with fluid transitions (Point 5) */}
        <main className="flex-1 flex flex-col min-h-0 w-full max-w-full bg-[var(--color-bg-sand)]/40 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {currentTab === 'feed' && (
              <motion.div
                key="feed"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col overflow-hidden"
              >
                <Feed 
                  currentUser={currentUser}
                  posts={posts}
                  onLike={handleLike}
                  onComment={handleComment}
                  onReport={handleReport}
                  onCreatePost={handleCreatePost}
                  isLoading={isLoading}
                />
              </motion.div>
            )}

            {currentTab === 'majalis' && (
              <motion.div
                key="majalis"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col overflow-hidden"
              >
                <Majalis 
                  currentUser={currentUser}
                  channels={channels}
                  onSendMessage={handleSendMessage}
                />
              </motion.div>
            )}

            {currentTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col overflow-hidden"
              >
                <NotificationsPanel 
                  notifications={notifications}
                  onMarkAllAsRead={handleMarkAllAsRead}
                  onNavigateToPost={(postId) => {
                    setCurrentTab('feed');
                    setTimeout(() => {
                      const el = document.getElementById(`post_card_${postId}`);
                      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }, 100);
                  }}
                />
              </motion.div>
            )}

            {currentTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col overflow-hidden"
              >
                <ProfileView 
                  currentUser={currentUser}
                  creatorRequests={creatorRequests}
                  onUpdateProfile={handleUpdateProfile}
                  onRequestCreator={handleRequestCreator}
                />
              </motion.div>
            )}

            {currentTab === 'advisor' && (
              <motion.div
                key="advisor"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col overflow-hidden"
              >
                <NurAdvisor 
                  currentUser={currentUser}
                />
              </motion.div>
            )}

            {currentTab === 'backoffice' && (
              <motion.div
                key="backoffice"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: 'easeOut' }}
                className="absolute inset-0 flex flex-col overflow-hidden"
              >
                <BackOffice 
                  currentUser={currentUser}
                  onRefresh={refreshDataOnly}
                  activeTab={adminTab}
                  setActiveTab={setAdminTab}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Bottom Navigation bar on Mobile screens */}
        <nav className="bottom-nav sticky bottom-0 z-40 bg-[var(--card-bg)] border-t border-[var(--card-border)] md:hidden grid grid-cols-5 py-2 shrink-0 transition-all">
          <button 
            onClick={() => setCurrentTab('feed')}
            className={`flex flex-col items-center space-y-0.5 hover:text-[#1F7A5A] transition-all active:scale-95 duration-100 ${
              currentTab === 'feed' ? 'text-[#1F7A5A] font-bold' : 'text-[var(--text-muted)]'
            }`}
          >
            <Compass className="w-5 h-5" />
            <span className="text-[9px]">Accueil</span>
          </button>

          <button 
            onClick={() => setCurrentTab('majalis')}
            className={`flex flex-col items-center space-y-0.5 hover:text-[#1F7A5A] transition-all active:scale-95 duration-100 ${
              currentTab === 'majalis' ? 'text-[#1F7A5A] font-bold' : 'text-[var(--text-muted)]'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="text-[9px]">Majālis</span>
          </button>

          <button 
            onClick={() => setCurrentTab('advisor')}
            className={`flex flex-col items-center space-y-0.5 hover:text-[#1F7A5A] transition-all active:scale-95 duration-100 ${
              currentTab === 'advisor' ? 'text-[#1F7A5A] font-bold' : 'text-[var(--text-muted)]'
            }`}
          >
            <Sparkles className="w-5 h-5 text-[#D4AF37]" />
            <span className="text-[9px]">Nūr AI</span>
          </button>

          <button 
            onClick={() => setCurrentTab('notifications')}
            className={`flex flex-col items-center space-y-0.5 hover:text-[#1F7A5A] transition-all relative active:scale-95 duration-100 ${
              currentTab === 'notifications' ? 'text-[#1F7A5A] font-bold' : 'text-[var(--text-muted)]'
            }`}
          >
            <Bell className="w-5 h-5" />
            <span className="text-[9px]">Centre</span>
            {unreadCount > 0 && (
              <span className="absolute top-0 right-4 bg-red-500 text-white text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center font-bold animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          <button 
            onClick={() => setCurrentTab('profile')}
            className={`flex flex-col items-center space-y-0.5 hover:text-[#1F7A5A] transition-all active:scale-95 duration-100 ${
              currentTab === 'profile' ? 'text-[#1F7A5A] font-bold' : 'text-[var(--text-muted)]'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span className="text-[9px]">Profil</span>
          </button>
        </nav>
      </div>
    </div>
  );
}
