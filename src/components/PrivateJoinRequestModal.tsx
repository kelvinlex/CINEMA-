import React from 'react';
import { Lock, Check, X, User } from 'lucide-react';

interface JoinRequest {
  requesterUser: {
    id: string;
    name: string;
    avatar: string;
  };
  roomId: string;
  roomTitle: string;
}

interface PrivateJoinRequestModalProps {
  request: JoinRequest | null;
  onRespond: (requesterId: string, approved: boolean) => void;
}

export const PrivateJoinRequestModal: React.FC<PrivateJoinRequestModalProps> = ({
  request,
  onRespond
}) => {
  if (!request) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-[#121217] border border-red-900/80 rounded-2xl p-6 shadow-2xl text-white space-y-4">
        
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-950 via-red-900 to-red-600 flex items-center justify-center shadow-lg shadow-red-950/60">
            <Lock className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white">Solicitação de Entrada na Sala</h3>
            <p className="text-xs text-neutral-400">Sala Privada: {request.roomTitle}</p>
          </div>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 p-3 rounded-xl flex items-center space-x-3">
          <img
            src={request.requesterUser.avatar}
            alt={request.requesterUser.name}
            className="w-10 h-10 rounded-full object-cover border border-red-600/50"
          />
          <div>
            <p className="font-bold text-sm text-white">{request.requesterUser.name}</p>
            <p className="text-xs text-neutral-400">Deseja entrar na sua sala de exibição</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => onRespond(request.requesterUser.id, false)}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-neutral-300 font-semibold text-xs rounded-xl border border-neutral-800 transition-colors"
          >
            <X className="w-4 h-4 text-red-500" />
            <span>Recusar</span>
          </button>

          <button
            onClick={() => onRespond(request.requesterUser.id, true)}
            className="flex items-center justify-center space-x-1.5 py-2.5 px-4 bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-semibold text-xs rounded-xl shadow-md shadow-red-950/60 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>Permitir Entrada</span>
          </button>
        </div>

      </div>
    </div>
  );
};
