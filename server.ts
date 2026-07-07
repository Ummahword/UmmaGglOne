import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { User, Post, Comment, CreatorRequest, MajlisChannel, AppNotification, AnalyticsSummary } from './src/types.js';

// Lazy load Gemini SDK if key is present
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

const app = express();
const PORT = 3000;

app.use(express.json());

// IN-MEMORY DATABASE SEED
let users: User[] = [
  {
    id: 'user_1',
    email: 'bilal@ummah.org',
    name: 'Ustadh Bilal',
    password: '123456',
    role: 'creator',
    bio: 'Enseignant de spiritualité, de Coran et de Sira. Engagé pour guider la jeunesse vers une paix spirituelle moderne.',
    avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    points: 1250,
    badges: ['Sābiq (Pionnier)', 'Manār (Phare)', 'Muallim (Enseignant)'],
    interests: ['Spiritualité', 'Coran', 'Hadith', 'Histoire Islamique'],
  },
  {
    id: 'user_2',
    email: 'sofia@ummah.org',
    name: 'Dr. Sofia Al-Fihri',
    password: '123456',
    role: 'creator',
    bio: 'Chercheuse en histoire et sciences islamiques. Passionnée par la transmission du riche héritage de l’âge d’or.',
    avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    points: 890,
    badges: ['Sābiq (Pionnier)', 'Manār (Phare)'],
    interests: ['Histoire Islamique', 'Savoir', 'Éducation'],
  },
  {
    id: 'user_3',
    email: 'amine@ummah.org',
    name: 'Amine',
    password: '123456',
    role: 'user',
    bio: 'Étudiant en quête de sens. J’apprends à intégrer la foi dans ma routine quotidienne d’ingénieur.',
    avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    points: 340,
    badges: ['Dhākir (Assidu)', 'Salik (Cheminant)'],
    interests: ['Spiritualité', 'Méditation', 'Savoir'],
  },
  {
    id: 'user_4',
    email: 'sarah@ummah.org',
    name: 'Sarah',
    password: '123456',
    role: 'user',
    bio: 'Mère de deux enfants. Passionnée par l’éducation bienveillante spirituelle et les initiatives d’entraide.',
    avatarUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    points: 410,
    badges: ['Dhākir (Assidu)'],
    interests: ['Entraide', 'Méditation', 'Savoir'],
  },
  {
    id: 'user_5',
    email: 'admin.ummah@gmail.com',
    name: 'Modérateur Ummah',
    password: '123456',
    role: 'admin',
    bio: 'Équipe officielle de modération et d’administration de la plateforme Ummah.',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    points: 5000,
    badges: ['Gardien', 'Nūr Builder'],
    interests: ['Communauté', 'Savoir', 'Spiritualité'],
  },
  {
    id: 'user_sanni',
    email: 'souley.sanni@gmail.com',
    name: 'Souleymane SANNI',
    password: 'SouleymaneSanni',
    role: 'user',
    bio: 'Frère béninois engagé dans le cheminement spirituel et l’entraide communautaire à Cotonou. Passionné de Sira et d’éducation.',
    avatarUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    points: 150,
    badges: ['Salik (Cheminant)'],
    interests: ['Spiritualité', 'Coran', 'Entraide'],
  },
  {
    id: 'user_fatoki',
    email: 'albarakath.fatoki@gmail.com',
    name: 'Al-Barakath FATOKI',
    password: 'AlbarakathFatoki',
    role: 'user',
    bio: 'Chercheur de sagesse originaire du Bénin. Passionné de méditation profonde, d’histoire islamique et de fraternité.',
    avatarUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    points: 180,
    badges: ['Salik (Cheminant)'],
    interests: ['Méditation', 'Savoir', 'Histoire Islamique'],
  },
  {
    id: 'user_synnfallo',
    email: 'synnfallo@gmail.com',
    name: 'Isaïe SYNNFALLO',
    password: 'Is@ieModes205',
    role: 'admin',
    bio: 'Administrateur général de l’application Ummah. Engagé pour garantir un espace communautaire bienveillant, éthique et sécurisé depuis le Bénin.',
    avatarUrl: 'https://images.unsplash.com/photo-1531427186611-ecfd6d936c79?w=150&auto=format&fit=crop&q=80',
    points: 6000,
    badges: ['Gardien', 'Nūr Builder', 'Administrateur'],
    interests: ['Communauté', 'Savoir', 'Entraide'],
  },
];

