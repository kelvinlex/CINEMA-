import React, { useState, useRef, useEffect } from 'react';
import { Send, Image as ImageIcon, Smile, Lock, MessageSquare, Pause, Users, Info, Shield, Sparkles, CheckCircle2 } from 'lucide-react';
import { ChatMessage, User, WatchRoom, ConsensusVote } from '../types';
import { ConsensusVoteWidget } from './ConsensusVoteWidget';
import { MembersList } from './MembersList';

interface RealtimeChatProps {
  room: WatchRoom;
  messages: ChatMessage[];
  currentUser: User;
  onSendMessage: (text: string, imageUrl?: string) => void;
  onReaction: (messageId: string, emoji: string) => void;
  onRequestPauseVote: (reason?: string) => void;
  onVotePause: (agree: boolean) => void;
  onToggleLockChat: () => void;
  onToggleMuteUser: (targetUserId: string) => void;
  onKickUser: (targetUserId: string) => void;
}

const POPULAR_EMOJIS = ['❤️', '🍿', '🔥', '😂', '👏', '🎬'];

const STICKER_PRESETS = [
  'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=300&q=80',
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&q=80',
  'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=300&q=80'
];

export const RealtimeChat: React.FC<RealtimeChatProps> = ({
  room,
  messages,
  currentUser,
  onSendMessage,
  onReaction,
  onRequestPauseVote,
  onVotePause,
  onToggleLockChat,
  onToggleMuteUser,
  onKickUser
}) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'consensus' | 'members' | 'info'>('chat');
  const [text, setText] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [imageInput, setImageInput] = useState('');
  const [pauseReasonInput, setPauseReasonInput] = useState('Pausa rápida para buscar pipoca! 🍿');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const isMuted = room.mutedUserIds.includes(currentUser.id);
  const isChatLocked = room.isChatLocked && room.hostId !== currentUser.id;
  const isModerator = room.hostId === currentUser.id;

  // Auto-scroll chat to bottom when new message arrives
  useEffect(() => {
    if (activeTab === 'chat') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!text.trim() && !imageInput) || isMuted || isChatLocked) return;

    onSendMessage(text, imageInput || undefined);
    setText('');
    setImageInput('');
    setShowImagePicker(false);
    setShowEmojiPicker(false);
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          onSendMessage('', reader.result);
          setShowImagePicker(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const formatTimestamp = (ts: number) => {
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex-1 flex flex-col bg-[#0B0B0E] text-white overflow-hidden border-t border-red-950/40">
      
      {/* Navigation Tab Header */}
      <div className="bg-[#121217] px-3 py-2 border-b border-red-950/40 flex items-center justify-between">
        <div className="flex items-center space-x-1 sm:space-x-2">
          <button
            onClick={() => setActiveTab('chat')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'chat'
                ? 'bg-red-950/80 text-white border border-red-800/60 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5 text-red-500" />
            <span>Chat ({messages.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('consensus')}
            className={`relative flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'consensus'
                ? 'bg-red-950/80 text-white border border-red-800/60 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Pause className="w-3.5 h-3.5 text-red-500" />
            <span>Pausa / Votação</span>
            {room.consensusVote?.active && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('members')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'members'
                ? 'bg-red-950/80 text-white border border-red-800/60 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Users className="w-3.5 h-3.5 text-red-500" />
            <span>Membros ({room.members.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('info')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'info'
                ? 'bg-red-950/80 text-white border border-red-800/60 shadow-sm'
                : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
            }`}
          >
            <Info className="w-3.5 h-3.5 text-red-500" />
            <span className="hidden sm:inline">Sobre</span>
          </button>
        </div>
      </div>

      {/* Tab Body Contents */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        
        {/* TAB 1: CHAT */}
        {activeTab === 'chat' && (
          <div className="space-y-3">
            {messages.map((msg) => {
              if (msg.isSystem) {
                return (
                  <div
                    key={msg.id}
                    className="my-2 p-2.5 rounded-xl bg-red-950/30 border border-red-900/40 text-center text-xs text-red-300 shadow-sm animate-fade-in flex items-center justify-center space-x-2"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-red-400 shrink-0" />
                    <span>{msg.text}</span>
                  </div>
                );
              }

              const isMe = msg.userId === currentUser.id;

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} group animate-fade-in`}
                >
                  <div className="flex items-center space-x-2 mb-1 text-[10px] text-neutral-400">
                    <img
                      src={msg.userAvatar}
                      alt={msg.userName}
                      className="w-4 h-4 rounded-full object-cover border border-neutral-700"
                    />
                    <span className="font-semibold text-neutral-300">{msg.userName}</span>
                    {msg.userRole === 'moderator' ? (
                      <span className="text-[9px] bg-red-950 text-red-400 border border-red-800 px-1 rounded">
                        Anfitrião
                      </span>
                    ) : (
                      <span className="text-[9px] bg-neutral-900 text-neutral-400 px-1 rounded">
                        Espectador
                      </span>
                    )}
                    <span>{formatTimestamp(msg.timestamp)}</span>
                  </div>

                  <div
                    className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed shadow-md ${
                      isMe
                        ? 'bg-gradient-to-r from-red-800 to-red-700 text-white rounded-tr-none border border-red-600/50'
                        : 'bg-[#121217] text-neutral-200 rounded-tl-none border border-neutral-800'
                    }`}
                  >
                    {msg.text && <p className="whitespace-pre-wrap">{msg.text}</p>}
                    {msg.imageUrl && (
                      <img
                        src={msg.imageUrl}
                        alt="Anexo de Imagem"
                        className="mt-2 rounded-xl max-h-48 object-cover border border-black/40 shadow-md"
                      />
                    )}

                    {/* Reactions Pill Display */}
                    {msg.reactions && Object.keys(msg.reactions).length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2 pt-1 border-t border-white/10">
                        {Object.entries(msg.reactions).map(([emoji, userList]) => {
                          const users = (userList || []) as string[];
                          if (users.length === 0) return null;
                          return (
                            <button
                              key={emoji}
                              onClick={() => onReaction(msg.id, emoji)}
                              className="inline-flex items-center space-x-1 px-1.5 py-0.5 rounded-full bg-black/40 text-[10px] border border-white/10 hover:border-red-500"
                            >
                              <span>{emoji}</span>
                              <span className="font-bold">{users.length}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Reaction Toolbar Trigger */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1 mt-1 bg-neutral-900/90 border border-neutral-800 px-2 py-0.5 rounded-full text-[10px]">
                    {POPULAR_EMOJIS.map((e) => (
                      <button
                        key={e}
                        onClick={() => onReaction(msg.id, e)}
                        className="hover:scale-125 transition-transform p-0.5"
                      >
                        {e}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
        )}

        {/* TAB 2: CONSENSUS */}
        {activeTab === 'consensus' && (
          <div className="space-y-4">
            <ConsensusVoteWidget
              vote={room.consensusVote}
              currentUser={currentUser}
              onVote={onVotePause}
              onRequestPause={() => onRequestPauseVote(pauseReasonInput)}
              isModerator={isModerator}
            />

            {!isModerator && (
              <div className="bg-[#121217] border border-neutral-800 rounded-xl p-3 space-y-2">
                <label className="block text-xs font-semibold text-neutral-300">
                  Motivo do Pedido de Pausa:
                </label>
                <input
                  type="text"
                  value={pauseReasonInput}
                  onChange={(e) => setPauseReasonInput(e.target.value)}
                  placeholder="Ex: Pausa para buscar pipoca ou atender telefone..."
                  className="w-full bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                />
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MEMBERS */}
        {activeTab === 'members' && (
          <MembersList
            room={room}
            currentUser={currentUser}
            onToggleLockChat={onToggleLockChat}
            onToggleMuteUser={onToggleMuteUser}
            onKickUser={onKickUser}
          />
        )}

        {/* TAB 4: ROOM INFO */}
        {activeTab === 'info' && (
          <div className="space-y-3 bg-[#121217] border border-neutral-800 rounded-xl p-4 text-xs text-neutral-300">
            <h4 className="font-bold text-white text-sm">{room.title}</h4>
            <p>{room.description}</p>
            <div className="pt-2 border-t border-neutral-800 space-y-1.5 text-[11px]">
              <p><strong className="text-neutral-400">Anfitrião:</strong> {room.hostName}</p>
              <p><strong className="text-neutral-400">Categoria:</strong> {room.category}</p>
              <p><strong className="text-neutral-400">Tipo de Mídia:</strong> {room.mediaType.toUpperCase()}</p>
              <p className="truncate"><strong className="text-neutral-400">URL do Vídeo:</strong> {room.mediaUrl}</p>
            </div>
          </div>
        )}

      </div>

      {/* Input Bar (Only visible on Chat Tab) */}
      {activeTab === 'chat' && (
        <div className="bg-[#121217] p-3 border-t border-red-950/40">
          {isMuted || isChatLocked ? (
            <div className="bg-red-950/40 border border-red-900/60 rounded-xl p-2.5 text-center text-xs text-red-300 flex items-center justify-center space-x-2">
              <Lock className="w-4 h-4 text-red-400" />
              <span>{isMuted ? 'Você está mutado nesta sala.' : 'O chat foi bloqueado pelo moderador.'}</span>
            </div>
          ) : (
            <form onSubmit={handleSend} className="space-y-2">
              {/* Image attachment preview or URL input */}
              {showImagePicker && (
                <div className="p-2.5 bg-neutral-900 border border-neutral-800 rounded-xl space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-red-400">Anexar Imagem / Sticker</span>
                    <button onClick={() => setShowImagePicker(false)} className="text-neutral-400 hover:text-white text-[10px]">Fechar</button>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder="URL da Imagem..."
                      value={imageInput}
                      onChange={(e) => setImageInput(e.target.value)}
                      className="flex-1 bg-black/60 border border-neutral-800 rounded-lg px-2.5 py-1 text-xs focus:outline-none"
                    />
                    <label className="cursor-pointer bg-red-900/80 hover:bg-red-800 text-white px-2.5 py-1 rounded-lg font-semibold text-[11px]">
                      Galeria
                      <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                    </label>
                  </div>
                  <p className="text-[10px] text-neutral-400">Ou escolha um sticker recomendado:</p>
                  <div className="flex space-x-2">
                    {STICKER_PRESETS.map((url, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          onSendMessage('', url);
                          setShowImagePicker(false);
                        }}
                        className="w-12 h-12 rounded-lg overflow-hidden border border-neutral-700 hover:border-red-500"
                      >
                        <img src={url} alt="Sticker" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Emoji Picker */}
              {showEmojiPicker && (
                <div className="p-2 bg-neutral-900 border border-neutral-800 rounded-xl flex items-center justify-around">
                  {POPULAR_EMOJIS.map((e) => (
                    <button
                      key={e}
                      type="button"
                      onClick={() => {
                        setText((prev) => prev + e);
                        setShowEmojiPicker(false);
                      }}
                      className="text-lg hover:scale-125 transition-transform p-1"
                    >
                      {e}
                    </button>
                  ))}
                </div>
              )}

              {/* Input row */}
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowImagePicker(!showImagePicker)}
                  className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-900 rounded-xl transition-colors"
                  title="Anexar Imagem"
                >
                  <ImageIcon className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 text-neutral-400 hover:text-red-400 hover:bg-neutral-900 rounded-xl transition-colors"
                  title="Inserir Emoji"
                >
                  <Smile className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  placeholder="Comente sobre o filme..."
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  className="flex-1 bg-neutral-900 border border-neutral-800 focus:border-red-600 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none transition-colors"
                />

                <button
                  type="submit"
                  className="w-9 h-9 rounded-xl bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white flex items-center justify-center shadow-md shadow-red-950/60 transition-transform active:scale-95"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}
        </div>
      )}

    </div>
  );
};
