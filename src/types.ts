/**
 * Types for CineParty - Watch Party Application
 */

export type UserRole = 'moderator' | 'spectator';

export interface User {
  id: string;
  userCode: string; // 7-digit unique identifier (e.g., "8472910")
  name: string;
  email: string;
  avatar: string;
  bio: string;
  role: UserRole;
  isOnline?: boolean;
}

export interface Friend {
  id: string;
  userCode: string;
  name: string;
  avatar: string;
  isOnline: boolean;
  addedAt: number;
}

export interface FriendRequest {
  id: string;
  senderId: string;
  senderCode: string;
  senderName: string;
  senderAvatar: string;
  timestamp: number;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  text?: string;
  roomInvite?: {
    roomId: string;
    roomTitle: string;
  };
  timestamp: number;
}

export type MediaType = 'youtube' | 'direct' | 'embed';

export interface ChatReaction {
  emoji: string;
  users: string[]; // user IDs
}

export interface ChatMessage {
  id: string;
  roomId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userRole: UserRole;
  text?: string;
  imageUrl?: string;
  timestamp: number;
  reactions?: Record<string, string[]>; // emoji -> array of userIds
  isSystem?: boolean;
}

export interface ConsensusVote {
  id: string;
  requesterId: string;
  requesterName: string;
  reason: string;
  agreedUserIds: string[];
  totalNeeded: number;
  active: boolean;
  timestamp: number;
}

export interface PlaylistItem {
  id: string;
  title: string;
  mediaUrl: string;
  mediaType: MediaType;
  addedBy: string;
  votes: number;
}

export interface FloatingReaction {
  id: string;
  emoji: string;
  senderName: string;
  xOffset: number; // 0-100 percentage
}

export interface WatchRoom {
  id: string;
  title: string;
  description: string;
  hostId: string;
  hostName: string;
  category: string;
  mediaUrl: string;
  mediaType: MediaType;
  isPlaying: boolean;
  currentTime: number;
  isChatLocked: boolean;
  mutedUserIds: string[];
  members: User[];
  consensusVote?: ConsensusVote | null;
  createdAt: number;
  isPrivate: boolean;
  maxCapacity: number;
  playlist?: PlaylistItem[];
}

export interface Group {
  id: string;
  name: string;
  description: string;
  avatar: string;
  membersCount: number;
  isPrivate: boolean;
  activeRoomId?: string;
}

export type WSMessageType =
  | 'INIT_STATE'
  | 'JOIN_ROOM'
  | 'LEAVE_ROOM'
  | 'USER_JOINED'
  | 'USER_LEFT'
  | 'SYNC_PLAY'
  | 'SYNC_PAUSE'
  | 'SYNC_SEEK'
  | 'SYNC_MEDIA'
  | 'CHAT_MESSAGE'
  | 'CHAT_REACTION'
  | 'FLOATING_REACTION'
  | 'PLAYLIST_UPDATE'
  | 'TOGGLE_LOCK_CHAT'
  | 'TOGGLE_MUTE_USER'
  | 'KICK_USER'
  | 'REQUEST_PAUSE_VOTE'
  | 'VOTE_PAUSE'
  | 'PAUSE_VOTE_UPDATED'
  | 'ROOM_UPDATED'
  | 'REQUEST_JOIN_PRIVATE_ROOM'
  | 'PRIVATE_JOIN_REQUEST'
  | 'RESPOND_JOIN_PRIVATE_ROOM'
  | 'JOIN_REQUEST_RESULT'
  | 'SEND_DIRECT_MESSAGE'
  | 'DIRECT_MESSAGE'
  | 'SEND_FRIEND_REQUEST'
  | 'FRIEND_REQUEST_RECEIVED'
  | 'RESPOND_FRIEND_REQUEST'
  | 'ERROR';

export interface WSMessage {
  type: WSMessageType;
  roomId?: string;
  userId?: string;
  payload?: any;
}