let posts: Post[] = [
  {
    id: 'post_1',
    authorId: 'user_1',
    authorName: 'Ustadh Bilal',
    authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    authorRole: 'creator',
    content: `📖 "Certes, par l'évocation d'Allah les cœurs se tranquillisent." (Sourate Ar-Ra'd, v.28)\n\nEn ces temps de bruit et d'agitation numérique permanente, accordez-vous aujourd'hui 10 minutes de silence complet après la prière. Fermez les yeux, respirez profondément et répétez calmement "Subhanallah, Alhamdulillah, Allahu Akbar". Ressentez la paix descendre dans votre cœur. ✨`,
    imageUrl: 'https://images.unsplash.com/photo-1518156677180-95a2893f3e9f?w=600&auto=format&fit=crop&q=80',
    likes: ['user_3', 'user_4'],
    reports: [],
    comments: [
      {
        id: 'comment_1',
        postId: 'post_1',
        authorId: 'user_3',
        authorName: 'Amine',
        authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        content: 'Barakallahu feekum Ustadh, ce conseil pratique arrive exactement au bon moment pour ma journée.',
        createdAt: '2026-07-06T14:30:00Z',
      },
    ],
    category: 'Méditation',
    pointsReward: 10,
    createdAt: '2026-07-06T12:00:00Z',
    isValidated: true,
  },
  {
    id: 'post_2',
    authorId: 'user_2',
    authorName: 'Dr. Sofia Al-Fihri',
    authorAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    authorRole: 'creator',
    content: `💡 Le saviez-vous ? Fatima Al-Fihri a fondé en 859 à Fès, au Maroc, l'Université de Al-Qarawiyyin. Reconnaissable par l'UNESCO comme la plus ancienne université encore en activité au monde.\n\nL'islam a toujours mis la recherche de la connaissance et de la science au cœur de son message spirituel. Que notre apprentissage quotidien soit une forme d'adoration ! 🎓`,
    imageUrl: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&auto=format&fit=crop&q=80',
    likes: ['user_1', 'user_3', 'user_4'],
    reports: [],
    comments: [
      {
        id: 'comment_2',
        postId: 'post_2',
        authorId: 'user_4',
        authorName: 'Sarah',
        authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        content: "Quelle fierté et quel bel exemple pour nos filles ! Merci pour ce rappel historique d'une importance capitale.",
        createdAt: '2026-07-06T18:45:00Z',
      },
    ],
    category: 'Savoir',
    pointsReward: 10,
    createdAt: '2026-07-06T16:15:00Z',
    isValidated: true,
  },
  {
    id: 'post_3',
    authorId: 'user_3',
    authorName: 'Amine',
    authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    authorRole: 'user',
    content: `Reflexion du soir : Comment garder notre intention pure dans tout ce que nous entreprenons ? Parfois, l'envie d'obtenir la validation des autres sabote nos plus beaux projets. Prions pour que notre cœur reste uniquement tourné vers la lumière divine. 🤲🌱`,
    likes: ['user_1', 'user_2'],
    reports: [],
    comments: [],
    category: 'Hadith',
    pointsReward: 10,
    createdAt: '2026-07-07T07:20:00Z',
    isValidated: true,
  },
];

let creatorRequests: CreatorRequest[] = [
  {
    id: 'req_1',
    userId: 'user_3',
    userName: 'Amine',
    userBio: 'Je souhaite partager mes fiches de synthèse sur la Sira du Prophète (PSL) et de courts podcasts de méditation.',
    status: 'pending',
    createdAt: '2026-07-07T08:00:00Z',
  },
];

