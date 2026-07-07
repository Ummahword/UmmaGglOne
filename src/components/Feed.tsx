import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  AlertOctagon, 
  Sparkles, 
  Image, 
  Send, 
  Clock, 
  Check, 
  Upload, 
  X,
  FileText,
  HelpCircle,
  TrendingUp,
  RefreshCw,
  Compass,
  Eye,
  EyeOff
} from 'lucide-react';
import { Post, User, Comment } from '../types';

interface FeedProps {
  currentUser: User;
  posts: Post[];
  onLike: (postId: string) => void;
  onComment: (postId: string, text: string) => void;
  onReport: (postId: string) => void;
  onCreatePost: (content: string, imageUrl: string, category: string) => void;
  isLoading: boolean;
}

interface DailyVerse {
  verse: string;
  reference: string;
  explanation: string;
}

export default function Feed({
  currentUser,
  posts,
  onLike,
  onComment,
  onReport,
  onCreatePost,
  isLoading
}: FeedProps) {
  const [dailyVerse, setDailyVerse] = useState<DailyVerse | null>(null);
  const [loadingVerse, setLoadingVerse] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [newPostText, setNewPostText] = useState('');
  const [newPostCategory, setNewPostCategory] = useState('Méditation');
  const [imageUrl, setImageUrl] = useState('');
  
  // Drag and drop / file upload states
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Comments toggles
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | null>(null);
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  // Share message toast state
  const [copiedPostId, setCopiedPostId] = useState<string | null>(null);

  // Intelligent editor states (Point 3)
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const maxChars = 500;

  const categories = ['Tous', 'Méditation', 'Hadith', 'Rappel', 'Savoir'];
  const postCategories = ['Méditation', 'Hadith', 'Rappel', 'Savoir', 'Entraide'];

  // Fetch daily spiritual inspiration
  const fetchDailyVerse = async () => {
    setLoadingVerse(true);
    try {
      const res = await fetch('/api/gemini/daily-verse');
      const data = await res.json();
      setDailyVerse(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingVerse(false);
    }
  };

  useEffect(() => {
    fetchDailyVerse();
  }, []);

  // Handle file uploads (drag and drop)
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      processFile(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    setUploadedFileName(file.name);
    // Transform file to a simulated premium image URL or base64
    const reader = new FileReader();
    reader.onloadend = () => {
      // Use standard spiritual/calm stock photo placeholders based on file name or simple base64 for real fidelity
      const simulatedImages = [
        'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1447752875215-b2761acb3c5d?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=600&auto=format&fit=crop&q=80',
        'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=600&auto=format&fit=crop&q=80'
      ];
      const randomIndex = Math.floor(Math.random() * simulatedImages.length);
      setImageUrl(simulatedImages[randomIndex]);
    };
    reader.readAsDataURL(file);
  };

  const removeUploadedFile = () => {
    setUploadedFileName('');
    setImageUrl('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    onCreatePost(newPostText, imageUrl, newPostCategory);
    
    // Reset form
    setNewPostText('');
    setImageUrl('');
    setUploadedFileName('');
  };

  const handleShareClick = (postId: string) => {
    setCopiedPostId(postId);
    navigator.clipboard.writeText(`${window.location.origin}/post/${postId}`);
    setTimeout(() => {
      setCopiedPostId(null);
    }, 2000);
  };

  const handleCommentSubmit = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    onComment(postId, text);
    setCommentInputs({ ...commentInputs, [postId]: '' });
  };

  // Filter posts by category
  const filteredPosts = posts.filter(post => {
    if (selectedCategory === 'Tous') return true;
    return post.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full overflow-hidden">
      {/* Fixed Page Header with Filters */}
      <div className="bg-[var(--card-bg)] border-b border-[var(--card-border)] py-2.5 px-4 md:py-4 md:px-6 shrink-0 z-10 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 transition-all">
        <div>
          <h2 className="text-lg md:text-xl font-extrabold text-[#1F7A5A] flex items-center gap-1.5 md:gap-2">
            <Compass className="w-5 h-5 md:w-5.5 md:h-5.5 text-[#1F7A5A]" />
            Accueil (Manār)
          </h2>
          <p className="hidden sm:block text-xs text-[var(--text-muted)] mt-0.5">Flux d'actualités, partages inspirants et sagesses de l'Ummah</p>
        </div>
        
        {/* Mobile Dropdown Category Filter */}
        <div className="sm:hidden w-full">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] text-[var(--color-text-dark)] rounded-xl px-3 py-2 text-sm font-bold focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/50 focus:border-[#1F7A5A] shadow-sm appearance-none"
            style={{
              backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24' fill='none' stroke='%231F7A5A' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>")`,
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 12px center',
              backgroundSize: '16px'
            }}
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                Catégorie : {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Desktop Categories Filter list (Hidden on mobile) */}
        <div className="hidden sm:flex items-center space-x-1.5 overflow-x-auto pb-1 max-w-full scrollbar-none shrink-0">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-[#1E3A5F] text-[#FEFCF5] shadow-md border-b-2 border-[#D4AF37]'
                  : 'bg-[var(--card-bg)] hover:bg-stone-100 dark:hover:bg-slate-700 text-[var(--color-text-dark)] border border-[var(--card-border)] shadow-sm'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Scrollable Container */}
      <div className="flex-1 overflow-y-auto min-h-0 w-full">
        <div className="max-w-3xl mx-auto px-4 py-6 md:py-8 space-y-8">
          {/* Dynamic Spiritual Daily Inspiration */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#1F7A5A] to-[#1E3A5F] text-white p-6 md:p-8 border border-[#D4AF37]/30 shadow-xl shadow-[#1F7A5A]/10">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#D4AF37]/5 rounded-full blur-2xl transform translate-x-8 -translate-y-8"></div>
        <div className="relative z-10 space-y-4">
          <div className="flex items-center justify-between">
            <span className="flex items-center text-xs font-bold tracking-wider uppercase text-[#D4AF37] gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37] animate-glow" />
              Lumière du Jour (Nūr)
            </span>
            <button 
              onClick={fetchDailyVerse}
              disabled={loadingVerse}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 transition-all text-gray-200 hover:text-white disabled:opacity-50"
              title="Rafraîchir l'inspiration"
            >
              <RefreshCw className={`w-4 h-4 ${loadingVerse ? 'animate-spin' : ''}`} />
            </button>
          </div>

          {loadingVerse ? (
            <div className="py-6 flex flex-col items-center justify-center space-y-2">
              <div className="w-8 h-8 rounded-full border-2 border-[#D4AF37] border-t-transparent animate-spin"></div>
              <p className="text-xs text-gray-300 italic">Inspiration divine en cours de génération...</p>
            </div>
          ) : dailyVerse ? (
            <div className="space-y-3">
              <p className="font-serif text-lg md:text-xl font-semibold leading-relaxed tracking-wide text-[#FEFCF5] italic">
                {dailyVerse.verse}
              </p>
              <p className="text-xs text-[#D4AF37] font-medium tracking-wide">
                — {dailyVerse.reference}
              </p>
              <p className="text-sm text-gray-200 border-t border-white/10 pt-3 leading-relaxed">
                {dailyVerse.explanation}
              </p>
            </div>
          ) : null}
        </div>
      </div>

      {/* Creation form */}
      <div className="bg-[var(--card-bg)] rounded-2xl border border-[var(--card-border)] p-5 shadow-sm space-y-4 transition-all">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <img 
              src={currentUser.avatarUrl} 
              alt={currentUser.name} 
              className="w-10 h-10 rounded-full border border-[#D4AF37]/40 object-cover"
            />
            <div>
              <h4 className="text-sm font-semibold text-[var(--color-text-dark)]">{currentUser.name}</h4>
              <p className="text-xs text-[var(--text-muted)]">Partager une sagesse spirituelle ou un rappel</p>
            </div>
          </div>

          {/* Toggle Live Preview Mode */}
          <button
            type="button"
            onClick={() => setIsPreviewMode(!isPreviewMode)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#1F7A5A]/10 text-[#1F7A5A] hover:bg-[#1F7A5A]/20 transition-all border border-[#1F7A5A]/10"
          >
            {isPreviewMode ? (
              <>
                <EyeOff className="w-3.5 h-3.5" />
                <span>Masquer l'aperçu</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5" />
                <span>Aperçu en direct</span>
              </>
            )}
          </button>
        </div>

        {/* Dynamic Spiritual Writing Advice Box */}
        <div className="bg-amber-500/5 border border-[#D4AF37]/20 p-3 rounded-xl text-xs space-y-1">
          <p className="font-semibold text-[#D4AF37] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Écriture bienveillante (Adab)
          </p>
          <p className="text-stone-500 dark:text-stone-400 text-[11px] leading-relaxed">
            Conseil : Un rappel court, sincère et centré sur un verset ou hadith précis est plus mémorable. Utilisez des mots encourageants et des tournures bienveillantes.
          </p>
        </div>

        <form onSubmit={handleSubmitPost} className="space-y-4">
          {isPreviewMode ? (
            /* Live Card Preview Box */
            <div className="bg-[var(--card-bg)] border-2 border-dashed border-[#1F7A5A]/30 rounded-xl p-5 space-y-3 shadow-inner">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <img src={currentUser.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <h5 className="text-xs font-bold text-[var(--color-text-dark)]">{currentUser.name}</h5>
                    <span className="text-[9px] text-[#1F7A5A] bg-[#1F7A5A]/5 px-2 py-0.5 rounded-full font-semibold">{newPostCategory}</span>
                  </div>
                </div>
                <span className="text-[10px] text-amber-500 italic">Mode Aperçu</span>
              </div>
              <p className="text-sm text-[var(--color-text-dark)] whitespace-pre-line leading-relaxed italic font-serif">
                {newPostText.trim() || "(Écrivez votre texte ci-dessous pour voir l'aperçu...)"}
              </p>
              {imageUrl && (
                <div className="rounded-lg overflow-hidden max-h-40 border border-stone-200">
                  <img src={imageUrl} alt="Preview Uploaded" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          ) : (
            /* Spacious 6-Row Text Area input (Point 6) */
            <div className="relative">
              <textarea
                value={newPostText}
                onChange={(e) => {
                  if (e.target.value.length <= maxChars) {
                    setNewPostText(e.target.value);
                  }
                }}
                placeholder="Écrivez une citation, un verset, un hadith, ou une réflexion bienveillante..."
                rows={6}
                className="w-full bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-4 text-sm text-[var(--color-text-dark)] focus:outline-none focus:ring-2 focus:ring-[#1F7A5A]/20 focus:border-[#1F7A5A] resize-none transition-all placeholder-stone-400"
              ></textarea>
              
              {/* Character limit bar indicator */}
              <div className="absolute bottom-3 right-3 flex items-center space-x-2 bg-[var(--card-bg)]/80 backdrop-blur px-2 py-1 rounded-md text-[10px] border border-[var(--card-border)]">
                <span className={`font-mono font-bold ${
                  maxChars - newPostText.length <= 50 ? 'text-red-500' :
                  maxChars - newPostText.length <= 100 ? 'text-amber-500' :
                  'text-stone-400'
                }`}>
                  {newPostText.length} / {maxChars}
                </span>
              </div>
            </div>
          )}

          {/* Drag and Drop Custom File Upload / Selector */}
          <div 
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center ${
              dragActive 
                ? 'border-[#4CAF8C] bg-[#4CAF8C]/5' 
                : 'border-[var(--card-border)] hover:border-[#1F7A5A]/40 bg-[var(--card-bg)]/50 hover:bg-[var(--card-bg)]'
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="hidden"
            />
            {uploadedFileName ? (
              <div className="flex items-center space-x-2 text-sm text-[#1F7A5A] font-medium">
                <FileText className="w-5 h-5 text-[#4CAF8C]" />
                <span className="truncate max-w-[200px]">{uploadedFileName}</span>
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeUploadedFile();
                  }}
                  className="p-1 rounded-full hover:bg-stone-200 text-stone-500 hover:text-stone-700"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="space-y-1">
                <Upload className="w-6 h-6 text-stone-400 mx-auto" />
                <p className="text-xs text-[var(--color-text-dark)] font-medium">
                  Glissez-déposez une image calme ou <span className="text-[#1F7A5A] underline">cliquez pour parcourir</span>
                </p>
                <p className="text-[10px] text-[var(--text-muted)]">Format JPG, PNG (Simulé)</p>
              </div>
            )}
          </div>

          {/* Quick Category Selection & Publish */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div className="flex items-center space-x-2">
              <span className="text-xs text-[var(--text-muted)]">Catégorie :</span>
              <div className="flex flex-wrap gap-1">
                {postCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setNewPostCategory(cat)}
                    className={`px-2.5 py-1 rounded-full text-xs transition-all ${
                      newPostCategory === cat
                        ? 'bg-[#1F7A5A] text-white font-medium'
                        : 'bg-[var(--card-bg)] hover:bg-stone-100 dark:hover:bg-slate-700 text-[var(--color-text-dark)] border border-[var(--card-border)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!newPostText.trim()}
              className="px-5 py-2 rounded-xl bg-[#1F7A5A] hover:bg-[#1C6D50] disabled:opacity-40 text-white font-semibold text-xs tracking-wider uppercase transition-all shadow-md shadow-[#1F7A5A]/10 flex items-center justify-center space-x-2"
            >
              <span>Publier</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          
          {/* Post validation message info for normal users */}
          {currentUser.role === 'user' && (
            <p className="text-[10px] text-[#D4AF37] italic flex items-center gap-1 bg-[#D4AF37]/5 px-3 py-1 rounded border border-[#D4AF37]/10">
              <HelpCircle className="w-3.5 h-3.5" />
              Étant membre, votre rappel sera validé par l'équipe avant publication directe. Les créateurs publient instantanément !
            </p>
          )}
        </form>
      </div>



      {/* Main Feed Vertical list */}
      {isLoading ? (
        <div className="py-20 flex flex-col items-center justify-center space-y-2">
          <div className="w-12 h-12 rounded-full border-4 border-[#1F7A5A] border-t-transparent animate-spin"></div>
          <p className="text-sm text-stone-500">Chargement de la sagesse communautaire...</p>
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-16 bg-stone-50 border border-stone-200 rounded-2xl p-6">
          <HelpCircle className="w-12 h-12 text-stone-300 mx-auto mb-3" />
          <h4 className="text-sm font-bold text-stone-600">Aucun rappel trouvé</h4>
          <p className="text-xs text-stone-400 mt-1">Soyez le premier à partager une inspiration dans la catégorie {selectedCategory} !</p>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredPosts.map((post) => (
            <article 
              key={post.id} 
              id={`post_card_${post.id}`}
              className="bg-[var(--card-bg)] rounded-2xl border border-[var(--card-border)] overflow-hidden shadow-sm hover:shadow-md transition-all space-y-4 p-5 text-[var(--color-text-dark)]"
            >
              {/* Header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img 
                    src={post.authorAvatar} 
                    alt={post.authorName} 
                    className="w-10 h-10 rounded-full border border-[var(--card-border)] object-cover"
                  />
                  <div>
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-bold text-[var(--color-text-dark)]">{post.authorName}</h4>
                      {post.authorRole === 'creator' && (
                        <span className="bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20 text-[9px] px-1.5 py-0.2 rounded font-extrabold uppercase tracking-widest">
                          Créateur
                        </span>
                      )}
                      {post.authorRole === 'admin' && (
                        <span className="bg-red-50 text-red-600 border border-red-200 text-[9px] px-1.5 py-0.2 rounded font-extrabold uppercase tracking-widest">
                          Admin
                        </span>
                      )}
                    </div>
                    <div className="flex items-center text-[10px] text-[var(--text-muted)] space-x-1.5 mt-0.5">
                      <Clock className="w-3 h-3" />
                      <span>{new Date(post.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                      <span>•</span>
                      <span className="bg-[#1F7A5A]/5 text-[#1F7A5A] px-2 py-0.5 rounded-full font-semibold">{post.category}</span>
                    </div>
                  </div>
                </div>

                {/* Validation Status Badges */}
                {!post.isValidated && (
                  <span className="bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] px-2 py-0.5 rounded-full italic font-medium">
                    En attente d'audit
                  </span>
                )}
              </div>

              {/* Body Content */}
              <div className="text-sm text-[var(--color-text-dark)] whitespace-pre-line leading-relaxed tracking-normal font-sans">
                {post.content}
              </div>

              {/* Image */}
              {post.imageUrl && (
                <div className="rounded-xl overflow-hidden max-h-96 border border-[var(--card-border)]">
                  <img 
                    src={post.imageUrl} 
                    alt="Spiritual Post Content" 
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              {/* Engagement Toolbar */}
              <div className="flex items-center justify-between pt-3 border-t border-[var(--card-border)] text-[var(--text-muted)] text-xs font-semibold">
                <button 
                  onClick={() => onLike(post.id)}
                  className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-lg transition-all active:scale-95 duration-100 ${
                    post.likes.includes(currentUser.id)
                      ? 'text-red-500 bg-red-500/10'
                      : 'hover:text-red-500 hover:bg-stone-50/10'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${post.likes.includes(currentUser.id) ? 'fill-red-500 text-red-500 animate-pulse' : ''}`} />
                  <span>{post.likes.length}</span>
                </button>

                <button 
                  onClick={() => setActiveCommentPostId(activeCommentPostId === post.id ? null : post.id)}
                  className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-lg hover:text-[#1F7A5A] hover:bg-[#1F7A5A]/5 transition-all active:scale-95 duration-100 ${
                    activeCommentPostId === post.id ? 'text-[#1F7A5A] bg-[#1F7A5A]/5' : ''
                  }`}
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>{post.comments.length}</span>
                </button>

                <button 
                  onClick={() => handleShareClick(post.id)}
                  className="flex items-center space-x-1.5 py-1.5 px-3 rounded-lg hover:text-blue-500 hover:bg-blue-500/5 transition-all active:scale-95 duration-100"
                >
                  <Share2 className="w-4 h-4" />
                  <span>{copiedPostId === post.id ? 'Copié !' : 'Partager'}</span>
                </button>

                <button 
                  onClick={() => onReport(post.id)}
                  disabled={post.reports.includes(currentUser.id)}
                  className={`flex items-center space-x-1.5 py-1.5 px-3 rounded-lg transition-all active:scale-95 duration-100 ${
                    post.reports.includes(currentUser.id)
                      ? 'text-amber-500 bg-amber-500/10 cursor-not-allowed'
                      : 'hover:text-amber-500 hover:bg-stone-50/10'
                  }`}
                  title="Signaler ce contenu"
                >
                  <AlertOctagon className="w-4 h-4" />
                  <span>{post.reports.includes(currentUser.id) ? 'Signalé' : 'Signaler'}</span>
                </button>
              </div>

              {/* Comments Section */}
              {activeCommentPostId === post.id && (
                <div className="pt-3 border-t border-[var(--card-border)] space-y-3 bg-[var(--color-bg-sand)]/50 p-3 rounded-xl">
                  {/* Comments list */}
                  <div className="space-y-3 max-h-60 overflow-y-auto">
                    {post.comments.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)] italic text-center py-2">Aucun commentaire spirituel. Écrivez le premier !</p>
                    ) : (
                      post.comments.map((comment) => (
                        <div key={comment.id} className="flex space-x-2 text-xs">
                          <img 
                            src={comment.authorAvatar} 
                            alt={comment.authorName} 
                            className="w-7 h-7 rounded-full border border-[var(--card-border)] object-cover mt-0.5"
                          />
                          <div className="flex-1 min-w-0 bg-[var(--card-bg)] p-2 rounded-lg border border-[var(--card-border)]">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-[var(--color-text-dark)]">{comment.authorName}</span>
                              <span className="text-[9px] text-[var(--text-muted)]">
                                {new Date(comment.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p className="text-[var(--color-text-dark)]/90 mt-1 break-words">{comment.content}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Add comment input */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleCommentSubmit(post.id);
                      }}
                      placeholder="Ajoutez un mot de bienveillance..."
                      className="flex-1 bg-[var(--card-bg)] border border-[var(--card-border)] rounded-lg px-3 py-1.5 text-xs text-[var(--color-text-dark)] focus:outline-none focus:ring-1 focus:ring-[#1F7A5A] focus:border-[#1F7A5A] placeholder-stone-400"
                    />
                    <button
                      onClick={() => handleCommentSubmit(post.id)}
                      disabled={!(commentInputs[post.id] || '').trim()}
                      className="p-1.5 rounded-lg bg-[#1F7A5A] hover:bg-[#1C6D50] text-white disabled:opacity-50 transition-all active:scale-95 duration-100"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
