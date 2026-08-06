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
  activeRoomTitle?: string;
  onLeaveRoom?: () => void;
  onOpenCineAI?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onOpenAuth,
  onOpenProfile,
  onOpenCreateRoom,
  onOpenFriends,
  onLogout,
  activeRoomTitle,
  onLeaveRoom,
  onOpenCineAI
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
          <button
            onClick={onOpenFriends}
            className="flex items-center space-x-1.5 text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-red-300 px-3 py-1.5 rounded-xl border border-neutral-800 transition-colors"
          >
            <Users className="w-4 h-4 text-red-500" />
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
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-red-950 via-red-800 to-red-600 flex items-center justify-center shadow-lg shadow-red-950/80 border border-red-700/50 group-hover:scale-105 transition-all">
              <Film className="w-5 h-5 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-[#0B0B0E] animate-pulse" />
          </div>
          <div>
            <h1 className="font-black text-xl tracking-tight bg-gradient-to-r from-white via-neutral-100 to-red-400 bg-clip-text text-transparent">
              CineParty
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
                className="flex items-center space-x-1.5 text-xs font-extrabold bg-neutral-900 hover:bg-neutral-800 text-red-300 hover:text-red-200 px-3.5 py-2 rounded-xl border border-neutral-800 hover:border-red-900/60 transition-all shadow-sm active:scale-95"
                title="Lista de Amigos e Bate-Papo Privado"
              >
                <Users className="w-4 h-4 text-red-500 shrink-0" />
                <span>Amigos</span>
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