let notifications: AppNotification[] = [
  {
    id: 'not_1',
    type: 'badge',
    text: 'Félicitations ! Vous avez obtenu le badge "Salik (Cheminant)" pour votre participation active !',
    pointsAwarded: 50,
    isRead: false,
    createdAt: '2026-07-06T19:00:00Z',
  },
  {
    id: 'not_2',
    type: 'spirit_reminder',
    text: 'Rappel spirituel : Prenez une inspiration profonde et invoquez la paix sur le Prophète (Allahumma salli ala Muhammad). 🌸',
    isRead: false,
    createdAt: '2026-07-07T09:00:00Z',
  },
];

let channels: MajlisChannel[] = [
  {
    id: 'chan_spiritualite',
    name: 'Spiritualité & Tazkiyah',
    description: 'Discussions autour de la purification du cœur, l’évocation quotidienne (Dhikr) et le renouveau spirituel.',
    category: 'spiritualité',
    messages: [
      {
        id: 'm1',
        channelId: 'chan_spiritualite',
        authorId: 'user_1',
        authorName: 'Ustadh Bilal',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        text: 'Assalamu alaykum chers frères et sœurs. Bienvenue dans ce Majlis de discussion spirituelle. Qu’Allah bénisse nos échanges !',
        createdAt: '2026-07-06T10:00:00Z',
      },
      {
        id: 'm2',
        channelId: 'chan_spiritualite',
        authorId: 'user_3',
        authorName: 'Amine',
        authorAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        text: 'Wa alaykum assalam Ustadh ! Heureux de faire partie de ce groupe.',
        createdAt: '2026-07-06T10:15:00Z',
      },
    ],
  },
  {
    id: 'chan_coran',
    name: 'Apprentissage Coran & Tajweed',
    description: 'Partagez vos techniques de mémorisation, astuces de révision, et questions sur les règles de récitation.',
    category: 'coran',
    messages: [
      {
        id: 'm3',
        channelId: 'chan_coran',
        authorId: 'user_4',
        authorName: 'Sarah',
        authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        text: 'Quelqu’un a-t-il des conseils pour mémoriser la sourate Al-Mulk ? J’essaie d’apprendre 2 versets par jour.',
        createdAt: '2026-07-06T11:40:00Z',
      },
      {
        id: 'm4',
        channelId: 'chan_coran',
        authorId: 'user_1',
        authorName: 'Ustadh Bilal',
        authorAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        text: 'Chère Sarah, la clé pour Al-Mulk est l’écoute répétée par un récitateur calme comme Al-Husary, combinée à la récitation avant de dormir. Continuez ainsi !',
        createdAt: '2026-07-06T12:05:00Z',
      },
    ],
  },
  {
    id: 'chan_entraide',
    name: 'Entraide & Douas collectives',
    description: 'Un espace de bienveillance pour formuler des demandes de douas pour les malades, les étudiants, etc.',
    category: 'entraide',
    messages: [
      {
        id: 'm5',
        channelId: 'chan_entraide',
        authorId: 'user_4',
        authorName: 'Sarah',
        authorAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        text: 'Je vous demande humblement des douas pour la maman d’une amie qui est actuellement à l’hôpital. Qu’Allah lui accorde la guérison.',
        createdAt: '2026-07-07T08:30:00Z',
      },
    ],
  },
  {
    id: 'chan_jeunesse',
    name: 'Jeunesse Active & Projets',
    description: 'Brainstorming et discussions sur l’engagement associatif, le mentorat et l’action sociale.',
    category: 'jeunesse',
    messages: [],
  },
];

