import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, 
  Send, 
  Clock, 
  HelpCircle, 
  Info, 
  Check, 
  ChevronRight,
  Smile,
  Zap,
  BookOpen
} from 'lucide-react';
import { User } from '../types';

interface Message {
  role: 'user' | 'model';
  content: string;
}

interface NurAdvisorProps {
  currentUser: User;
}

export default function NurAdvisor({ currentUser }: NurAdvisorProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: `Assalamu alaykum wa rahmatullahi wa barakatuh, cher ${currentUser.name}.\n\nJe suis **Nūr AI**, votre compagnon spirituel d'apprentissage et d'écoute bienveillante.\n\nQue vous cherchiez des conseils sur le renforcement de votre foi (Iman), des explications apaisantes sur la patience (Sabr), ou des moyens concrets d'améliorer votre routine spirituelle, je suis là pour vous écouter et vous proposer des sagesses inspirées des préceptes bienveillants de l'islam.\n\nQuelle question spirituelle ou réflexion souhaitez-vous aborder aujourd'hui ? 🤲🌸`
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const sampleQuestions = [
    "Comment cultiver la paix intérieure (Sakinah) ?",
    "Quelles sont les clés de la patience (Sabr) ?",
    "Comment rester concentré dans la prière (Khushū') ?",
    "Comment intégrer la gratitude dans mon quotidien d’étudiant ?"
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isGenerating) return;

    const userMessage: Message = { role: 'user', content: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsGenerating(true);

    try {
      const res = await fetch('/api/gemini/advisor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          chatHistory: messages.slice(1) // exclude welcome message
        })
      });
      const data = await res.json();
      
      const modelMessage: Message = { 
        role: 'model', 
        content: data.reply || "Désolé, je n'ai pas pu générer une réponse spirituelle convenable pour le moment." 
      };
      setMessages(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, {
        role: 'model',
        content: "Désolé, j'ai rencontré une petite perturbation technique. N'hésitez pas à me reposer votre question spirituelle d'ici un instant. Que la paix soit sur vous !"
      }]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 md:h-screen w-full max-w-full min-w-0 bg-stone-50 overflow-hidden">
      {/* Header banner */}
      <div className="bg-[#1E3A5F] text-white p-4 border-b border-[#D4AF37]/20 flex items-center justify-between shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-[#1F7A5A] flex items-center justify-center border border-[#D4AF37]/50 shadow-inner">
            <Sparkles className="w-5 h-5 text-[#D4AF37] animate-glow" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#FEFCF5] flex items-center gap-1.5">
              Conseiller Nūr AI
              <span className="text-[9px] bg-[#4CAF8C]/20 text-[#4CAF8C] px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">Compagnon Sagesse</span>
            </h3>
            <p className="text-[10px] text-gray-300">Réponses instantanées basées sur la bienveillance musulmane</p>
          </div>
        </div>

        <div className="hidden sm:flex items-center space-x-1 text-[10px] text-[#D4AF37] font-bold bg-[#D4AF37]/5 px-2.5 py-1 rounded-full border border-[#D4AF37]/10">
          <Info className="w-3.5 h-3.5" />
          <span>Conseils non-dogmatiques d’accompagnement</span>
        </div>
      </div>

      {/* Message history */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          return (
            <div 
              key={idx} 
              className={`flex items-start space-x-3.5 max-w-[85%] ${
                isUser ? 'ml-auto flex-row-reverse space-x-reverse' : ''
              }`}
            >
              {/* Avatar */}
              <div className="shrink-0">
                {isUser ? (
                  <img 
                    src={currentUser.avatarUrl} 
                    alt={currentUser.name} 
                    className="w-8 h-8 rounded-full border border-[#D4AF37]/30 object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-[#1F7A5A] flex items-center justify-center border border-[#D4AF37]/30">
                    <Sparkles className="w-4 h-4 text-[#D4AF37]" />
                  </div>
                )}
              </div>

              {/* Bubble Body */}
              <div className="space-y-1">
                <div className={`flex items-center space-x-1.5 text-[10px] text-stone-400 ${isUser ? 'justify-end' : ''}`}>
                  <span className="font-bold text-stone-600">{isUser ? currentUser.name : 'Nūr AI'}</span>
                  <span>•</span>
                  <span>À l'instant</span>
                </div>

                <div className={`p-4 rounded-2xl text-xs leading-relaxed whitespace-pre-line break-words shadow-sm ${
                  isUser 
                    ? 'bg-[#1E3A5F] text-white rounded-tr-none border-b border-white/10' 
                    : 'bg-white text-[#1F2A3A] border border-[#1F7A5A]/10 rounded-tl-none font-sans'
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          );
        })}

        {isGenerating && (
          <div className="flex items-start space-x-3.5 max-w-[80%]">
            <div className="shrink-0">
              <div className="w-8 h-8 rounded-full bg-[#1F7A5A] flex items-center justify-center border border-[#D4AF37]/30 animate-pulse">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" />
              </div>
            </div>
            <div className="space-y-1">
              <div className="flex items-center space-x-1.5 text-[10px] text-stone-400">
                <span className="font-bold">Nūr AI</span>
                <span>•</span>
                <span className="italic">Médite sur votre question...</span>
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-[#1F7A5A]/10 shadow-sm flex items-center space-x-3">
                <div className="flex space-x-1">
                  <div className="w-2.5 h-2.5 bg-[#1F7A5A] rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2.5 h-2.5 bg-[#4CAF8C] rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2.5 h-2.5 bg-[#D4AF37] rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs text-stone-400 italic font-medium">Recherche de sagesse spirituelle...</span>
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Suggested fast click questions bar */}
      <div className="px-4 py-2 border-t border-stone-200 bg-stone-50 flex items-center space-x-2 overflow-x-auto scrollbar-none shrink-0">
        <span className="text-[10px] text-stone-400 font-bold whitespace-nowrap">Idées :</span>
        {sampleQuestions.map((q, idx) => (
          <button
            key={idx}
            onClick={() => handleSendMessage(q)}
            disabled={isGenerating}
            className="px-3 py-1 bg-white hover:bg-[#1F7A5A]/5 border border-stone-200 hover:border-[#1F7A5A]/30 text-stone-600 hover:text-[#1F7A5A] rounded-full text-[11px] whitespace-nowrap transition-all"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Text Send Form Bar (Comfortable typing dimensions) */}
      <div className="p-4 bg-[var(--card-bg)] border-t border-[var(--card-border)] shrink-0 transition-all">
        <form 
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(inputText);
          }} 
          className="flex items-center space-x-2"
        >
          <textarea
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(inputText);
              }
            }}
            disabled={isGenerating}
            placeholder="Posez une question sur le Coran, l’Iman, la foi ou demandez conseil..."
            rows={2}
            className="flex-1 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl px-4 py-3 text-sm text-[var(--color-text-dark)] focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/20 focus:border-[#1F7A5A] resize-none transition-all placeholder-stone-400 min-h-[50px] leading-relaxed chat-input-textarea"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isGenerating}
            className="p-3.5 rounded-xl bg-[#1F7A5A] hover:bg-[#1C6D50] text-white disabled:opacity-50 transition-all shadow-md shadow-[#1F7A5A]/5 active:scale-95 duration-100"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
        <p className="text-[9px] text-stone-400 text-center mt-2 flex items-center justify-center gap-1">
          <BookOpen className="w-3.5 h-3.5 text-[#1F7A5A]" />
          Nūr AI est un assistant de réflexion destiné à l’éducation et au cheminement personnel. Il ne remplace pas les avis des savants qualifiés.
        </p>
      </div>
    </div>
  );
}
