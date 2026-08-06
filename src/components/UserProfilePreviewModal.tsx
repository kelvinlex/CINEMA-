import React from 'react';
import { X, UserPlus, MessageSquare, Film, Check, ShieldCheck, Sparkles, UserCheck } from 'lucide-react';
import { Friend, User } from '../types';

interface UserProfilePreviewModalProps {
  user: Omit<Friend, 'addedAt'> | null;
  isOpen: boolean;
  onClose: () => void;
  isFriend: boolean;
  currentUser: User;
  activeRoomId: string | null;
  activeRoomTitle?: string;
  onAddFriend: (user: Omit<Friend, 'addedAt'>) => void;
  onOpenChat: (user: Omit<Friend, 'addedAt'>) => void;
  onInviteToRoom?: (user: Omit<Friend, 'addedAt'>) => void;
}

export const UserProfilePreviewModal: React.FC<UserProfilePreviewModalProps> = ({
  user,
  isOpen,
  onClose,
  isFriend,
  currentUser,
  activeRoomId,
  activeRoomTitle,
  onAddFriend,
  onOpenChat,
  onInviteToRoom
}) => {
  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-sm bg-[#121217] border border-red-900/60 rounded-3xl p-6 shadow-2xl text-white overflow-hidden text-center">
        
        {/* Top Decorative Banner */}
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-r from-red-950 via-red-900 to-black border-b border-red-900/40" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-10 p-2 rounded-full bg-black/50 text-neutral-400 hover:text-white hover:bg-black/80 transition-all border border-neutral-800"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Avatar with Glow Ring */}
        <div className="relative z-10 mt-6 mb-3 inline-block">
          <div className="relative w-24 h-24 mx-auto rounded-full p-1 bg-gradient-to-tr from-red-800 via-red-600 to-amber-500 shadow-xl shadow-red-950/80">
            <img
              src={user.avatar}
              alt={user.name}
              className="w-full h-full rounded-full object-cover border-2 border-[#121217]"
            />
          </div>
          <span
            className={`absolute bottom-1 right-1 w-4 h-4 rounded-full border-2 border-[#121217] ${
              user.isOnline ? 'bg-green-500 shadow-md shadow-green-950' : 'bg-neutral-500'
            }`}
            title={user.isOnline ? 'Online agora' : 'Offline'}
          />
        </div>

        {/* User Info */}
        <div className="relative z-10 space-y-1">
          <div className="flex items-center justify-center space-x-1.5">
            <h3 className="text-lg font-extrabold text-white">{user.name}</h3>
            <ShieldCheck className="w-4 h-4 text-red-500" />
          </div>

          {/* User 7-digit code badge */}
          <div className="inline-flex items-center space-x-1 bg-neutral-900 border border-neutral-800 px-3 py-0.5 rounded-full text-xs font-mono text-red-400">
            <span className="text-neutral-500 text-[10px]">ID:</span>
            <span className="font-bold">{user.userCode}</span>
          </div>

          <p className="text-xs text-neutral-400 pt-1 px-2 line-clamp-2">
            Cinéfilo ativo na comunidade CineParty • {user.isOnline ? 'Pronto para assistir' : 'Ausente no momento'}
          </p>
        </div>

        {/* Action Buttons Stack */}
        <div className="relative z-10 mt-6 space-y-2.5">
          {!isFriend ? (
            <button
              onClick={() => {
                onAddFriend(user);
              }}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-bold text-xs rounded-2xl shadow-lg shadow-red-950/80 transition-all active:scale-95"
            >
              <UserPlus className="w-4 h-4" />
              <span>Adicionar aos Amigos</span>
            </button>
          ) : (
            <div className="flex items-center justify-center space-x-1 text-xs text-green-400 font-semibold bg-green-950/60 border border-green-800/60 py-2 rounded-xl">
              <UserCheck className="w-4 h-4" />
              <span>Vocês já são amigos</span>
            </div>
          )}

          {/* Open Fullscreen Chat Button */}
          <button
            onClick={() => {
              onOpenChat(user);
              onClose();
            }}
            className="w-full flex items-center justify-center space-x-2 py-3 px-4 bg-neutral-900 hover:bg-neutral-800 text-white font-bold text-xs rounded-2xl border border-neutral-800 transition-all hover:border-red-900/60"
          >
            <MessageSquare className="w-4 h-4 text-red-500" />
            <span>Abrir Bate-Papo Privado</span>
          </button>

          {/* Invite to Current Room if active */}
          {activeRoomId && activeRoomTitle && onInviteToRoom && (
            <button
              onClick={() => {
                onInviteToRoom(user);
                onClose();
              }}
              className="w-full flex items-center justify-center space-x-2 py-2.5 px-4 bg-red-950/80 hover:bg-red-900 text-red-300 font-semibold text-xs rounded-2xl border border-red-800/80 transition-all"
            >
              <Film className="w-4 h-4 text-red-500" />
              <span>Convidar para Sala: {activeRoomTitle}</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
