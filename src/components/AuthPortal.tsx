import React, { useState } from 'react';
import { Sparkles, Mail, Lock, User as UserIcon, AlertCircle, CheckCircle2, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { User as UserType } from '../types';

interface AuthPortalProps {
  onAuthSuccess: (user: UserType) => void;
  usersList: UserType[];
}

export default function AuthPortal({ onAuthSuccess, usersList }: AuthPortalProps) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  
  // Feedback states
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    // Validations
    if (isLogin) {
      if (!email.trim() || !password) {
        setError('Veuillez remplir tous les champs.');
        return;
      }
    } else {
      if (!firstName.trim() || !lastName.trim() || !email.trim() || !password) {
        setError('Tous les champs (Prénom, NOM, E-mail, Mot de passe) sont obligatoires.');
        return;
      }
      if (password.length < 4) {
        setError('Le mot de passe doit contenir au moins 4 caractères.');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (isLogin) {
        const res = await fetch('/api/users/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: email.trim(), password }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Identifiants de connexion invalides.');
        }
        setSuccess('Connexion réussie ! Bienvenue...');
        setTimeout(() => {
          onAuthSuccess(data);
        }, 800);
      } else {
        const res = await fetch('/api/users/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            email: email.trim(),
            password
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Erreur lors de l'inscription.");
        }
        setSuccess('Compte créé avec succès ! Bienvenue...');
        setTimeout(() => {
          onAuthSuccess(data);
        }, 1000);
      }
    } catch (err: any) {
      setError(err.message || 'Une connexion au serveur est requise.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTestLogin = (testEmail: string) => {
    setEmail(testEmail);
    setPassword('123456');
    setIsLogin(true);
    setError('');
    setSuccess('');
  };

  return (
    <div className="min-h-screen w-full bg-[#FAF7F0] flex flex-col justify-center items-center py-6 px-4 md:px-8 overflow-y-auto font-sans text-stone-800">
      <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-stone-100 overflow-hidden flex flex-col my-auto transition-all">
        
        {/* Header decoration */}
        <div className="bg-[#1E3A5F] text-white px-6 py-8 text-center relative overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-br from-[#1F7A5A]/30 to-[#1E3A5F]/20 opacity-70"></div>
          
          {/* Sacred geometry circle bg effect */}
          <div className="absolute -top-10 -right-10 w-32 h-32 rounded-full border border-dashed border-[#D4AF37]/20 animate-spin-slow pointer-events-none"></div>
          
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-[#1F7A5A] flex items-center justify-center border border-[#D4AF37]/50 shadow-md mb-3">
              <Sparkles className="w-6 h-6 text-[#D4AF37] animate-pulse" />
            </div>
            <h2 className="text-2xl font-black tracking-wide text-[#FEFCF5] font-sans">
              UMMAH <span className="text-[#D4AF37] font-serif font-light italic">Nūr</span>
            </h2>
            <p className="text-xs text-stone-300 font-serif tracking-widest uppercase mt-1">Évoluer & Grandir ensemble</p>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-stone-100 bg-stone-50 shrink-0">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-3 text-sm font-semibold tracking-wide transition-all ${
              isLogin 
                ? 'bg-white text-[#1F7A5A] border-b-2 border-[#1F7A5A]' 
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            Se Connecter
          </button>
          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError('');
              setSuccess('');
            }}
            className={`flex-1 py-3 text-sm font-semibold tracking-wide transition-all ${
              !isLogin 
                ? 'bg-white text-[#1F7A5A] border-b-2 border-[#1F7A5A]' 
                : 'text-stone-500 hover:text-stone-800'
            }`}
          >
            S'Inscrire
          </button>
        </div>

        {/* Auth form area */}
        <div className="p-6 md:p-8 flex-1 overflow-y-auto">
          {error && (
            <div className="mb-4 p-3.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs flex items-start gap-2.5 animate-fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-medium">{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs flex items-start gap-2.5 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="font-semibold">{success}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* REGISTER-ONLY FIELDS */}
            {!isLogin && (
              <div className="grid grid-cols-2 gap-3 animate-fade-in">
                <div>
                  <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    Prénom
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Amine"
                      required
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/10 focus:border-[#1F7A5A] transition-all placeholder-stone-300"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1 italic">Ex: Amine</p>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                    NOM
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                      <UserIcon className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="AL-HARIS"
                      required
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/10 focus:border-[#1F7A5A] transition-all placeholder-stone-300"
                    />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1 italic">Ex: AL-HARIS (NOM en majuscule)</p>
                </div>
              </div>
            )}

            {/* EMAIL */}
            <div>
              <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1.5">
                Adresse e-mail
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="nom@exemple.com"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/10 focus:border-[#1F7A5A] transition-all placeholder-stone-300"
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider">
                  Mot de passe
                </label>
                {isLogin && (
                  <button type="button" className="text-[11px] text-[#1F7A5A] hover:underline font-semibold">
                    Mot de passe oublié ?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-stone-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-stone-50 border border-stone-200 rounded-xl pl-9 pr-10 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/10 focus:border-[#1F7A5A] transition-all placeholder-stone-300"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3 text-stone-400 hover:text-[#1F7A5A] transition-colors focus:outline-none"
                  title={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* SUBMIT BUTTON */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 bg-gradient-to-r from-[#1F7A5A] to-[#1E3A5F] hover:opacity-95 text-white py-3 rounded-xl font-bold text-sm shadow-md shadow-[#1F7A5A]/10 flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Traitement...' : isLogin ? 'Se Connecter' : "S'Inscrire"}</span>
              {!isSubmitting && <ArrowRight className="w-4 h-4" />}
            </button>

          </form>

          {/* Test accounts helpful notice drawer for easy simulation */}
          <div className="mt-6 pt-5 border-t border-stone-100">
            <h4 className="text-[11px] font-extrabold text-stone-400 uppercase tracking-widest mb-3 text-center">
              Comptes de test à disposition (Mdp: 123456)
            </h4>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => handleTestLogin('amine@ummah.org')}
                className="px-2 py-2 bg-emerald-50/50 hover:bg-emerald-50 text-emerald-800 rounded-xl text-[10px] font-bold border border-emerald-100/60 transition-all truncate"
                title="Amine (Utilisateur)"
              >
                Amine (user)
              </button>
              <button
                type="button"
                onClick={() => handleTestLogin('bilal@ummah.org')}
                className="px-2 py-2 bg-amber-50/50 hover:bg-amber-50 text-amber-800 rounded-xl text-[10px] font-bold border border-amber-100/60 transition-all truncate"
                title="Bilal (Créateur)"
              >
                Bilal (creator)
              </button>
              <button
                type="button"
                onClick={() => handleTestLogin('admin.ummah@gmail.com')}
                className="px-2 py-2 bg-blue-50/50 hover:bg-blue-50 text-blue-800 rounded-xl text-[10px] font-bold border border-blue-100/60 transition-all truncate"
                title="Modérateur (Admin)"
              >
                Admin (admin)
              </button>
            </div>
          </div>

        </div>

        {/* Policy footer */}
        <div className="bg-stone-50 border-t border-stone-100 px-6 py-4 text-center text-[10px] text-stone-400 font-serif shrink-0">
          En vous connectant, vous acceptez la charte éthique et bienveillante d'Ummah.
        </div>
      </div>
    </div>
  );
}
