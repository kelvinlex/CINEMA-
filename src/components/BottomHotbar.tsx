import React from 'react';
import { Home, Users, User as UserIcon } from 'lucide-react';
import { User, Friend } from '../types';

interface BottomHotbarProps {
  currentUser: User | null;
  friends: Friend[];
  pendingRequestsCount?: number;
  activeTab: 'home' | 'friends' | 'profile';
  onNavigateHome: () => void;
  onOpenFriends: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
}

export const BottomHotbar: React.FC<BottomHotbarProps> = ({
  currentUser,
  friends,
  pendingRequestsCount = 0,
  activeTab,
  onNavigateHome,
  onOpenFriends,
  onOpenProfile,
  onOpenAuth
}) => {
  const onlineFriendsCount = friends.filter((f) => f.isOnline).length;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B0B0E]/95 backdrop-blur-xl border-t border-red-950/70 py-2.5 px-6 shadow-[0_-10px_25px_rgba(0,0,0,0.8)]">
      <div className="max-w-md mx-auto flex items-center justify-around">
        
        {/* 1. Inicial (Home) */}
        <button
          onClick={onNavigateHome}
          className={`flex flex-col items-center justify-center space-y-1 py-1 px-4 rounded-2xl transition-all duration-200 active:scale-95 ${
            activeTab === 'home'
              ? 'text-red-500 font-extrabold'
              : 'text-neutral-400 hover:text-white font-semibold'
          }`}
        >
          <div className={`p-2 rounded-xl transition-all ${
            activeTab === 'home' ? 'bg-red-950/80 border border-red-800/80 text-red-400 shadow-lg shadow-red-950/80' : 'bg-transparent'
          }`}>
            <Home className="w-5 h-5" />
          </div>
          <span className="text-xs tracking-tight">Inicial</span>
        </button>

        {/* 2. Amigos */}
        <button
          onClick={onOpenFriends}
          className={`relative flex flex-col items-center justify-center space-y-1 py-1 px-4 rounded-2xl transition-all duration-200 active:scale-95 ${
            activeTab === 'friends'
              ? 'text-red-500 font-extrabold'
              : 'text-neutral-400 hover:text-white font-semibold'
          }`}
        >
          <div className={`p-2 rounded-xl transition-all relative ${
            activeTab === 'friends' ? 'bg-red-950/80 border border-red-800/80 text-red-400 shadow-lg shadow-red-950/80' : 'bg-transparent'
          }`}>
            <Users className="w-5 h-5" />
            {pendingRequestsCount > 0 ? (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-bounce shadow-md">
                {pendingRequestsCount}
              </span>
            ) : onlineFriendsCount > 0 ? (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#0B0B0E]" />
            ) : null}
          </div>
          <span className="text-xs tracking-tight">Amigos</span>
        </button>

        {/* 3. Perfil */}
        <button
          onClick={() => {
            if (currentUser) {
              onOpenProfile();
            } else {
              onOpenAuth();
            }
          }}
          className={`flex flex-col items-center justify-center space-y-1 py-1 px-4 rounded-2xl transition-all duration-200 active:scale-95 ${
            activeTab === 'profile'
              ? 'text-red-500 font-extrabold'
              : 'text-neutral-400 hover:text-white font-semibold'
          }`}
        >
          <div className={`p-2 rounded-xl transition-all ${
            activeTab === 'profile' ? 'bg-red-950/80 border border-red-800/80 text-red-400 shadow-lg shadow-red-950/80' : 'bg-transparent'
          }`}>
            <UserIcon className="w-5 h-5" />
          </div>
          <span className="text-xs tracking-tight">Perfil</span>
        </button>

      </div>
    </div>
  );
};