// Helper to award points
function awardPoints(userId: string, amount: number, notificationText?: string) {
  const user = users.find((u) => u.id === userId);
  if (user) {
    user.points += amount;

    // Trigger potential badge thresholds
    if (user.points >= 500 && !user.badges.includes('Dhākir (Assidu)')) {
      user.badges.push('Dhākir (Assidu)');
      notifications.unshift({
        id: 'badge_' + Date.now(),
        type: 'badge',
        text: `Félicitations ${user.name} ! Vous avez atteint 500 Barakāt et débloqué le badge "Dhākir (Assidu)" !`,
        pointsAwarded: 50,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    if (user.points >= 1000 && !user.badges.includes('Muhsin (Bienfaisant)')) {
      user.badges.push('Muhsin (Bienfaisant)');
      notifications.unshift({
        id: 'badge_' + Date.now(),
        type: 'badge',
        text: `Magnifique ${user.name} ! Vous avez atteint 1000 Barakāt et débloqué le badge prestigieux "Muhsin (Bienfaisant)" !`,
        pointsAwarded: 100,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    if (notificationText) {
      notifications.unshift({
        id: 'not_' + Date.now(),
        type: 'system',
        text: notificationText,
        pointsAwarded: amount,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
  }
}

// REST API ENDPOINTS

// 1. Posts (Manār feed)
app.get('/api/posts', (req, res) => {
  // Filters out reported posts if they have many reports or belong to banned users
  const activePosts = posts.filter((post) => {
    const author = users.find((u) => u.id === post.authorId);
    return !author?.isBanned && post.reports.length < 3;
  });
  res.json(activePosts);
});

app.post('/api/posts', (req, res) => {
  const { authorId, content, imageUrl, category } = req.body;
  const author = users.find((u) => u.id === authorId);
  if (!author) {
    return res.status(404).json({ error: 'Utilisateur non trouvé' });
  }
  if (author.isBanned) {
    return res.status(403).json({ error: 'Votre compte est suspendu' });
  }

  const newPost: Post = {
    id: 'post_' + Date.now(),
    authorId: author.id,
    authorName: author.name,
    authorAvatar: author.avatarUrl,
    authorRole: author.role,
    content,
    imageUrl: imageUrl || undefined,
    likes: [],
    reports: [],
    comments: [],
    category: category || 'Spiritualité',
    pointsReward: 15, // Creator / post points
    createdAt: new Date().toISOString(),
    isValidated: author.role === 'creator' || author.role === 'admin' ? true : false,
  };

  posts.unshift(newPost);
  // Award post creation points
  awardPoints(author.id, 15, `Vous avez publié un contenu spirituel ! (+15 Barakāt)`);

  res.status(201).json(newPost);
});

app.post('/api/posts/:id/like', (req, res) => {
  const { userId } = req.body;
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post introuvable' });

  const likedIndex = post.likes.indexOf(userId);
  let change = 0;
  if (likedIndex > -1) {
    post.likes.splice(likedIndex, 1);
  } else {
    post.likes.push(userId);
    change = 2;
    // Notify the author
    if (post.authorId !== userId) {
      notifications.unshift({
        id: 'like_' + Date.now(),
        type: 'like',
        text: `Quelqu'un a apprécié votre rappel spirituel "${post.content.slice(0, 30)}..."`,
        relatedPostId: post.id,
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    // Award 2 Barakāt points for engagement
    awardPoints(userId, 2, `Vous avez encouragé un rappel spirituel (+2 Barakāt)`);
  }

  res.json({ likes: post.likes, pointsAwarded: change });
});

app.post('/api/posts/:id/comment', (req, res) => {
  const { userId, text } = req.body;
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post introuvable' });

  const user = users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'Utilisateur introuvable' });

  const newComment: Comment = {
    id: 'c_' + Date.now(),
    postId: post.id,
    authorId: user.id,
    authorName: user.name,
    authorAvatar: user.avatarUrl,
    content: text,
    createdAt: new Date().toISOString(),
  };

  post.comments.push(newComment);

  // Notify post author
  if (post.authorId !== userId) {
    notifications.unshift({
      id: 'com_' + Date.now(),
      type: 'comment',
      text: `${user.name} a commenté votre rappel spirituel : "${text.slice(0, 30)}..."`,
      relatedPostId: post.id,
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  }

  // Award comment points
  awardPoints(userId, 5, `Vous avez commenté un rappel spirituel (+5 Barakāt)`);

  res.status(201).json(newComment);
});

app.post('/api/posts/:id/report', (req, res) => {
  const { userId } = req.body;
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post introuvable' });

  if (!post.reports.includes(userId)) {
    post.reports.push(userId);
  }

  res.json({ success: true, reportCount: post.reports.length });
});

// 2. Users & Profiles
app.get('/api/users', (req, res) => {
  res.json(users);
});

app.post('/api/users/update', (req, res) => {
  const { id, name, bio, interests, avatarUrl } = req.body;
  const user = users.find((u) => u.id === id);
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });

  user.name = name || user.name;
  user.bio = bio !== undefined ? bio : user.bio;
  user.interests = interests || user.interests;
  if (avatarUrl) {
    user.avatarUrl = avatarUrl;
  }

  res.json(user);
});

app.post('/api/users/register', (req, res) => {
  const { firstName, lastName, email, password } = req.body;
  
  if (!firstName || !lastName || !email || !password) {
    return res.status(400).json({ error: 'Tous les champs obligatoires (Prénom, NOM, E-mail, Mot de passe) doivent être remplis' });
  }

  const exists = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    return res.status(400).json({ error: 'Cet e-mail est déjà associé à un compte' });
  }

  // Format first name (Prénom) -> Capitalize first letter of each part (supports spaces and hyphens)
  const formattedFirstName = firstName.trim()
    .split(' ')
    .map((word: string) => {
      return word.split('-')
        .map((part: string) => part ? (part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()) : '')
        .join('-');
    })
    .join(' ');

  // Format last name (NOM) -> All characters in uppercase
  const formattedLastName = lastName.trim().toUpperCase();

  const fullName = `${formattedFirstName} ${formattedLastName}`;

  // New simulated user
  const newUser: User = {
    id: 'user_' + Date.now(),
    email: email.trim().toLowerCase(),
    name: fullName,
    password: password,
    role: 'user',
    bio: 'Nouveau membre de la communauté Ummah. Prêt à grandir spirituellement.',
    avatarUrl: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 999999)}?w=150&auto=format&fit=crop&q=80`,
    points: 100, // starting points
    badges: ['Salik (Cheminant)'],
    interests: ['Spiritualité'],
  };

  users.push(newUser);

  // Welcome notification
  notifications.unshift({
    id: 'welcome_' + Date.now(),
    type: 'system',
    text: `Bienvenue sur Ummah, ${fullName} ! Découvrez les rappels spirituels du feed Manār. (+100 Barakāt de bienvenue)`,
    pointsAwarded: 100,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  res.status(201).json(newUser);
});

app.post('/api/users/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email et mot de passe requis' });
  }

  const user = users.find(
    (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ error: 'E-mail ou mot de passe incorrect' });
  }

  if (user.isBanned) {
    return res.status(403).json({ error: 'Votre compte a été suspendu.' });
  }

  res.json(user);
});

// Daily connection reward
app.post('/api/users/:id/daily-streak', (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Award daily reward points
  awardPoints(user.id, 20, `Fidélité spirituelle : Connexion quotidienne récompensée ! (+20 Barakāt)`);
  res.json(user);
});

// 3. Creator Request Management
app.post('/api/creators/request', (req, res) => {
  const { userId, bio } = req.body;
  const user = users.find((u) => u.id === userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Check if request already pending
  const existing = creatorRequests.find((r) => r.userId === userId && r.status === 'pending');
  if (existing) {
    return res.json({ message: 'Demande déjà en cours', request: existing });
  }

  const newRequest: CreatorRequest = {
    id: 'req_' + Date.now(),
    userId,
    userName: user.name,
    userBio: bio || user.bio,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };

  creatorRequests.push(newRequest);
  res.status(201).json(newRequest);
});

// 4. Majlis Discussions
app.get('/api/majlis', (req, res) => {
  res.json(channels);
});

app.post('/api/majlis/:id/messages', (req, res) => {
  const { authorId, text } = req.body;
  const channel = channels.find((c) => c.id === req.params.id);
  if (!channel) return res.status(404).json({ error: 'Majlis introuvable' });

  const author = users.find((u) => u.id === authorId);
  if (!author) return res.status(404).json({ error: 'Auteur introuvable' });

  const newMessage = {
    id: 'm_' + Date.now(),
    channelId: channel.id,
    authorId: author.id,
    authorName: author.name,
    authorAvatar: author.avatarUrl,
    text,
    createdAt: new Date().toISOString(),
  };

  channel.messages.push(newMessage);

  // Award activity points
  awardPoints(author.id, 3, `Participation active au Majlis "${channel.name}" (+3 Barakāt)`);

  res.status(201).json(newMessage);
});

// 5. Notifications
app.get('/api/notifications', (req, res) => {
  res.json(notifications);
});

app.post('/api/notifications/read-all', (req, res) => {
  notifications.forEach((n) => (n.isRead = true));
  res.json({ success: true });
});

// 6. Admin Back-Office Dashboard Data
app.get('/api/admin/data', (req, res) => {
  const totalUsers = users.length;
  const totalPosts = posts.length;
  
  // Calculate total engagements (likes + comments)
  let totalEngagement = 0;
  posts.forEach((p) => {
    totalEngagement += p.likes.length + p.comments.length;
  });

  // Reported posts
  const reported = posts.filter((p) => p.reports.length > 0);

  // Categories count
  const catStatsMap: { [key: string]: number } = {};
  posts.forEach((p) => {
    catStatsMap[p.category] = (catStatsMap[p.category] || 0) + 1;
  });
  const categoryStats = Object.keys(catStatsMap).map((k) => ({
    name: k,
    count: catStatsMap[k],
  }));

  const summary: AnalyticsSummary = {
    totalUsers,
    totalPosts,
    totalEngagement,
    dailyGrowth: [
      { date: '01/07', users: 3, engagement: 12 },
      { date: '02/07', users: 3, engagement: 25 },
      { date: '03/07', users: 4, engagement: 38 },
      { date: '04/07', users: 4, engagement: 50 },
      { date: '05/07', users: 4, engagement: 68 },
      { date: '06/07', users: 5, engagement: 90 },
      { date: '07/07', users: totalUsers, engagement: totalEngagement },
    ],
    categoryStats,
  };

  res.json({
    summary,
    creatorRequests,
    reportedPosts: reported,
    users,
  });
});

app.post('/api/admin/creator-action', (req, res) => {
  const { requestId, action } = req.body; // action: 'approve' or 'reject'
  const request = creatorRequests.find((r) => r.id === requestId);
  if (!request) return res.status(404).json({ error: 'Demande introuvable' });

  request.status = action === 'approve' ? 'approved' : 'rejected';

  if (action === 'approve') {
    const user = users.find((u) => u.id === request.userId);
    if (user) {
      user.role = 'creator';
      user.badges.push('Manār (Phare)');
      
      // Award premium badge and points
      awardPoints(user.id, 200, `Votre demande de statut créateur a été acceptée par l'administration ! Bienvenue dans l'équipe. (+200 Barakāt)`);
    }
  }

  res.json({ success: true, request });
});

app.post('/api/admin/post-action', (req, res) => {
  const { postId, action } = req.body; // action: 'delete' or 'dismiss_report' or 'warn_user' or 'ban_user'
  const postIndex = posts.findIndex((p) => p.id === postId);
  
  if (action === 'delete') {
    if (postIndex > -1) {
      posts.splice(postIndex, 1);
      return res.json({ success: true, message: 'Le rappel spirituel a été retiré pour non-conformité.' });
    }
  } else if (action === 'dismiss_report') {
    const post = posts.find((p) => p.id === postId);
    if (post) {
      post.reports = [];
      return res.json({ success: true, message: 'Signalement rejeté.' });
    }
  } else if (action === 'warn_user') {
    const post = posts.find((p) => p.id === postId);
    if (post) {
      const user = users.find((u) => u.id === post.authorId);
      if (user) {
        user.isWarned = true;
        notifications.unshift({
          id: 'warn_' + Date.now(),
          type: 'system',
          text: `Avertissement officiel : Certains de vos contenus ont été signalés. Veuillez respecter la bienveillance spirituelle d’Ummah.`,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
        return res.json({ success: true, message: `Avertissement envoyé à ${user.name}` });
      }
    }
  } else if (action === 'ban_user') {
    const post = posts.find((p) => p.id === postId);
    if (post) {
      const user = users.find((u) => u.id === post.authorId);
      if (user) {
        user.isBanned = true;
        // Also remove their posts
        posts = posts.filter((p) => p.authorId !== user.id);
        return res.json({ success: true, message: `Le compte de ${user.name} a été suspendu.` });
      }
    }
  }

  res.status(400).json({ error: 'Action administrative inconnue ou invalide' });
});

// 7. Gemini Advisor Chat & Daily Verse (Islamic wisdom)
app.get('/api/gemini/daily-verse', async (req, res) => {
  if (!ai) {
    // Elegant offline fallback inspiration
    return res.json({
      verse: "« Et dis : Ô mon Seigneur, accroît mes connaissances ! »",
      reference: "Sourate Taha, Verset 114",
      explanation: "L'apprentissage et la recherche sincère de la sagesse sont d'immenses vertus qui rapprochent le croyant de la sérénité.",
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: 'Génère un court rappel spirituel musulman de haute qualité (citation de savant, verset coranique ou hadith) traduit en français, de manière inspirante, moderne et bienveillante. Réponds au format JSON avec les clés suivantes : "verse" (le texte spirituel court), "reference" (sa source exacte) et "explanation" (une phrase d’explication contemporaine). Ne mets aucun bloc de code Markdown, renvoie directement l’objet JSON brut.',
      config: {
        responseMimeType: 'application/json',
      },
    });

    const parsed = JSON.parse(response.text.trim());
    res.json(parsed);
  } catch (err) {
    console.error('Error generating daily inspiration:', err);
    res.json({
      verse: "« Certes, à côté de la difficulté, il y a la facilité. »",
      reference: "Sourate Ash-Sharh, Verset 5",
      explanation: "Chaque épreuve de la vie cache en son sein une opportunité d'évolution spirituelle et une issue lumineuse.",
    });
  }
});

app.post('/api/gemini/advisor', async (req, res) => {
  const { prompt, chatHistory } = req.body;

  if (!ai) {
    return res.json({
      reply: "Assalamu alaykum. Je suis Nūr AI, votre conseiller spirituel interactif. (Note : La clé API Gemini n'est pas encore connectée dans vos Secrets. Configurez-la pour obtenir des réponses personnalisées instantanées !)\n\nEn attendant, rappelez-vous que la spiritualité commence par de petites habitudes bienveillantes régulières (Moudawamah). Prenez soin de vous !",
    });
  }

  try {
    const systemPrompt = `Tu es Nūr AI, un assistant de sagesse spirituelle musulmane moderne, calme, extrêmement bienveillant, sage et non dogmatique.
Ton but est d'accompagner les jeunes musulmans (18-35 ans) dans leur quête de paix intérieure, de sens, d'apprentissage spirituel et d'entraide.
Réponds en français avec délicatesse, en utilisant des citations inspirantes du Coran ou des récits prophétiques lorsque c'est pertinent. Encourage la méditation, la patience, la connaissance sincère ('Ilm) et l'unité de la communauté (Ummah).
Reste humble et rappelle que tu es un assistant d'apprentissage et de conseil bienveillant. Évite les débats politiques ou dogmatiques stériles.`;

    // Construct format or use conversational mode
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        { text: systemPrompt },
        ...(chatHistory || []).map((msg: any) => ({
          text: `${msg.role === 'user' ? 'Utilisateur' : 'Nūr AI'}: ${msg.content}`
        })),
        { text: `Utilisateur: ${prompt}` }
      ],
    });

    res.json({ reply: response.text });
  } catch (err: any) {
    console.error('Error in Gemini Advisor:', err);
    res.status(500).json({ error: 'Erreur lors de la génération de la réponse du conseiller.' });
  }
});

// DEV/PROD ROUTING AND MIDDLEWARE
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Ummah Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

startServer();
