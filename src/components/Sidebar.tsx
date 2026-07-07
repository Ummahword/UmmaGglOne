import React from 'react';
import { 
  Sparkles, 
  MessageSquare, 
  PlusCircle, 
  Bell, 
  User, 
  ShieldAlert, 
  Compass, 
  Settings, 
  BookOpen, 
  Award, 
  Zap,
  Users,
  LogOut,
  BarChart2,
  ArrowLeft
} from 'lucide-react';
import { User as UserType } from '../types';

interface SidebarProps {
  currentUser: UserType;
  usersList: UserType[];
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  onSwitchUser: (userId: string) => void;
  unreadNotificationsCount: number;
  readingMode?: 'classic' | 'sepia' | 'nocturnal';
  onSetReadingMode?: (mode: 'classic' | 'sepia' | 'nocturnal') => void;
  onLogout: () => void;
  adminTab?: 'overview' | 'moderation' | 'creators' | 'users';
  setAdminTab?: (tab: 'overview' | 'moderation' | 'creators' | 'users') => void;
  reportedPostsCount?: number;
  pendingCreatorsCount?: number;
  totalUsersCount?: number;
}

export default function Sidebar({
  currentUser,
  usersList,
  currentTab,
  setCurrentTab,
  onSwitchUser,
  unreadNotificationsCount,
  readingMode = 'classic',
  onSetReadingMode,
  onLogout,
  adminTab = 'overview',
  setAdminTab,
  reportedPostsCount = 0,
  pendingCreatorsCount = 0,
  totalUsersCount = 0
}: SidebarProps) {
  return (
    <aside className="hidden md:flex flex-col w-72 bg-[#1E3A5F] text-white border-r border-[#1F7A5A]/20 h-screen sticky top-0 overflow-hidden">
      {/* Brand Logo - Circle & Nur */}
      <div className="p-6 border-b border-[#1F7A5A]/10 flex items-center space-x-3 shrink-0">
        <div className="relative w-10 h-10 rounded-full bg-[#1F7A5A] flex items-center justify-center border border-[#D4AF37]/50 shadow-inner group">
          <div className="absolute inset-0.5 rounded-full border border-dashed border-[#D4AF37]/30 animate-spin-slow"></div>
          <Sparkles className="w-5 h-5 text-[#D4AF37] animate-glow" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold tracking-wider text-[#FEFCF5] font-sans flex items-center gap-1.5">
            UMMAH <span className="text-[#D4AF37] text-xs font-serif font-normal italic">Nūr</span>
          </h1>
          <p className="text-[10px] text-gray-300 font-serif tracking-widest uppercase">Évoluer ensemble</p>
        </div>
      </div>

      {/* Scrollable Container */}
      <div className="flex-1 overflow-y-auto min-h-0 py-2 space-y-2 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
        {/* Current User Card */}
        <div className="p-4 mx-4 my-2 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center space-x-3">
            <img 
              src={currentUser.avatarUrl} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-full border border-[#D4AF37]/50 object-cover"
            />
            <div className="flex-1 min-w-0">
              <h4 className="text-sm font-semibold truncate text-[#FEFCF5]">{currentUser.name}</h4>
              <div className="flex items-center space-x-1.5 mt-0.5">
                <span className={`text-[10px] px-1.5 py-0.5 rounded-md uppercase font-bold tracking-wider ${
                  currentUser.role === 'admin' ? 'bg-red-500/20 text-red-300' :
                  currentUser.role === 'creator' ? 'bg-[#D4AF37]/20 text-[#D4AF37]' :
                  'bg-[#4CAF8C]/20 text-emerald-300'
                }`}>
                  {currentUser.role}
                </span>
                <span className="text-[11px] text-[#D4AF37] flex items-center font-bold">
                  <Zap className="w-3 h-3 mr-0.5 fill-[#D4AF37]/20" />
                  {currentUser.points} B
                </span>
              </div>
            </div>
          </div>

          {/* Reading Mode Switcher */}
          <div className="mt-3 pt-3 border-t border-white/5 space-y-1">
            <label className="text-[10px] text-gray-400 block mb-1">Confort de lecture :</label>
            <div className="grid grid-cols-3 gap-1">
              {(['classic', 'sepia', 'nocturnal'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => onSetReadingMode?.(mode)}
                  className={`py-1 rounded text-[10px] font-bold transition-all ${
                    readingMode === mode
                      ? 'bg-[#1F7A5A] text-white border border-[#D4AF37]/50'
                      : 'bg-[#1F2A3A] hover:bg-[#1F2A3A]/80 text-gray-300 border border-transparent'
                  }`}
                >
                  {mode === 'classic' ? '☀️ Clair' : mode === 'sepia' ? '🪵 Sépia' : '🌙 Nuit'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Navigation Menu */}
        <nav className="px-4 space-y-1">
          {currentTab === 'backoffice' ? (
            /* ADMIN MODE SIDEBAR */
            <div className="space-y-1">
              <div className="px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-red-400">
                Espace Admin
              </div>
              
              <button
                onClick={() => setAdminTab?.('overview')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  adminTab === 'overview'
                    ? 'bg-red-700/40 text-red-100 shadow-md border-l-4 border-red-500 font-semibold'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <BarChart2 className="w-5 h-5 text-red-400" />
                <span>Vue d'ensemble</span>
              </button>

              <button
                onClick={() => setAdminTab?.('moderation')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  adminTab === 'moderation'
                    ? 'bg-red-700/40 text-red-100 shadow-md border-l-4 border-red-500 font-semibold'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <ShieldAlert className="w-5 h-5 text-red-400" />
                  <span>Signalements</span>
                </div>
                {reportedPostsCount > 0 && (
                  <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-full animate-pulse">
                    {reportedPostsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminTab?.('creators')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  adminTab === 'creators'
                    ? 'bg-red-700/40 text-red-100 shadow-md border-l-4 border-red-500 font-semibold'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Award className="w-5 h-5 text-amber-400" />
                  <span>Créateurs</span>
                </div>
                {pendingCreatorsCount > 0 && (
                  <span className="bg-amber-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {pendingCreatorsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setAdminTab?.('users')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  adminTab === 'users'
                    ? 'bg-red-700/40 text-red-100 shadow-md border-l-4 border-red-500 font-semibold'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-blue-400" />
                  <span>Membres</span>
                </div>
                <span className="text-xs text-gray-400 font-semibold bg-white/5 px-2 py-0.5 rounded-full">
                  {totalUsersCount}
                </span>
              </button>

              {/* Exit Admin Mode button with custom styling */}
              <div className="pt-4 mt-4 border-t border-white/10">
                <button
                  onClick={() => setCurrentTab('feed')}
                  className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-semibold text-[#FEFCF5] bg-[#1F7A5A]/20 hover:bg-[#1F7A5A]/30 border border-[#1F7A5A]/30 transition-all active:scale-[0.98] duration-100"
                >
                  <ArrowLeft className="w-5 h-5 text-emerald-400" />
                  <span>Espace Utilisateur</span>
                </button>
              </div>
            </div>
          ) : (
            /* USER MODE SIDEBAR */
            <div className="space-y-1">
              <button
                onClick={() => setCurrentTab('feed')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'feed'
                    ? 'bg-[#1F7A5A] text-[#FEFCF5] shadow-lg shadow-[#1F7A5A]/20 font-semibold border-l-4 border-[#D4AF37]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Compass className="w-5 h-5" />
                <span>Accueil (Manār)</span>
              </button>

              <button
                onClick={() => setCurrentTab('majalis')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'majalis'
                    ? 'bg-[#1F7A5A] text-[#FEFCF5] shadow-lg shadow-[#1F7A5A]/20 font-semibold border-l-4 border-[#D4AF37]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Users className="w-5 h-5" />
                <span>Communauté (Majālis)</span>
              </button>

              <button
                onClick={() => setCurrentTab('advisor')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'advisor'
                    ? 'bg-gradient-to-r from-[#1F7A5A] to-[#1E3A5F] text-[#FEFCF5] shadow-lg shadow-[#1F7A5A]/20 font-semibold border-l-4 border-[#D4AF37]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Sparkles className="w-5 h-5 text-[#D4AF37]" />
                <span className="flex items-center gap-1.5">
                  Conseiller Nūr AI
                  <span className="text-[10px] bg-[#D4AF37]/20 text-[#D4AF37] px-1 py-0.2 rounded font-mono font-normal">Intelligent</span>
                </span>
              </button>

              <button
                onClick={() => setCurrentTab('notifications')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'notifications'
                    ? 'bg-[#1F7A5A] text-[#FEFCF5] shadow-lg shadow-[#1F7A5A]/20 font-semibold border-l-4 border-[#D4AF37]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Bell className="w-5 h-5" />
                  <span>Notifications</span>
                </div>
                {unreadNotificationsCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {unreadNotificationsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setCurrentTab('profile')}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  currentTab === 'profile'
                    ? 'bg-[#1F7A5A] text-[#FEFCF5] shadow-lg shadow-[#1F7A5A]/20 font-semibold border-l-4 border-[#D4AF37]'
                    : 'text-gray-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <User className="w-5 h-5" />
                <span>Mon Profil</span>
              </button>

              {/* Back-Office for Admin with beautiful red highlights */}
              {currentUser.role === 'admin' && (
                <div className="pt-4 mt-4 border-t border-white/10">
                  <button
                    onClick={() => setCurrentTab('backoffice')}
                    className={`w-full flex items-center space-x-3 px-4 py-3.5 rounded-xl text-sm font-semibold transition-all duration-200 border ${
                      currentTab === 'backoffice'
                        ? 'bg-red-950/50 border-red-500 text-red-100 shadow-lg shadow-red-950/40'
                        : 'bg-red-950/20 border-red-500/30 text-red-300 hover:bg-red-950/40 hover:border-red-500/60'
                    }`}
                  >
                    <div className="p-1 rounded-lg bg-red-500/10 border border-red-500/20 shrink-0">
                      <ShieldAlert className="w-4 h-4 text-red-400" />
                    </div>
                    <div className="text-left">
                      <span className="block text-sm">Modération & Audit</span>
                      <span className="block text-[10px] text-red-400/80 font-normal font-sans tracking-wide">Espace Administrateur</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Déconnexion button */}
          <div className="pt-4 mt-4 border-t border-white/10">
            <button
              onClick={onLogout}
              className="w-full flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium text-red-300 hover:bg-red-500/10 transition-all active:scale-[0.98] duration-100"
            >
              <LogOut className="w-5 h-5 text-red-400" />
              <span>Se déconnecter</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Footer credits in margin strictly matching architectural honesty */}
      <div className="p-4 border-t border-white/5 text-center text-[11px] text-gray-400 font-serif shrink-0">
        <p>Ummah Plateforme Solidaire</p>
        <p className="mt-0.5 text-[9px] opacity-60">Version MVP 1.0</p>
      </div>
    </aside>
  );
}
