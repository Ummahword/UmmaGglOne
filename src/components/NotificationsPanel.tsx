import React from 'react';
import { 
  Bell, 
  Heart, 
  MessageSquare, 
  Award, 
  Zap, 
  Check, 
  Sparkles, 
  ShieldAlert,
  Clock
} from 'lucide-react';
import { AppNotification } from '../types';

interface NotificationsPanelProps {
  notifications: AppNotification[];
  onMarkAllAsRead: () => void;
  onNavigateToPost?: (postId: string) => void;
}

export default function NotificationsPanel({
  notifications,
  onMarkAllAsRead,
  onNavigateToPost
}: NotificationsPanelProps) {
  const getIcon = (type: string) => {
    switch(type) {
      case 'like':
        return (
          <div className="p-2 rounded-full bg-red-50 text-red-500 border border-red-100">
            <Heart className="w-4 h-4 fill-red-500 text-red-500" />
          </div>
        );
      case 'comment':
        return (
          <div className="p-2 rounded-full bg-blue-50 text-blue-500 border border-blue-100">
            <MessageSquare className="w-4 h-4" />
          </div>
        );
      case 'badge':
        return (
          <div className="p-2 rounded-full bg-amber-50 text-amber-500 border border-amber-100 animate-glow">
            <Award className="w-4 h-4 text-[#D4AF37]" />
          </div>
        );
      case 'spirit_reminder':
        return (
          <div className="p-2 rounded-full bg-[#1F7A5A]/5 text-[#1F7A5A] border border-[#1F7A5A]/10">
            <Sparkles className="w-4 h-4 text-[#1F7A5A]" />
          </div>
        );
      case 'creator_approved':
        return (
          <div className="p-2 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
            <Check className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="p-2 rounded-full bg-stone-50 text-stone-500 border border-stone-100">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full overflow-hidden">
      {/* Fixed Page Header */}
      <div className="bg-[#FEFCF5] border-b border-[#1F7A5A]/10 py-2.5 px-4 md:py-4 md:px-6 shrink-0 z-10 shadow-sm flex items-center justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-extrabold text-[#1E3A5F] flex items-center gap-1.5 md:gap-2">
            <Bell className="w-5 h-5 text-[#1F7A5A]" />
            Centre de Rappel
          </h2>
          <p className="hidden sm:block text-xs text-stone-500 mt-0.5">Vos notifications spirituelles et interactions communautaires</p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={onMarkAllAsRead}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg border border-[#1F7A5A]/20 bg-white hover:bg-stone-50 text-xs font-bold text-[#1F7A5A] transition-all shrink-0"
          >
            <Check className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tout marquer comme lu</span>
            <span className="sm:hidden">Tout lire</span>
          </button>
        )}
      </div>

      {/* Scrollable Container */}
      <div className="flex-1 overflow-y-auto min-h-0 w-full">
        <div className="max-w-xl mx-auto px-4 py-6 md:py-8 space-y-6">
          {notifications.length === 0 ? (
            <div className="text-center py-16 bg-white border border-[#1F7A5A]/10 rounded-2xl p-6">
              <Bell className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-stone-600">Aucune notification</h4>
              <p className="text-xs text-stone-400 mt-1">Vous êtes à jour dans vos rappels communautaires !</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#1F7A5A]/10 overflow-hidden shadow-sm divide-y divide-stone-100">
              {notifications.map((not) => (
                <div 
                  key={not.id}
                  onClick={() => not.relatedPostId && onNavigateToPost && onNavigateToPost(not.relatedPostId)}
                  className={`p-4 flex items-start space-x-3.5 transition-all ${
                    !not.isRead ? 'bg-stone-50/70 border-l-4 border-l-[#1F7A5A]' : ''
                  } ${not.relatedPostId ? 'cursor-pointer hover:bg-stone-50' : ''}`}
                >
                  <div className="shrink-0 mt-0.5">
                    {getIcon(not.type)}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <p className={`text-xs text-stone-800 leading-relaxed ${!not.isRead ? 'font-semibold' : ''}`}>
                      {not.text}
                    </p>

                    <div className="flex items-center space-x-3 text-[10px] text-stone-400">
                      <span className="flex items-center">
                        <Clock className="w-3.5 h-3.5 mr-1" />
                        {new Date(not.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>

                      {not.pointsAwarded && (
                        <span className="text-[#D4AF37] font-bold flex items-center bg-[#D4AF37]/5 px-2 py-0.5 rounded-full border border-[#D4AF37]/10 animate-pulse-light">
                          <Zap className="w-3 h-3 mr-0.5 fill-[#D4AF37]/20" />
                          +{not.pointsAwarded} Barakāt
                        </span>
                      )}
                    </div>
                  </div>

                  {!not.isRead && (
                    <div className="w-2 h-2 rounded-full bg-[#1F7A5A] mt-2 shrink-0"></div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
