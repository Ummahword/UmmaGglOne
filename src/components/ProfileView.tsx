import React, { useState } from 'react';
import { 
  User as UserType, 
  CreatorRequest 
} from '../types';
import { 
  User, 
  Award, 
  Heart, 
  Sparkles, 
  BookOpen, 
  Edit2, 
  Save, 
  CheckCircle2, 
  Plus, 
  Zap,
  ChevronRight,
  ShieldAlert,
  Compass,
  Smile
} from 'lucide-react';

interface ProfileViewProps {
  currentUser: UserType;
  creatorRequests: CreatorRequest[];
  onUpdateProfile: (name: string, bio: string, interests: string[]) => void;
  onRequestCreator: (bio: string) => void;
}

export default function ProfileView({
  currentUser,
  creatorRequests,
  onUpdateProfile,
  onRequestCreator
}: ProfileViewProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(currentUser.name);
  const [editBio, setEditBio] = useState(currentUser.bio);
  
  // Simulated interest lists
  const availableInterests = ['Spiritualité', 'Coran', 'Hadith', 'Histoire Islamique', 'Méditation', 'Savoir', 'Entraide', 'Éducation'];
  const [selectedInterests, setSelectedInterests] = useState<string[]>(currentUser.interests);

  // Creator request form
  const [showCreatorForm, setShowCreatorForm] = useState(false);
  const [creatorBio, setCreatorBio] = useState('');
  const [creatorReqSuccess, setCreatorReqSuccess] = useState(false);

  const handleInterestToggle = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
    } else {
      setSelectedInterests([...selectedInterests, interest]);
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile(editName, editBio, selectedInterests);
    setIsEditing(false);
  };

  const handleSubmitCreatorReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!creatorBio.trim()) return;

    onRequestCreator(creatorBio);
    setCreatorBio('');
    setCreatorReqSuccess(true);
    setTimeout(() => {
      setCreatorReqSuccess(false);
      setShowCreatorForm(false);
    }, 3000);
  };

  // Find if user already has a creator request pending
  const pendingRequest = creatorRequests.find(r => r.userId === currentUser.id && r.status === 'pending');
  const approvedRequest = creatorRequests.find(r => r.userId === currentUser.id && r.status === 'approved');

  // Gamification Rank calculation
  const getRank = (points: number) => {
    if (points >= 1000) return { title: 'Muhsin (Bienfaisant)', desc: 'Le plus haut degré d’excellence spirituelle', percent: 100 };
    if (points >= 500) return { title: 'Dhākir (Assidu)', desc: 'Engagement et méditation constants', percent: Math.floor((points / 1000) * 100) };
    return { title: 'Salik (Cheminant)', desc: 'Débute sa marche spirituelle', percent: Math.floor((points / 500) * 100) };
  };

  const rank = getRank(currentUser.points);

  const getBadgeIcon = (badge: string) => {
    if (badge.includes('Sābiq')) return '🌟';
    if (badge.includes('Manār')) return '🕯️';
    if (badge.includes('Muallim')) return '🎓';
    if (badge.includes('Gardien')) return '🛡️';
    if (badge.includes('Dhākir')) return '🤲';
    if (badge.includes('Salik')) return '🌱';
    return '💎';
  };

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full overflow-hidden">
      {/* Fixed Page Header */}
      <div className="bg-[#FEFCF5] border-b border-[#1F7A5A]/10 py-2.5 px-4 md:py-4 md:px-6 shrink-0 z-10 shadow-sm">
        <h2 className="text-lg md:text-xl font-extrabold text-[#1E3A5F] flex items-center gap-1.5 md:gap-2">
          <User className="w-5 h-5 md:w-5.5 md:h-5.5 text-[#1F7A5A]" />
          Mon Profil Spirituel
        </h2>
        <p className="hidden sm:block text-xs text-stone-500 mt-0.5">Gérez vos informations de compte, suivez vos Barakāt accumulées et vos badges de mérite</p>
      </div>

      {/* Scrollable Container */}
      <div className="flex-1 overflow-y-auto min-h-0 w-full">
        <div className="max-w-2xl mx-auto px-4 py-6 md:py-8 space-y-8">
          {/* Header Profile Summary */}
      <div className="bg-white rounded-2xl border border-[#1F7A5A]/10 p-6 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#4CAF8C]/5 rounded-full blur-2xl"></div>
        
        <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-5 relative z-10">
          <img 
            src={currentUser.avatarUrl} 
            alt={currentUser.name} 
            className="w-20 h-20 rounded-full border-2 border-[#D4AF37] object-cover shadow-md"
          />
          
          <div className="flex-1 text-center sm:text-left min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <h2 className="text-xl font-extrabold text-[#1F2A3A] truncate">{currentUser.name}</h2>
              <span className={`self-center text-[10px] px-2.5 py-0.5 rounded-full uppercase font-bold tracking-wider ${
                currentUser.role === 'admin' ? 'bg-red-500/15 text-red-600' :
                currentUser.role === 'creator' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' :
                'bg-[#1F7A5A]/15 text-[#1F7A5A]'
              }`}>
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs text-stone-500 mt-1">{currentUser.email}</p>
            <p className="text-sm text-[#1F2A3A] mt-3 italic font-serif">"{currentUser.bio}"</p>
          </div>

          <button
            onClick={() => setIsEditing(!isEditing)}
            className="self-center sm:self-start p-2 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 transition-all"
            title="Modifier le profil"
          >
            {isEditing ? <Save className="w-4 h-4 text-[#1F7A5A]" /> : <Edit2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Profile Editing Form Drawer */}
        {isEditing && (
          <form onSubmit={handleSaveProfile} className="mt-5 pt-5 border-t border-stone-100 space-y-4">
            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-600">Nom complet :</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1F7A5A]"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-stone-600">Bio spirituelle :</label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                rows={3}
                className="w-full bg-stone-50 border border-stone-200 rounded-lg p-2 text-xs focus:outline-none focus:ring-1 focus:ring-[#1F7A5A]"
                required
              ></textarea>
            </div>

            {/* Interest Tag Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-600">Centres d'intérêt spirituels :</label>
              <div className="flex flex-wrap gap-1.5">
                {availableInterests.map(interest => {
                  const isSelected = selectedInterests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => handleInterestToggle(interest)}
                      className={`px-3 py-1 rounded-full text-[10px] font-semibold border transition-all ${
                        isSelected
                          ? 'bg-[#1F7A5A] text-white border-[#1F7A5A]'
                          : 'bg-white text-stone-600 border-stone-200 hover:border-stone-300'
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3.5 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-500"
              >
                Annuler
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg bg-[#1F7A5A] hover:bg-[#1C6D50] text-[#FEFCF5] text-xs font-semibold shadow-md"
              >
                Sauvegarder
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Gamification Barakāt Points scorecard */}
      <div className="bg-white rounded-2xl border border-[#1F7A5A]/10 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#1E3A5F] flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#D4AF37]" />
          Mon Évolution (Barakāt)
        </h3>

        <div className="flex items-center space-x-6">
          {/* Circular Score representation */}
          <div className="relative w-20 h-20 flex items-center justify-center rounded-full border-4 border-dashed border-[#1F7A5A]/20">
            <div className="absolute inset-1.5 rounded-full border-2 border-dashed border-[#D4AF37]/50 animate-spin-slow"></div>
            <div className="text-center z-10">
              <span className="text-lg font-extrabold text-[#1F7A5A]">{currentUser.points}</span>
              <p className="text-[9px] text-stone-500 font-bold uppercase tracking-wide">Points</p>
            </div>
          </div>

          <div className="flex-1 space-y-1">
            <span className="text-xs text-stone-400 font-bold uppercase tracking-wider">Rang Spirituel Actuel</span>
            <h4 className="text-sm font-extrabold text-[#1E3A5F]">{rank.title}</h4>
            <p className="text-xs text-stone-500">{rank.desc}</p>
            
            {/* Level progress bar */}
            <div className="w-full bg-stone-100 rounded-full h-2 mt-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[#1F7A5A] to-[#D4AF37] h-full rounded-full transition-all duration-1000"
                style={{ width: `${rank.percent}%` }}
              ></div>
            </div>
            <div className="flex justify-between text-[10px] text-stone-400 font-bold pt-1">
              <span>{currentUser.points} B</span>
              <span>Prochain niveau ({rank.percent}%)</span>
            </div>
          </div>
        </div>
      </div>

      {/* Unlocked Badges Shelf */}
      <div className="bg-white rounded-2xl border border-[#1F7A5A]/10 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-[#1E3A5F] flex items-center gap-2">
          <Award className="w-4 h-4 text-[#D4AF37]" />
          Mes Badges Honorifiques
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {currentUser.badges.map((badge, index) => (
            <div key={badge + index} className="p-3 rounded-xl bg-stone-50/50 border border-stone-100 flex items-center space-x-2.5">
              <span className="text-2xl">{getBadgeIcon(badge)}</span>
              <div>
                <h5 className="text-xs font-bold text-[#1F2A3A]">{badge}</h5>
                <p className="text-[10px] text-stone-400 mt-0.5">Rang honorifique débloqué</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Demande de statut créateur */}
      {currentUser.role === 'user' && (
        <div className="bg-[#FEFCF5] rounded-2xl border-2 border-dashed border-[#D4AF37]/30 p-5 space-y-4 text-center">
          <div className="max-w-md mx-auto space-y-2">
            <Sparkles className="w-6 h-6 text-[#D4AF37] mx-auto animate-glow" />
            <h4 className="text-sm font-bold text-[#1E3A5F]">Rejoignez les Créateurs du Manār !</h4>
            <p className="text-xs text-stone-500 leading-relaxed">
              Le statut Créateur vous permet de publier des rappels spirituels sans validation d’audit préalable, de gagner le badge exclusif "Manār (Phare)" et de guider la communauté.
            </p>
          </div>

          {pendingRequest ? (
            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-600 inline-block">
              ⏳ Votre candidature est en cours d'audit par l'équipe administrative. Merci pour votre patience.
            </div>
          ) : approvedRequest ? (
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-600 inline-block">
              🎉 Votre candidature a été acceptée ! Profitez de votre nouveau statut.
            </div>
          ) : !showCreatorForm ? (
            <button
              onClick={() => setShowCreatorForm(true)}
              className="px-5 py-2 rounded-xl bg-[#1E3A5F] hover:bg-[#162C4A] text-[#FEFCF5] text-xs font-bold tracking-wider uppercase transition-all shadow-md"
            >
              Postuler au statut créateur
            </button>
          ) : (
            <form onSubmit={handleSubmitCreatorReq} className="space-y-4 text-left max-w-md mx-auto pt-2">
              <div className="space-y-1">
                <label className="text-xs font-bold text-stone-600">Présentez vos objectifs spirituels (cours, podcasts, rappels) :</label>
                <textarea
                  value={creatorBio}
                  onChange={(e) => setCreatorBio(e.target.value)}
                  placeholder="Décrivez comment vous souhaitez contribuer à l'édification de l'Ummah..."
                  rows={3}
                  className="w-full bg-white border border-stone-200 rounded-xl p-3 text-xs focus:outline-none focus:ring-1 focus:ring-[#1F7A5A]"
                  required
                ></textarea>
              </div>

              {creatorReqSuccess ? (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-600 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  Candidature transmise avec succès !
                </div>
              ) : (
                <div className="flex justify-end space-x-2">
                  <button
                    type="button"
                    onClick={() => setShowCreatorForm(false)}
                    className="px-3 py-1.5 rounded-lg border border-stone-200 hover:bg-stone-50 text-xs font-semibold text-stone-500"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-[#1F7A5A] hover:bg-[#1C6D50] text-white text-xs font-semibold shadow-md"
                  >
                    Envoyer ma demande
                  </button>
                </div>
              )}
            </form>
          )}
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
