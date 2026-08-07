import React from 'react';
import { Sparkles, Film, User as UserIcon, LogOut, PlusCircle, Users, ArrowLeft } from 'lucide-react';
import { User } from '../types';

interface HeaderProps {
  currentUser: User | null;
  onOpenAuth: () => void;
  onOpenProfile: () => void;
  onOpenCreateRoom: () => void;
  onOpenDocModal?: () => void;
  onOpenFriends: () => void;
  onLogout: () => void;
  activeRoomId?: string;
  activeRoomTitle?: string;
  onLeaveRoom?: () => void;
  onOpenCineAI?: () => void;
  pendingRequestsCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenAuth,
  onOpenProfile,
  onOpenCreateRoom,
  onOpenFriends,
  onLogout,
  activeRoomId,
  activeRoomTitle,
  onLeaveRoom,
  onOpenCineAI,
  pendingRequestsCount
}) => {
  // Ultra-minimal header inside the Watch Room with clear exit action
  if (activeRoomTitle && onLeaveRoom) {
    return (
      <header className="sticky top-0 z-40 bg-[#0B0B0E]/95 backdrop-blur-md border-b border-red-950/70 px-4 py-2.5 text-white shadow-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <button
            onClick={onLeaveRoom}
            className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white border border-neutral-800 transition-colors flex items-center gap-1.5 text-xs font-semibold"
            title="Voltar para a Lista de Salas"
          >
            <ArrowLeft className="w-4 h-4 text-red-500" />
            <span className="hidden sm:inline">Sair da Sala</span>
          </button>
          
          <div className="flex items-center space-x-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500" />
            </span>
            <h2 className="text-xs sm:text-sm font-extrabold text-white truncate max-w-xs sm:max-w-md tracking-wide">
              {activeRoomTitle}
            </h2>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {/* Share WhatsApp Button */}
          <button
            onClick={() => {
              if (activeRoomId) {
                const roomUrl = `${window.location.origin}/?room=${activeRoomId}`;
                const text = `Vem assistir comigo no MovieMates! 🍿 Entrar na sala "${activeRoomTitle || 'Cinema'}": ${roomUrl}`;
                window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
              }
            }}
            className="flex items-center space-x-1 px-2.5 py-1.5 bg-green-950/80 hover:bg-green-900 border border-green-700/80 text-green-300 text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            title="Compartilhar no WhatsApp"
          >
            <span>WhatsApp 📱</span>
          </button>

          {/* Copy Link Button */}
          <button
            onClick={() => {
              if (activeRoomId) {
                const roomUrl = `${window.location.origin}/?room=${activeRoomId}`;
                navigator.clipboard.writeText(roomUrl);
                alert('🔗 Link da sala copiado! Compartilhe com seus amigos.');
              }
            }}
            className="flex items-center space-x-1 px-2.5 py-1.5 bg-purple-950/80 hover:bg-purple-900 border border-purple-700/80 text-purple-200 text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer"
            title="Copiar Link da Sala"
          >
            <span>Copiar Link 🔗</span>
          </button>

          <button
            onClick={onOpenFriends}
            className="flex items-center space-x-1.5 text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-neutral-300 px-3 py-1.5 rounded-xl border border-neutral-800 transition-colors"
          >
            <Users className="w-4 h-4 text-purple-400" />
            <span className="hidden sm:inline">Amigos</span>
          </button>
        </div>
      </header>
    );
  }

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0E]/95 backdrop-blur-md border-b border-red-950/60 px-4 py-3 text-white shadow-2xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Clean Logo & Brand */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onLeaveRoom && onLeaveRoom()}>
          <div className="relative group">
            <img
              src="/logo.jpeg"
              alt="MovieMates Logo"
              className="w-10 h-10 rounded-2xl object-cover border border-purple-500/50 shadow-lg shadow-purple-950/80 group-hover:scale-105 transition-all"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-purple-500 rounded-full border-2 border-[#0B0B0E] animate-pulse" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight bg-gradient-to-r from-white via-purple-100 to-cyan-400 bg-clip-text text-transparent">
              MovieMates
            </h1>
          </div>
        </div>

        {/* Right Action Controls */}
        <div className="flex items-center space-x-2 sm:space-x-3">
          {currentUser ? (
            <>
              {/* CineAI Bot Button */}
              {onOpenCineAI && (
                <button
                  onClick={onOpenCineAI}
                  className="flex items-center space-x-1.5 text-xs font-bold bg-purple-950/80 hover:bg-purple-900/90 text-purple-200 px-3 py-2 rounded-xl border border-purple-600/50 transition-all shadow-md shadow-purple-950/50 active:scale-95 animate-pulse"
                  title="CineAI - Recomendações de Filmes"
                >
                  <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                  <span className="hidden md:inline">CineAI 🤖</span>
                </button>
              )}

              {/* Amigos Button */}
              <button
                onClick={onOpenFriends}
                className="relative flex items-center space-x-1.5 text-xs font-extrabold bg-neutral-900 hover:bg-neutral-800 text-red-300 hover:text-red-200 px-3.5 py-2 rounded-xl border border-neutral-800 hover:border-red-900/60 transition-all shadow-sm active:scale-95"
                title="Lista de Amigos e Solicitações Pendentes"
              >
                <Users className="w-4 h-4 text-red-500 shrink-0" />
                <span>Amigos</span>
                {pendingRequestsCount && pendingRequestsCount > 0 ? (
                  <span className="ml-1 px-1.5 py-0.5 text-[10px] font-black bg-red-600 text-white rounded-full animate-bounce shadow-md">
                    {pendingRequestsCount}
                  </span>
                ) : null}
              </button>

              {/* Criar Sala Button */}
              <button
                onClick={onOpenCreateRoom}
                className="flex items-center space-x-1.5 text-xs font-extrabold bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white px-3.5 py-2 rounded-xl shadow-lg shadow-red-950/80 border border-red-600/50 transition-all active:scale-95"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Criar Sala</span>
              </button>

              {/* Clean Profile Text Button */}
              <button
                onClick={onOpenProfile}
                className="flex items-center space-x-1.5 bg-neutral-900 hover:bg-neutral-800 px-3 py-2 rounded-xl border border-neutral-800 hover:border-neutral-700 text-xs font-bold text-neutral-200 transition-all active:scale-95"
                title="Meu Perfil"
              >
                <UserIcon className="w-4 h-4 text-red-500" />
                <span className="hidden sm:inline max-w-[110px] truncate">{currentUser.name}</span>
              </button>

              <button
                onClick={onLogout}
                className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-900 rounded-xl transition-colors border border-transparent hover:border-neutral-800"
                title="Sair da conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center space-x-1.5 text-xs font-extrabold bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white px-4 py-2 rounded-xl shadow-lg shadow-red-950/80 transition-all"
            >
              <UserIcon className="w-4 h-4" />
              <span>Entrar / Cadastrar</span>
            </button>
          )}
        </div>

      </div>
    </header>
  );
};
