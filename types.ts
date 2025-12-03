
export interface User {
  uid: string;
  name: string;
  email: string;
  photoURL?: string;
  bio?: string;
  role: 'member' | 'leader';
  followers?: number;
  following?: number;
  postsCount?: number;
}

export interface Post {
  id: string;
  userId: string;
  user?: User;
  caption: string;
  mediaUrl?: string;
  mediaType: 'image' | 'video' | 'text';
  likesCount: number;
  commentsCount: number;
  createdAt: any; // Firebase Timestamp
  userLiked?: boolean;
}

export interface Story {
  id: string;
  userId: string;
  user?: User;
  imageUrl: string;
  createdAt: any;
  expiresAt: any;
}

export interface ChatMessage {
  id: string;
  text: string;
  senderId: string;
  createdAt: any;
  read: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  lastMessage?: string;
  lastMessageTime?: any;
  otherUser?: User; // Hydrated data for UI
}

export interface MapSearchResult {
  title: string;
  uri: string;
}

export interface GeminiResponse {
  text: string;
  audioData?: string; // Base64
  groundingLinks?: MapSearchResult[];
}

export interface FriendRequest {
  id: string;
  fromId: string;
  fromName: string;
  fromPhoto?: string;
  toId: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: any;
}

export interface FollowRelation {
  id: string;
  followerId: string;
  followingId: string;
  createdAt: any;
}

export interface Cell {
  id: string;
  name: string;
  description: string;
  locationLink: string;
  leaderName: string;
  createdAt: any;
}