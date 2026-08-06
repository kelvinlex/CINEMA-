import React from 'react';
import { Crown, User as UserIcon, Shield, MicOff, Mic, UserX, Lock, Unlock } from 'lucide-react';
import { User, WatchRoom } from '../types';

interface MembersListProps {
  room: WatchRoom;
  currentUser: User;
  onToggleLockChat: () => void;
  onToggleMuteUser: (targetUserId: string) => void;
  onKickUser: (targetUserId: string) => void;
}

export const MembersList: React.FC<MembersListProps> = ({
  room,
  currentUser,
  onToggleLockChat,
  onToggleMuteUser,
  onKickUser
}) => {
  const isHost = room.hostId === currentUser.id;

  return (
    <div className="space-y-4 text-white">
      {/* Moderation Header Bar */}
      <div className="bg-[#121217] border border-red-950/60 rounded-xl p-3 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4 text-red-500" />
          <div>
            <h4 className="text-xs font-bold text-white">Painel de Moderação</h4>
            <p className="text-[10px] text-neutral-400">
              {isHost ? 'Você tem controle total da sala' : 'Apenas o Anfitrião pode aplicar ações'}
            </p>
          </div>
        </div>

        {isHost && (
          <button
            onClick={onToggleLockChat}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              room.isChatLocked
                ? 'bg-red-950 text-red-300 border-red-800'
                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-red-900'
            }`}
          >
            {room.isChatLocked ? (
              <>
                <Lock className="w-3.5 h-3.5 text-red-400" />
                <span>Chat Bloqueado</span>
              </>
            ) : (
              <>
                <Unlock className="w-3.5 h-3.5 text-neutral-400" />
                <span>Bloquear Chat</span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Members List */}
      <div className="space-y-2">
        <h5 className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Membros na Sala ({room.members.length})
        </h5>

        <div className="space-y-1.5">
          {room.members.map((member) => {
            const isMemberHost = member.id === room.hostId || member.role === 'moderator';
            const isMuted = room.mutedUserIds.includes(member.id);

            return (
              <div
                key={member.id}
                className="flex items-center justify-between p-2.5 rounded-xl bg-[#121217] border border-neutral-900 hover:border-red-950/50 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <img
                      src={member.avatar}
                      alt={member.name}
                      className="w-8 h-8 rounded-full object-cover border border-neutral-800"
                    />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-[#121217]" />
                  </div>

                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-semibold text-white">{member.name}</span>
                      {isMemberHost ? (
                        <span className="flex items-center gap-0.5 text-[10px] font-bold bg-red-950/80 text-red-400 border border-red-800/60 px-1.5 py-0.2 rounded">
                          <Crown className="w-3 h-3 text-red-400" />
                          <span>Anfitrião</span>
                        </span>
                      ) : (
                        <span className="text-[10px] bg-neutral-900 text-neutral-400 border border-neutral-800 px-1.5 py-0.2 rounded">
                          Espectador
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-neutral-400 max-w-[180px] truncate">
                      {member.bio || 'Membro do grupo'}
                    </p>
                  </div>
                </div>

                {/* Host Actions for other members */}
                {isHost && member.id !== currentUser.id && (
                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => onToggleMuteUser(member.id)}
                      className={`p-1.5 rounded-lg border text-xs transition-colors ${
                        isMuted
                          ? 'bg-red-950 text-red-400 border-red-800'
                          : 'bg-neutral-900 text-neutral-400 hover:text-white border-neutral-800'
                      }`}
                      title={isMuted ? 'Desmutar Usuário' : 'Mutar no Chat'}
                    >
                      {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    </button>

                    <button
                      onClick={() => onKickUser(member.id)}
                      className="p-1.5 rounded-lg bg-neutral-900 text-neutral-400 hover:text-red-400 border border-neutral-800 hover:border-red-900/60 transition-colors"
                      title="Expulsar da Sala"
                    >
                      <UserX className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
