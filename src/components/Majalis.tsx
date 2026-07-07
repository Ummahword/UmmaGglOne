import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  MessageSquare, 
  Send, 
  BookOpen, 
  Heart, 
  Sparkles, 
  ArrowLeft,
  ChevronRight,
  ShieldCheck,
  Award
} from 'lucide-react';
import { MajlisChannel, User, MajlisMessage } from '../types';

interface MajalisProps {
  currentUser: User;
  channels: MajlisChannel[];
  onSendMessage: (channelId: string, text: string) => void;
}

export default function Majalis({
  currentUser,
  channels,
  onSendMessage
}: MajalisProps) {
  const [selectedChannelId, setSelectedChannelId] = useState<string>('chan_spiritualite');
  const [messageText, setMessageText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const selectedChannel = channels.find(c => c.id === selectedChannelId) || channels[0];

  // Auto scroll chat to bottom when message arrives or channel changes
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [selectedChannel?.messages.length, selectedChannelId]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    onSendMessage(selectedChannel.id, messageText);
    setMessageText('');
  };

  const getCategoryColor = (category: string) => {
    switch(category) {
      case 'spiritualité': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'coran': return 'bg-[#D4AF37]/10 text-[#D4AF37] border-[#D4AF37]/20';
      case 'entraide': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'jeunesse': return 'bg-purple-50 text-purple-600 border-purple-100';
      default: return 'bg-stone-50 text-stone-600 border-stone-100';
    }
  };

  return (
    <div className="flex-1 flex flex-col md:flex-row h-full min-h-0 md:h-screen w-full max-w-full min-w-0 overflow-hidden">
      {/* List of Majālis (Left column on Desktop, hidden when chat active on Mobile) */}
      <div className={`w-full md:w-80 bg-[var(--card-bg)] border-r border-[var(--card-border)] flex flex-col transition-all ${
        selectedChannelId ? 'hidden md:flex' : 'flex'
      }`}>
        <div className="p-4 border-b border-[var(--card-border)] bg-[var(--card-bg)]">
          <h2 className="text-lg font-bold text-[#1F7A5A] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#1F7A5A]" />
            Les Majālis
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">Discutez en toute bienveillance et élevez-vous ensemble</p>
        </div>

        {/* Channels List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-[var(--card-bg)]">
          {channels.map((chan) => {
            const isSelected = chan.id === selectedChannelId;
            const lastMsg = chan.messages[chan.messages.length - 1];
            
            return (
              <button
                key={chan.id}
                onClick={() => setSelectedChannelId(chan.id)}
                className={`w-full text-left p-3 rounded-xl transition-all border flex items-start space-x-3 ${
                  isSelected 
                    ? 'bg-[#1F7A5A]/5 border-[#1F7A5A]/20 shadow-sm' 
                    : 'bg-[var(--card-bg)] border-transparent hover:border-[var(--card-border)] hover:bg-stone-50/10'
                }`}
              >
                <div className={`p-2.5 rounded-lg border ${
                  isSelected ? 'bg-[#1F7A5A] text-white' : 'bg-[var(--card-bg)] text-[var(--text-muted)] border-[var(--card-border)]'
                }`}>
                  <MessageSquare className="w-5 h-5" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold truncate text-[var(--color-text-dark)]">{chan.name}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${getCategoryColor(chan.category)}`}>
                      {chan.category}
                    </span>
                  </div>
                  <p className="text-[11px] text-[var(--text-muted)] truncate mt-0.5">{chan.description}</p>
                  
                  {lastMsg && (
                    <p className="text-[10px] text-[var(--text-muted)] truncate mt-2 bg-[var(--color-bg-sand)]/30 p-1.5 rounded border border-[var(--card-border)]/20">
                      <span className="font-bold">{lastMsg.authorName}: </span>
                      {lastMsg.text}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main chatroom (Right column, occupies full screen on mobile when selected) */}
      <div className={`flex-1 flex flex-col bg-[var(--color-bg-sand)]/20 ${
        !selectedChannelId ? 'hidden md:flex' : 'flex'
      }`}>
        {/* Active Channel Header */}
        <div className="p-4 bg-[var(--card-bg)] border-b border-[var(--card-border)] flex items-center space-x-3 shrink-0 transition-all">
          <button 
            onClick={() => setSelectedChannelId('')}
            className="p-1 rounded-full hover:bg-stone-100 dark:hover:bg-slate-700 text-[var(--color-text-dark)] md:hidden"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-2">
              <h3 className="text-sm font-bold text-[var(--color-text-dark)] truncate">{selectedChannel.name}</h3>
              <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${getCategoryColor(selectedChannel.category)}`}>
                {selectedChannel.category}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">{selectedChannel.description}</p>
          </div>

          <div className="text-[11px] font-bold text-[#D4AF37] bg-[#D4AF37]/5 px-2.5 py-1 rounded-full flex items-center">
            <Award className="w-3.5 h-3.5 mr-1 text-[#D4AF37]" />
            +3 Barakāt / message
          </div>
        </div>

        {/* Historical Group Messages Container */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {selectedChannel.messages.length === 0 ? (
            <div className="py-20 flex flex-col items-center justify-center text-center max-w-sm mx-auto space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#1F7A5A]/5 text-[#1F7A5A] flex items-center justify-center">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-[var(--color-text-dark)]">Début de l'échange spirituel</h4>
              <p className="text-xs text-[var(--text-muted)]">Aucun message n'a été publié pour le moment. Soyez bienveillant et ouvrez la conversation !</p>
            </div>
          ) : (
            selectedChannel.messages.map((msg) => {
              const isMe = msg.authorId === currentUser.id;
              
              return (
                <div 
                  key={msg.id} 
                  className={`flex items-end space-x-2.5 max-w-[85%] ${isMe ? 'ml-auto flex-row-reverse space-x-reverse' : ''}`}
                >
                  <img 
                    src={msg.authorAvatar} 
                    alt={msg.authorName} 
                    className="w-8 h-8 rounded-full border border-[var(--card-border)] object-cover shadow-sm shrink-0"
                  />
                  
                  <div className="space-y-1">
                    <div className={`flex items-center space-x-1.5 text-[10px] text-[var(--text-muted)] ${isMe ? 'justify-end' : ''}`}>
                      <span className="font-bold text-[var(--color-text-dark)]">{msg.authorName}</span>
                      <span>•</span>
                      <span>{new Date(msg.createdAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                    
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed break-words transition-all ${
                      isMe 
                        ? 'bg-[#1F7A5A] text-white rounded-br-none shadow-sm' 
                        : 'bg-[var(--card-bg)] text-[var(--color-text-dark)] border border-[var(--card-border)] rounded-bl-none shadow-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Sending Message Form Bar (Point 6 - Comfortable typing dimensions) */}
        <div className="p-4 bg-[var(--card-bg)] border-t border-[var(--card-border)] shrink-0 transition-all">
          <form onSubmit={handleSend} className="flex items-center space-x-2">
            <textarea
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend(e as any);
                }
              }}
              placeholder="Échangez avec respect et bienveillance..."
              rows={2}
              className="flex-1 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl px-4 py-3 text-sm text-[var(--color-text-dark)] focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/20 focus:border-[#1F7A5A] resize-none transition-all placeholder-stone-400 min-h-[50px] leading-relaxed chat-input-textarea"
            />
            <button
              type="submit"
              disabled={!messageText.trim()}
              className="p-3.5 rounded-xl bg-[#1F7A5A] hover:bg-[#1C6D50] text-white disabled:opacity-50 transition-all shadow-md shadow-[#1F7A5A]/5 active:scale-95 duration-100"
            >
              <Send className="w-4.5 h-4.5" />
            </button>
          </form>
          <p className="text-[9px] text-[var(--text-muted)] text-center mt-2 italic">
            Conformément aux préceptes spirituels d’Ummah, tout message haineux ou insultant entraînera une suspension immédiate.
          </p>
        </div>
      </div>
    </div>
  );
}
