import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  TrendingUp, 
  Users, 
  FileText, 
  MessageSquare, 
  Check, 
  X, 
  AlertTriangle, 
  UserX,
  CheckCircle2,
  Lock,
  ChevronRight,
  Sparkles,
  BarChart2,
  Trash2,
  VolumeX,
  Bell
} from 'lucide-react';
import { CreatorRequest, Post, User, AnalyticsSummary } from '../types';

interface BackOfficeProps {
  currentUser: User;
  onRefresh?: () => void;
  activeTab?: 'overview' | 'moderation' | 'creators' | 'users';
  setActiveTab?: (tab: 'overview' | 'moderation' | 'creators' | 'users') => void;
}

export default function BackOffice({
  currentUser,
  onRefresh,
  activeTab: controlledActiveTab,
  setActiveTab: setControlledActiveTab
}: BackOfficeProps) {
  const [adminData, setAdminData] = useState<{
    summary: AnalyticsSummary;
    creatorRequests: CreatorRequest[];
    reportedPosts: Post[];
    users: User[];
  } | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [internalActiveTab, setInternalActiveTab] = useState<'overview' | 'moderation' | 'creators' | 'users'>('overview');
  const activeTab = controlledActiveTab !== undefined ? controlledActiveTab : internalActiveTab;
  const setActiveTab = setControlledActiveTab !== undefined ? setControlledActiveTab : setInternalActiveTab;

  // Success messages for actions
  const [successMsg, setSuccessMsg] = useState('');

  const fetchAdminData = async () => {
    try {
      const res = await fetch('/api/admin/data');
      if (!res.ok) throw new Error("Erreur de récupération");
      const data = await res.json();
      setAdminData(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleCreatorReq = async (requestId: string, action: 'approve' | 'reject') => {
    try {
      const res = await fetch('/api/admin/creator-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ requestId, action })
      });
      if (!res.ok) throw new Error("Échec de l'action");
      
      setSuccessMsg(`Demande de créateur ${action === 'approve' ? 'approuvée' : 'rejetée'} avec succès !`);
      fetchAdminData();
      onRefresh?.();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handlePostReq = async (postId: string, action: 'delete' | 'dismiss_report' | 'warn_user' | 'ban_user') => {
    try {
      const res = await fetch('/api/admin/post-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, action })
      });
      if (!res.ok) throw new Error("Échec de la modération");
      
      const resData = await res.json();
      setSuccessMsg(resData.message || 'Action administrative appliquée !');
      fetchAdminData();
      onRefresh?.();
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center">
        <div className="w-10 h-10 rounded-full border-4 border-red-500 border-t-transparent animate-spin mx-auto mb-3"></div>
        <p className="text-sm text-stone-500">Chargement de la console d'audit et modération...</p>
      </div>
    );
  }

  if (!adminData) {
    return (
      <div className="py-16 text-center text-red-500">
        <Lock className="w-12 h-12 mx-auto mb-2 text-red-400" />
        <h4 className="font-bold">Accès non autorisé</h4>
        <p className="text-xs mt-1">Seuls les comptes administrateurs officiels peuvent auditer l'Ummah.</p>
      </div>
    );
  }

  const { summary, creatorRequests, reportedPosts, users } = adminData;

  // Custom SVG line chart coordinates computation helper
  const points = summary.dailyGrowth;
  const maxVal = Math.max(...points.map(p => p.engagement), 100);
  const chartWidth = 500;
  const chartHeight = 150;

  // Compute SVG line points
  const linePointsString = points.map((p, index) => {
    const x = (index / (points.length - 1)) * chartWidth;
    const y = chartHeight - (p.engagement / maxVal) * chartHeight + 10;
    return `${x},${y}`;
  }).join(' ');

  const userLinePointsString = points.map((p, index) => {
    const x = (index / (points.length - 1)) * chartWidth;
    const y = chartHeight - (p.users / 10) * chartHeight + 10; // Max 10 users simulated scale
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex-1 flex flex-col h-full min-h-0 w-full overflow-hidden">
      {/* Fixed Page Header */}
      <div className="bg-[#FEFCF5] border-b border-[#1F7A5A]/10 py-2.5 px-4 md:py-4 md:px-6 shrink-0 z-10 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-extrabold text-red-800 flex items-center gap-1.5 md:gap-2">
            <ShieldAlert className="w-5 h-5 md:w-5.5 md:h-5.5 text-red-600" />
            Audit & Back-Office
          </h2>
          <p className="hidden md:block text-xs text-stone-500 mt-0.5">Contrôle de l'éthique communautaire, modération et suivi analytique de l'Ummah</p>
        </div>

        {/* Horizontal Tab switch buttons for both Mobile & Desktop */}
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 shrink-0 max-w-full scrollbar-none">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'overview' ? 'bg-red-700 text-white shadow-sm' : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
            }`}
          >
            Vue d'ensemble
          </button>
          <button
            onClick={() => setActiveTab('moderation')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all relative ${
              activeTab === 'moderation' ? 'bg-red-700 text-white shadow-sm' : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
            }`}
          >
            Signalements
            {reportedPosts.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-extrabold animate-pulse">
                {reportedPosts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('creators')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all relative ${
              activeTab === 'creators' ? 'bg-red-700 text-white shadow-sm' : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
            }`}
          >
            Créateurs
            {creatorRequests.filter(r => r.status === 'pending').length > 0 && (
              <span className="absolute -top-1.5 -right-1 bg-amber-500 text-white text-[9px] w-4 h-4 rounded-full flex items-center justify-center font-extrabold">
                {creatorRequests.filter(r => r.status === 'pending').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
              activeTab === 'users' ? 'bg-red-700 text-white shadow-sm' : 'bg-stone-100 hover:bg-stone-200 text-stone-600'
            }`}
          >
            Membres ({users.length})
          </button>
        </div>
      </div>

      {/* Scrollable Container */}
      <div className="flex-1 overflow-y-auto min-h-0 w-full">
        <div className="max-w-4xl mx-auto px-4 py-6 md:py-8 space-y-6">

      {/* Success alert toast inside Panel */}
      {successMsg && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs px-4 py-3 rounded-xl flex items-center space-x-2 animate-glow">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span className="font-semibold">{successMsg}</span>
        </div>
      )}

      {/* VIEW 1: Overview and Custom SVG Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Analytics KPI cards row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-blue-50 text-blue-600 border border-blue-100">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Membres totaux</span>
                <h4 className="text-xl font-extrabold text-[#1E3A5F]">{summary.totalUsers}</h4>
                <p className="text-[10px] text-emerald-600 font-semibold mt-0.5">✦ Croissance continue</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600 border border-emerald-100">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Rappels partagés</span>
                <h4 className="text-xl font-extrabold text-[#1E3A5F]">{summary.totalPosts}</h4>
                <p className="text-[10px] text-stone-500 mt-0.5">Savoir & spiritualité</p>
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-sm flex items-center space-x-4">
              <div className="p-3 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
                <TrendingUp className="w-6 h-6 text-[#D4AF37]" />
              </div>
              <div>
                <span className="text-[10px] text-stone-400 font-bold uppercase tracking-wider">Indice Engagement</span>
                <h4 className="text-xl font-extrabold text-[#1E3A5F]">{summary.totalEngagement}</h4>
                <p className="text-[10px] text-stone-500 mt-0.5">Likes + commentaires</p>
              </div>
            </div>
          </div>

          {/* Growth Interactive Line Chart container */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-[#1E3A5F] uppercase tracking-wider">Tendance d'engagement de l'Ummah</h3>
                <p className="text-[11px] text-stone-500">Volume quotidien des interactions spirituelles d’échange</p>
              </div>
              <div className="flex items-center space-x-3 text-[10px] font-bold">
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-[#1F7A5A] mr-1"></span> Engagement</span>
                <span className="flex items-center"><span className="w-2.5 h-2.5 rounded-full bg-blue-500 mr-1"></span> Inscriptions</span>
              </div>
            </div>

            {/* Premium Hand-drawn SVG graph */}
            <div className="relative pt-2">
              <svg 
                viewBox={`0 0 ${chartWidth} ${chartHeight + 20}`} 
                className="w-full h-auto overflow-visible"
              >
                {/* Horizontal Guide lines */}
                <line x1="0" y1="10" x2={chartWidth} y2="10" stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1={chartHeight / 2} x2={chartWidth} y2={chartHeight / 2} stroke="#f1f5f9" strokeWidth="1" />
                <line x1="0" y1={chartHeight + 10} x2={chartWidth} y2={chartHeight + 10} stroke="#e2e8f0" strokeWidth="1" />

                {/* Engagement Line */}
                <polyline
                  fill="none"
                  stroke="#1F7A5A"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={linePointsString}
                  className="drop-shadow-sm"
                />

                {/* User Inscriptions Line */}
                <polyline
                  fill="none"
                  stroke="#3b82f6"
                  strokeWidth="2.5"
                  strokeDasharray="4 4"
                  strokeLinecap="round"
                  points={userLinePointsString}
                />

                {/* Intersections Dots & Labels */}
                {points.map((p, idx) => {
                  const x = (idx / (points.length - 1)) * chartWidth;
                  const y = chartHeight - (p.engagement / maxVal) * chartHeight + 10;
                  return (
                    <g key={idx} className="group cursor-pointer">
                      <circle 
                        cx={x} 
                        cy={y} 
                        r="5" 
                        fill="#1F7A5A" 
                        stroke="#FEFCF5" 
                        strokeWidth="1.5" 
                        className="hover:r-7 transition-all"
                      />
                      <text 
                        x={x} 
                        y={chartHeight + 25} 
                        textAnchor="middle" 
                        className="text-[10px] font-bold text-stone-400 font-sans"
                      >
                        {p.date}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Categories bar distribution */}
          <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-[#1E3A5F] uppercase tracking-wider">Répartition thématique des sagesses</h3>
            
            <div className="space-y-3">
              {summary.categoryStats.length === 0 ? (
                <p className="text-xs text-stone-400 italic">Aucune statistique catégorielle thématique enregistrée.</p>
              ) : (
                summary.categoryStats.map((stat) => {
                  const total = summary.totalPosts || 1;
                  const percentage = Math.round((stat.count / total) * 100);
                  
                  return (
                    <div key={stat.name} className="space-y-1">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#1F2A3A]">{stat.name}</span>
                        <span className="text-stone-400">{stat.count} posts ({percentage}%)</span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-2">
                        <div 
                          className="bg-[#1F7A5A] h-full rounded-full transition-all duration-1000"
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: Content Moderation list */}
      {activeTab === 'moderation' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-red-900 flex items-center gap-2 border-b border-red-100 pb-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            Contenus Signalés par la Communauté
          </h3>

          {reportedPosts.length === 0 ? (
            <div className="text-center py-16 bg-stone-50 border border-stone-200 rounded-2xl p-6">
              <Check className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
              <h4 className="text-xs font-bold text-stone-600">Aucun signalement en attente</h4>
              <p className="text-[11px] text-stone-400 mt-0.5">La paix et l'harmonie règnent au sein de l'Ummah.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {reportedPosts.map((post) => (
                <div key={post.id} className="p-4 bg-white border border-red-200 rounded-xl space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <img src={post.authorAvatar} className="w-7 h-7 rounded-full object-cover" />
                      <span className="text-xs font-bold text-stone-800">{post.authorName}</span>
                    </div>
                    <span className="text-[10px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                      {post.reports.length} Signalement(s)
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 bg-stone-50 p-3 rounded-lg border italic font-serif">
                    "{post.content}"
                  </p>

                  {/* Administrative Action bars */}
                  <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-stone-100">
                    <button
                      onClick={() => handlePostReq(post.id, 'dismiss_report')}
                      className="px-2.5 py-1.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider transition-all"
                    >
                      Rejeter le signalement
                    </button>
                    <button
                      onClick={() => handlePostReq(post.id, 'delete')}
                      className="px-2.5 py-1.5 rounded bg-red-50 hover:bg-red-100 text-red-700 text-[10px] font-bold uppercase tracking-wider transition-all flex items-center space-x-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Retirer le contenu</span>
                    </button>
                    <button
                      onClick={() => handlePostReq(post.id, 'warn_user')}
                      className="px-2.5 py-1.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-700 text-[10px] font-bold uppercase tracking-wider transition-all flex items-center space-x-1"
                    >
                      <Bell className="w-3.5 h-3.5" />
                      <span>Avertir l'auteur</span>
                    </button>
                    <button
                      onClick={() => handlePostReq(post.id, 'ban_user')}
                      className="px-2.5 py-1.5 rounded bg-stone-100 hover:bg-stone-200 text-stone-700 text-[10px] font-bold uppercase tracking-wider transition-all flex items-center space-x-1"
                    >
                      <UserX className="w-3.5 h-3.5" />
                      <span>Suspendre l'auteur</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: Creator requests application list */}
      {activeTab === 'creators' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-red-900 border-b border-red-100 pb-2">
            Demandes de Statut Créateur (Manār Guide)
          </h3>

          {creatorRequests.length === 0 ? (
            <p className="text-xs text-stone-400 italic text-center py-6">Aucune demande de créateur formulée.</p>
          ) : (
            <div className="space-y-4">
              {creatorRequests.map((req) => (
                <div key={req.id} className="p-4 bg-white border border-stone-200 rounded-xl space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-stone-800">{req.userName}</h4>
                      <p className="text-[10px] text-stone-400">Déposée le {new Date(req.createdAt).toLocaleDateString('fr-FR')}</p>
                    </div>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase ${
                      req.status === 'approved' ? 'bg-emerald-50 text-emerald-600' :
                      req.status === 'rejected' ? 'bg-red-50 text-red-600' :
                      'bg-amber-50 text-amber-600 animate-pulse-light'
                    }`}>
                      Statut: {req.status === 'pending' ? 'À Auditer' : req.status}
                    </span>
                  </div>

                  <p className="text-xs text-stone-600 italic bg-stone-50 p-3 rounded-lg border font-serif">
                    "{req.userBio}"
                  </p>

                  {req.status === 'pending' && (
                    <div className="flex items-center space-x-2 pt-2 border-t border-stone-100">
                      <button
                        onClick={() => handleCreatorReq(req.id, 'approve')}
                        className="px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold uppercase tracking-wider transition-all"
                      >
                        Accepter & Promouvoir
                      </button>
                      <button
                        onClick={() => handleCreatorReq(req.id, 'reject')}
                        className="px-3 py-1.5 rounded border border-stone-200 hover:bg-stone-50 text-stone-500 text-[10px] font-bold uppercase tracking-wider transition-all"
                      >
                        Rejeter la demande
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* VIEW 4: User Directory */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-red-900 border-b border-red-100 pb-2">
            Répertoire Général de l'Ummah
          </h3>

          <div className="bg-white rounded-xl border overflow-hidden shadow-sm divide-y divide-stone-100">
            {users.map((u) => (
              <div key={u.id} className="p-3.5 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <img src={u.avatarUrl} className="w-8 h-8 rounded-full object-cover" />
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-stone-800">{u.name}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                        u.role === 'admin' ? 'bg-red-50 text-red-600' :
                        u.role === 'creator' ? 'bg-[#D4AF37]/15 text-[#D4AF37]' :
                        'bg-emerald-50 text-[#1F7A5A]'
                      }`}>
                        {u.role}
                      </span>
                    </div>
                    <p className="text-[10px] text-stone-400 mt-0.5">{u.email}</p>
                  </div>
                </div>

                <div className="text-right text-xs">
                  <span className="font-extrabold text-[#1F7A5A]">{u.points} B</span>
                  <p className="text-[9px] text-stone-400">Barakāt cumulées</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
