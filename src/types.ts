export interface User {
  id: string;
  email: string;
  name: string;
  password?: string;
  role: 'user' | 'creator' | 'admin';
  bio: string;
  avatarUrl: string;
  points: number; // Barakāt points
  badges: string[];
  isBanned?: boolean;
  isWarned?: boolean;
  interests: string[];
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  createdAt: string;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: 'user' | 'creator' | 'admin';
  content: string;
  imageUrl?: string;
  videoUrl?: string;
  likes: string[]; // User IDs who liked the post
  reports: string[]; // User IDs who reported the post
  comments: Comment[];
  category: string; // e.g. "Méditation", "Hadith", "Rappel", "Savoir"
  pointsReward: number; // Barakāt rewards
  createdAt: string;
  isValidated: boolean; // Validation flag (Admin can toggle)
}

export interface CreatorRequest {
  id: string;
  userId: string;
  userName: string;
  userBio: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface MajlisMessage {
  id: string;
  channelId: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  text: string;
  createdAt: string;
}

export interface MajlisChannel {
  id: string;
  name: string;
  description: string;
  category: 'spiritualité' | 'coran' | 'entraide' | 'jeunesse';
  messages: MajlisMessage[];
}

export interface AppNotification {
  id: string;
  type: 'like' | 'comment' | 'badge' | 'system' | 'creator_approved' | 'spirit_reminder';
  text: string;
  relatedPostId?: string;
  pointsAwarded?: number;
  isRead: boolean;
  createdAt: string;
}

export interface AnalyticsSummary {
  totalUsers: number;
  totalPosts: number;
  totalEngagement: number; // Total likes + comments
  dailyGrowth: { date: string; users: number; engagement: number }[];
  categoryStats: { name: string; count: number }[];
}
