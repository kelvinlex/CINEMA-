import React, { useState } from 'react';
import { X, Search, MessageSquare, Film, Users, UserCheck, ChevronLeft, UserPlus, Sparkles } from 'lucide-react';
import { User, Friend, DirectMessage, FriendRequest } from '../types';
import { UserProfilePreviewModal } from './UserProfilePreviewModal';

interface FriendsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  friends: Friend[];
  friendRequests?: FriendRequest[];
  directMessages: DirectMessage[];
  activeRoomId: string | null;
  activeRoomTitle?: string;
  onAddFriend: (friend: Friend) => void;
  onSendFriendRequest?: (userCodeOrId: string) => void;
  onAcceptFriendRequest?: (request: FriendRequest) => void;
  onDeclineFriendRequest?: (requestId: string) => void;
  onSendDirectMessage: (receiverId: string, text?: string, roomInvite?: { roomId: string; roomTitle: string }) => void;
  onJoinRoom: (roomId: string) => void;
  onOpenFullChat: (friend: Friend) => void;
}

import { getServerBaseUrl } from '../config';

export const FriendsModal: React.FC<FriendsModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  friends,
  friendRequests = [],
  directMessages,
  activeRoomId,
  activeRoomTitle,
  onAddFriend,
  onSendFriendRequest,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onSendDirectMessage,
  onJoinRoom,
  onOpenFullChat
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Omit<Friend, 'addedAt'>[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [previewUser, setPreviewUser] = useState<Omit<Friend, 'addedAt'> | null>(null);

  React.useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const q = searchQuery.trim();
    let isCancelled = false;

    fetch(`${getServerBaseUrl()}/api/users/search?q=${encodeURIComponent(q)}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!isCancelled && Array.isArray(data)) {
          const filtered = data.filter((u) => u.id !== currentUser.id);
          setSearchResults(filtered);
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [searchQuery, currentUser.id]);

  if (!isOpen) return null;

  const isAlreadyFriend = (userId: string) => friends.some((f) => f.id === userId);

  const handleAdd = (userToTrack: Omit<Friend, 'addedAt'>) => {
    onAddFriend({
      ...userToTrack,
      addedAt: Date.now()
    });
  };

  return (
    <>
      {/* Fullscreen View for Amigos */}
      <div className="fixed inset-0 z-50 bg-[#0B0B0E] flex flex-col text-white animate-fade-in overflow-hidden pb-20">
        
        {/* Top Header Bar */}
        <header className="sticky top-0 z-20 bg-[#121217]/95 backdrop-blur-md border-b border-red-950/60 px-4 sm:px-8 py-3.5 flex items-center justify-between shadow-2xl">
          <div className="flex items-center space-x-3">
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors border border-neutral-800 flex items-center gap-1.5 text-xs font-semibold"
            >
              <ChevronLeft className="w-4 h-4 text-red-500" />
              <span>Voltar</span>
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-950 via-purple-800 to-purple-600 flex items-center justify-center shadow-lg shadow-purple-950/80 border border-purple-700/50">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-black text-white tracking-tight">Comunidade de Amigos</h1>
                <p className="text-xs text-neutral-400">
                  Seu Código: <span className="font-mono text-purple-400 font-extrabold">{currentUser.userCode || '7492015'}</span>
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                const inviteUrl = `${window.location.origin}/?add=${currentUser.userCode}`;
                const text = `Me adicione no MovieMates para assistirmos filmes juntos! 🍿 Clique no link para me adicionar: ${inviteUrl}`;
                window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
              }}
              className="px-2.5 py-1.5 bg-green-950/90 hover:bg-green-900 border border-green-700/80 text-green-300 text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1"
              title="Enviar Convite no WhatsApp"
            >
              <span>WhatsApp 📱</span>
            </button>

            <button
              onClick={() => {
                const inviteUrl = `${window.location.origin}/?add=${currentUser.userCode}`;
                navigator.clipboard.writeText(inviteUrl);
                alert('🔗 Link de convite de amizade copiado! Compartilhe com seus amigos.');
              }}
              className="px-2.5 py-1.5 bg-purple-950/90 hover:bg-purple-900 border border-purple-700/80 text-purple-200 text-xs font-bold rounded-xl shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1"
              title="Copiar Link de Convite"
            >
              <span>Copiar Link 🔗</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
              title="Fechar Tela de Amigos"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Main Fullscreen Body Container */}
        <div className="flex-1 max-w-4xl w-full mx-auto flex flex-col p-4 sm:p-6 overflow-y-auto space-y-4">
          
          {/* Pending Friend Requests Section */}
          {friendRequests && friendRequests.length > 0 && (
            <div className="bg-purple-950/80 border border-purple-700/80 rounded-2xl p-4 space-y-3 shadow-xl animate-fade-in">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-purple-200 uppercase tracking-wider flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-purple-400" />
                  <span>Solicitações de Amizade Pendentes ({friendRequests.length})</span>
                </h4>
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-ping" />
              </div>

              <div className="space-y-2">
                {friendRequests.map((req) => (
                  <div
                    key={req.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between bg-neutral-900 border border-purple-800/60 p-3 rounded-xl gap-3 text-xs shadow-md"
                  >
                    <div className="flex items-center space-x-3">
                      <img
                        src={req.senderAvatar}
                        alt={req.senderName}
                        className="w-10 h-10 rounded-full object-cover border-2 border-purple-500 shadow-md"
                      />
                      <div>
                        <span className="font-bold text-white block text-xs sm:text-sm">{req.senderName}</span>
                        <span className="text-[11px] text-purple-300">
                          Quer te adicionar como amigo (Código: <span className="font-mono font-bold text-white">{req.senderCode}</span>)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0 self-end sm:self-auto">
                      <button
                        onClick={() => onAcceptFriendRequest && onAcceptFriendRequest(req)}
                        className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl shadow-md flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>Aceitar Pedido</span>
                      </button>

                      <button
                        onClick={() => onDeclineFriendRequest && onDeclineFriendRequest(req.id)}
                        className="px-3 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Recusar
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Top Search & Add Bar */}
          <div className="space-y-1">
            <label className="block text-xs font-extrabold text-neutral-300 uppercase tracking-wider">
              Buscar & Adicionar Novos Amigos
            </label>
            <div className="relative">
              <Search className="absolute left-4 top-3.5 w-4 h-4 text-neutral-400" />
              <input
                type="text"
                placeholder="Busque pelo Nome ou Código de Amigo com 7 dígitos (ex: 8472910)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#121217] border border-neutral-800 focus:border-red-600 rounded-2xl pl-11 pr-4 py-3 text-xs sm:text-sm text-white focus:outline-none shadow-inner"
              />
            </div>
          </div>

          {/* Search Results Drawer */}
          {searchQuery.trim() && (
            <div className="p-4 bg-[#121217] border border-neutral-800 rounded-2xl space-y-3 max-h-56 overflow-y-auto shadow-xl">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-extrabold text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Resultados da Busca</span>
                </h4>
              </div>

              {searchResults.length === 0 ? (
                <p className="text-xs text-neutral-500 py-2">Nenhum usuário encontrado com esse código ou nome.</p>
              ) : (
                searchResults.map((userResult) => {
                  const added = isAlreadyFriend(userResult.id);
                  return (
                    <div
                      key={userResult.id}
                      onClick={() => setPreviewUser(userResult)}
                      className="flex items-center justify-between bg-neutral-900/90 hover:bg-neutral-800 border border-neutral-800/80 p-3 rounded-xl text-xs transition-all cursor-pointer"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={userResult.avatar}
                          alt={userResult.name}
                          className="w-10 h-10 rounded-full object-cover border border-red-600/50"
                        />
                        <div>
                          <p className="font-bold text-sm text-white hover:text-red-400 transition-colors">{userResult.name}</p>
                          <p className="text-[11px] text-neutral-400 font-mono">ID: {userResult.userCode}</p>
                        </div>
                      </div>

                      {added ? (
                        <span className="text-xs text-green-400 flex items-center space-x-1 font-semibold px-3 py-1.5 bg-green-950/50 rounded-xl border border-green-800/40">
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Já é Amigo</span>
                        </span>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewUser(userResult);
                          }}
                          className="px-3.5 py-2 text-xs font-bold bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white rounded-xl transition-all shadow-md active:scale-95 flex items-center space-x-1"
                        >
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Ver Perfil</span>
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* Main Friends Vertical List */}
          <div className="flex-1 flex flex-col overflow-hidden pt-2">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800/80 px-1">
              <h3 className="text-xs sm:text-sm font-extrabold text-neutral-300 uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4 text-red-500" />
                <span>Lista de Amigos Adicionados ({friends.length})</span>
              </h3>
              <span className="text-xs text-neutral-500">Clique no ícone de Bate-Papo para conversar</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pt-3 pr-1">
              {friends.length === 0 ? (
                <div className="p-12 bg-[#121217]/60 border border-neutral-800 rounded-3xl text-center space-y-3 my-auto">
                  <div className="w-16 h-16 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center mx-auto">
                    <Users className="w-8 h-8 text-neutral-500" />
                  </div>
                  <h4 className="font-extrabold text-sm text-white">Sua lista de amigos está vazia</h4>
                  <p className="text-xs text-neutral-400 max-w-sm mx-auto leading-relaxed">
                    Pesquise acima pelo código de 7 dígitos para adicionar amigos e assistir conteúdos em grupo.
                  </p>
                </div>
              ) : (
                friends.map((friend) => (
                  <div
                    key={friend.id}
                    className="flex items-center justify-between p-3.5 sm:p-4 bg-[#121217] hover:bg-[#181820] border border-neutral-800/90 hover:border-red-900/80 rounded-2xl transition-all shadow-lg group"
                  >
                    {/* Left: Avatar with Online Ring */}
                    <div className="flex items-center space-x-3.5">
                      <button
                        onClick={() => setPreviewUser(friend)}
                        className="relative shrink-0 transition-transform active:scale-95"
                        title="Clique para abrir perfil completo"
                      >
                        <img
                          src={friend.avatar}
                          alt={friend.name}
                          className="w-12 h-12 sm:w-13 sm:h-13 rounded-full object-cover border-2 border-red-600/70 group-hover:border-red-500 transition-colors shadow-md"
                        />
                        <span
                          className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-[#121217] ${
                            friend.isOnline ? 'bg-green-500 shadow-md shadow-green-950' : 'bg-neutral-500'
                          }`}
                        />
                      </button>

                      {/* Middle: Name in Front, ID, and Status */}
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4
                            onClick={() => setPreviewUser(friend)}
                            className="font-extrabold text-sm sm:text-base text-white group-hover:text-red-400 transition-colors cursor-pointer"
                          >
                            {friend.name}
                          </h4>
                          <span className="text-[10px] font-mono text-red-400 bg-red-950/80 border border-red-900/60 px-2 py-0.5 rounded-full font-bold">
                            ID: {friend.userCode}
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 flex items-center space-x-1.5 mt-1">
                          <span className={`w-2 h-2 rounded-full ${friend.isOnline ? 'bg-green-500' : 'bg-neutral-500'}`} />
                          <span>{friend.isOnline ? 'Online na CineParty' : 'Offline no momento'}</span>
                        </p>
                      </div>
                    </div>

                    {/* Right: Direct Chat Button with Chat Icon */}
                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        onClick={() => {
                          setSelectedFriend(friend);
                          onOpenFullChat(friend);
                          onClose();
                        }}
                        className="flex items-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-red-800 via-red-700 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-extrabold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/80 transition-all active:scale-95 border border-red-500/40"
                        title="Abrir Bate-Papo Privado em Tela Cheia"
                      >
                        <MessageSquare className="w-4 h-4 text-white shrink-0" />
                        <span>Bate-Papo</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      </div>

      {/* User Profile Preview Backdrop Modal */}
      <UserProfilePreviewModal
        user={previewUser}
        isOpen={!!previewUser}
        onClose={() => setPreviewUser(null)}
        isFriend={previewUser ? isAlreadyFriend(previewUser.id) : false}
        currentUser={currentUser}
        activeRoomId={activeRoomId}
        activeRoomTitle={activeRoomTitle}
        onAddFriend={(u) => {
          handleAdd(u);
          setPreviewUser(null);
        }}
        onOpenChat={(u) => {
          if (!isAlreadyFriend(u.id)) {
            handleAdd(u);
          }
          const friendObj = friends.find((f) => f.id === u.id) || { ...u, addedAt: Date.now() };
          setSelectedFriend(friendObj);
          onOpenFullChat(friendObj);
          setPreviewUser(null);
          onClose();
        }}
        onInviteToRoom={(u) => {
          if (activeRoomId && activeRoomTitle) {
            onSendDirectMessage(u.id, undefined, {
              roomId: activeRoomId,
              roomTitle: activeRoomTitle
            });
          }
        }}
      />
    </>
  );
};
