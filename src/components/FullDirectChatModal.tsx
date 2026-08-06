import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Film, Image, Smile, Sparkles, UserCheck, Shield, ChevronLeft, Phone, Video } from 'lucide-react';
import { User, Friend, DirectMessage } from '../types';

interface FullDirectChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User;
  friend: Friend | null;
  friends: Friend[];
  directMessages: DirectMessage[];
  activeRoomId: string | null;
  activeRoomTitle?: string;
  onSelectFriend: (friend: Friend) => void;
  onSendDirectMessage: (receiverId: string, text?: string, roomInvite?: { roomId: string; roomTitle: string }) => void;
  onJoinRoom: (roomId: string) => void;
}

export const FullDirectChatModal: React.FC<FullDirectChatModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  friend,
  friends,
  directMessages,
  activeRoomId,
  activeRoomTitle,
  onSelectFriend,
  onSendDirectMessage,
  onJoinRoom
}) => {
  const [messageInput, setMessageInput] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showImageInput, setShowImageInput] = useState(false);
  const [showEmojis, setShowEmojis] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [directMessages, friend]);

  if (!isOpen || !friend) return null;

  // Filter messages specifically for this friend
  const messages = directMessages.filter(
    (m) =>
      (m.senderId === currentUser.id && m.receiverId === friend.id) ||
      (m.senderId === friend.id && m.receiverId === currentUser.id)
  );

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() && !imageUrlInput.trim()) return;

    let textToSend = messageInput.trim();
    if (imageUrlInput.trim()) {
      textToSend += `\n[imagem: ${imageUrlInput.trim()}]`;
    }

    onSendDirectMessage(friend.id, textToSend);
    setMessageInput('');
    setImageUrlInput('');
    setShowImageInput(false);
  };

  const handleSendInvite = () => {
    if (!activeRoomId || !activeRoomTitle) return;
    onSendDirectMessage(friend.id, undefined, {
      roomId: activeRoomId,
      roomTitle: activeRoomTitle
    });
  };

  const QUICK_EMOJIS = ['🎬', '🍿', '❤️', '🔥', '😂', '👍', '🎉', '😱'];

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0B0E]/95 backdrop-blur-2xl flex flex-col text-white animate-fade-in overflow-hidden">
      
      {/* Top Header Bar */}
      <header className="sticky top-0 z-20 bg-[#121217]/90 backdrop-blur-md border-b border-red-950/60 px-4 py-3 flex items-center justify-between shadow-2xl">
        <div className="flex items-center space-x-3">
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-300 hover:text-white transition-colors border border-neutral-800 flex items-center gap-1 text-xs font-semibold"
          >
            <ChevronLeft className="w-4 h-4 text-red-500" />
            <span className="hidden sm:inline">Voltar</span>
          </button>

          <div className="flex items-center space-x-3">
            <div className="relative">
              <img
                src={friend.avatar}
                alt={friend.name}
                className="w-10 h-10 rounded-full object-cover border-2 border-red-600/80 shadow-lg shadow-red-950/50"
              />
              <span
                className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-[#121217] ${
                  friend.isOnline ? 'bg-green-500' : 'bg-neutral-500'
                }`}
              />
            </div>

            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm sm:text-base text-white">{friend.name}</h3>
                <span className="text-[10px] font-mono text-red-400 bg-red-950/80 border border-red-800/60 px-2 py-0.5 rounded-full font-bold">
                  ID: {friend.userCode}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 flex items-center space-x-1">
                <span className={`w-1.5 h-1.5 rounded-full ${friend.isOnline ? 'bg-green-500' : 'bg-neutral-500'}`} />
                <span>{friend.isOnline ? 'Online na CineParty' : 'Offline'}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Header Actions */}
        <div className="flex items-center space-x-2">
          {activeRoomId && activeRoomTitle && (
            <button
              onClick={handleSendInvite}
              className="flex items-center space-x-1.5 px-3 py-1.5 bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-bold text-xs rounded-xl shadow-md shadow-red-950/60 transition-all"
            >
              <Film className="w-4 h-4 text-amber-300" />
              <span className="hidden sm:inline">Convidar para Sala</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-colors border border-neutral-800"
            title="Fechar Chat Tela Cheia"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Fullscreen Body */}
      <div className="flex-1 flex max-w-7xl w-full mx-auto overflow-hidden">
        
        {/* Left Drawer / Sidebar for Quick Switching Friends */}
        <aside className="hidden md:flex flex-col w-72 bg-[#121217]/50 border-r border-red-950/40 p-4 space-y-3">
          <h4 className="text-xs font-extrabold text-neutral-400 uppercase tracking-wider flex items-center justify-between">
            <span>Conversas ({friends.length})</span>
            <Sparkles className="w-3.5 h-3.5 text-red-500" />
          </h4>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {friends.map((f) => {
              const isSelected = f.id === friend.id;
              return (
                <button
                  key={f.id}
                  onClick={() => onSelectFriend(f)}
                  className={`w-full flex items-center space-x-3 p-2.5 rounded-xl text-left border transition-all ${
                    isSelected
                      ? 'bg-red-950/80 border-red-700/80 text-white shadow-lg shadow-red-950/50'
                      : 'bg-neutral-900/60 border-neutral-800/80 hover:border-neutral-700 text-neutral-300'
                  }`}
                >
                  <div className="relative shrink-0">
                    <img src={f.avatar} alt={f.name} className="w-9 h-9 rounded-full object-cover" />
                    <span
                      className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-[#121217] ${
                        f.isOnline ? 'bg-green-500' : 'bg-neutral-500'
                      }`}
                    />
                  </div>
                  <div className="overflow-hidden flex-1">
                    <p className="font-bold text-xs truncate">{f.name}</p>
                    <p className="text-[10px] text-neutral-400 font-mono">ID: {f.userCode}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Chat Column (Expanded) */}
        <section className="flex-1 flex flex-col bg-[#0B0B0E]/80 h-full relative">
          
          {/* Chat Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            
            {/* Direct Chat Welcome Notice */}
            <div className="text-center py-6 space-y-2 max-w-sm mx-auto">
              <div className="w-16 h-16 mx-auto rounded-full bg-gradient-to-tr from-red-950 to-red-700 flex items-center justify-center shadow-xl shadow-red-950/60">
                <img src={friend.avatar} alt={friend.name} className="w-14 h-14 rounded-full object-cover" />
              </div>
              <h4 className="font-extrabold text-base text-white">{friend.name}</h4>
              <p className="text-xs text-neutral-400">
                Início do histórico de bate-papo privado. As mensagens são sincronizadas em tempo real.
              </p>
            </div>

            {messages.length === 0 ? (
              <div className="p-6 bg-neutral-900/40 border border-neutral-800 rounded-2xl text-center text-xs text-neutral-500">
                Nenhuma mensagem trocada ainda. Escreva uma mensagem abaixo!
              </div>
            ) : (
              messages.map((msg) => {
                const isMe = msg.senderId === currentUser.id;
                const formattedTime = new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-fade-in`}
                  >
                    <div className="flex items-end space-x-2 max-w-[85%] sm:max-w-[70%]">
                      {!isMe && (
                        <img
                          src={friend.avatar}
                          alt={friend.name}
                          className="w-7 h-7 rounded-full object-cover mb-1 border border-neutral-700"
                        />
                      )}

                      <div
                        className={`rounded-2xl p-3 sm:p-4 text-xs sm:text-sm space-y-2 shadow-xl ${
                          isMe
                            ? 'bg-gradient-to-br from-red-800 via-red-900 to-red-950 text-white rounded-br-none border border-red-700/60'
                            : 'bg-[#16161c] border border-neutral-800 text-neutral-200 rounded-bl-none'
                        }`}
                      >
                        {msg.text && <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>}

                        {/* Room Invite Box */}
                        {msg.roomInvite && (
                          <div className="bg-black/60 border border-red-700/80 rounded-xl p-3 space-y-2.5">
                            <div className="flex items-center space-x-2 text-amber-300 font-bold text-xs">
                              <Film className="w-4 h-4 text-amber-400 shrink-0" />
                              <span>Convite Especial de Cinema</span>
                            </div>
                            <p className="text-xs text-neutral-300">
                              Venha assistir <strong className="text-white">"{msg.roomInvite.roomTitle}"</strong> ao vivo comigo!
                            </p>
                            <button
                              onClick={() => {
                                onJoinRoom(msg.roomInvite!.roomId);
                                onClose();
                              }}
                              className="w-full text-center py-2 px-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs rounded-lg shadow-md transition-all active:scale-95"
                            >
                              🎬 Entrar na Sala Agora
                            </button>
                          </div>
                        )}

                        <div
                          className={`text-[10px] text-right font-mono ${
                            isMe ? 'text-red-300/80' : 'text-neutral-500'
                          }`}
                        >
                          {formattedTime}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Emoji Bar */}
          {showEmojis && (
            <div className="p-2 bg-[#121217] border-t border-neutral-800 flex items-center justify-center space-x-3 text-lg animate-fade-in">
              {QUICK_EMOJIS.map((emoji) => (
                <button
                  key={emoji}
                  onClick={() => {
                    setMessageInput((prev) => prev + emoji);
                    setShowEmojis(false);
                  }}
                  className="hover:scale-125 transition-transform"
                >
                  {emoji}
                </button>
              ))}
            </div>
          )}

          {/* Image URL Input Drawer */}
          {showImageInput && (
            <div className="p-3 bg-[#121217] border-t border-neutral-800 flex items-center space-x-2 animate-fade-in">
              <input
                type="text"
                placeholder="Cole o URL da imagem (http://...)..."
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-700 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-red-600"
              />
              <button
                type="button"
                onClick={() => setShowImageInput(false)}
                className="px-3 py-2 text-xs text-neutral-400 hover:text-white"
              >
                Cancelar
              </button>
            </div>
          )}

          {/* Bottom Send Input Bar */}
          <footer className="p-3 sm:p-4 bg-[#121217]/90 border-t border-neutral-800">
            <form onSubmit={handleSend} className="flex items-center space-x-2 max-w-4xl mx-auto">
              
              <button
                type="button"
                onClick={() => setShowEmojis(!showEmojis)}
                className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-amber-400 transition-colors border border-neutral-800"
                title="Emojis Rápidos"
              >
                <Smile className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={() => setShowImageInput(!showImageInput)}
                className="p-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-red-400 transition-colors border border-neutral-800"
                title="Anexar Imagem"
              >
                <Image className="w-5 h-5" />
              </button>

              <input
                type="text"
                placeholder={`Mensagem privada para ${friend.name}...`}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                className="flex-1 bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-xl px-4 py-3 text-xs sm:text-sm text-white focus:outline-none shadow-inner"
              />

              <button
                type="submit"
                disabled={!messageInput.trim() && !imageUrlInput.trim()}
                className="py-3 px-5 bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl shadow-lg shadow-red-950/80 flex items-center space-x-2 transition-all active:scale-95"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Enviar</span>
              </button>
            </form>
          </footer>

        </section>

      </div>

    </div>
  );
};
