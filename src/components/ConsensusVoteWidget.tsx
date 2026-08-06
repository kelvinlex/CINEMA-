import React from 'react';
import { Pause, CheckCircle2, AlertCircle, Users, Sparkles, Check } from 'lucide-react';
import { ConsensusVote, User } from '../types';

interface ConsensusVoteWidgetProps {
  vote: ConsensusVote | null | undefined;
  currentUser: User;
  onVote: (agree: boolean) => void;
  onRequestPause: () => void;
  isModerator: boolean;
}

export const ConsensusVoteWidget: React.FC<ConsensusVoteWidgetProps> = ({
  vote,
  currentUser,
  onVote,
  onRequestPause,
  isModerator
}) => {
  if (!vote || !vote.active) {
    return (
      <div className="bg-[#121217] border border-neutral-800 rounded-xl p-4 text-center">
        <div className="w-10 h-10 rounded-full bg-red-950/50 border border-red-900/40 flex items-center justify-center mx-auto mb-2 text-red-400">
          <Pause className="w-5 h-5" />
        </div>
        <h4 className="text-xs font-bold text-white">Sistema de Consenso para Pausa</h4>
        <p className="text-[11px] text-neutral-400 mt-1 max-w-sm mx-auto">
          Quer ir ao banheiro ou buscar pipoca sem perder o filme? Solicite uma votação. Se todos concordarem (100%), o filme será pausado automaticamente!
        </p>

        {!isModerator && (
          <button
            onClick={onRequestPause}
            className="mt-3 inline-flex items-center space-x-1.5 px-4 py-2 bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white font-semibold text-xs rounded-lg shadow-md shadow-red-950/60 transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-red-200" />
            <span>Pedir para Pausar 🍿</span>
          </button>
        )}
      </div>
    );
  }

  const hasAgreed = vote.agreedUserIds.includes(currentUser.id);
  const currentAgreed = vote.agreedUserIds.length;
  const percentage = Math.min(100, Math.round((currentAgreed / vote.totalNeeded) * 100));

  return (
    <div className="bg-gradient-to-br from-[#1A0A0E] to-[#121217] border border-red-800/60 rounded-xl p-4 shadow-xl animate-fade-in text-white">
      <div className="flex items-start justify-between mb-2">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-red-900/60 border border-red-700 text-red-300">
            <Pause className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>Votação em Andamento</span>
              <span className="text-[10px] bg-red-950 text-red-400 border border-red-800 px-2 py-0.5 rounded-full">
                100% Consenso
              </span>
            </h4>
            <p className="text-[11px] text-neutral-300">
              Solicitado por <strong className="text-red-400">{vote.requesterName}</strong>
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-xs font-mono font-bold text-red-400">
            {currentAgreed} / {vote.totalNeeded}
          </p>
          <p className="text-[10px] text-neutral-400">{percentage}% aceito</p>
        </div>
      </div>

      {/* Reason */}
      <div className="bg-black/40 border border-red-950 rounded-lg p-2.5 mb-3 text-xs text-neutral-200 italic">
        "{vote.reason}"
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2.5 bg-neutral-900 rounded-full overflow-hidden mb-3 p-0.5 border border-red-950">
        <div
          className="h-full bg-gradient-to-r from-red-700 via-red-500 to-red-400 rounded-full transition-all duration-300"
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Action buttons */}
      <div className="flex items-center justify-between pt-1">
        <span className="text-[11px] text-neutral-400 flex items-center gap-1">
          <Users className="w-3.5 h-3.5 text-red-400" />
          <span>Todos devem concordar para pausar</span>
        </span>

        {hasAgreed ? (
          <div className="flex items-center space-x-1 text-xs font-semibold text-green-400 bg-green-950/40 border border-green-800/50 px-3 py-1.5 rounded-lg">
            <Check className="w-3.5 h-3.5" />
            <span>Você Concordou!</span>
          </div>
        ) : (
          <button
            onClick={() => onVote(true)}
            className="flex items-center space-x-1.5 text-xs font-semibold bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 text-white px-4 py-1.5 rounded-lg shadow-md transition-all active:scale-95"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Concordar e Pausar</span>
          </button>
        )}
      </div>
    </div>
  );
};
