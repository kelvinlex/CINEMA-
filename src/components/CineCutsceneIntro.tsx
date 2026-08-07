import React, { useState, useEffect } from 'react';
import { Film, Play, Popcorn, Volume2, VolumeX, Clapperboard, ChevronRight } from 'lucide-react';

interface CineCutsceneIntroProps {
  onStartQuiz: () => void;
}

export const CineCutsceneIntro: React.FC<CineCutsceneIntroProps> = ({ onStartQuiz }) => {
  const [step, setStep] = useState(0);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const timer1 = setTimeout(() => setStep(1), 1800);
    const timer2 = setTimeout(() => setStep(2), 3600);
    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 bg-[#0B0C10] flex flex-col items-center justify-center p-6 text-white overflow-hidden select-none">
      
      {/* Top Sound Toggle */}
      <button
        onClick={() => setMuted(!muted)}
        className="absolute top-6 right-6 p-3 rounded-full bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white transition-all backdrop-blur-md z-10"
        title={muted ? 'Som Desativado' : 'Som Ativado'}
      >
        {muted ? <VolumeX className="w-5 h-5 text-purple-400" /> : <Volume2 className="w-5 h-5 text-cyan-400" />}
      </button>

      {/* Main Cutscene Stage Container */}
      <div className="max-w-md w-full flex flex-col items-center text-center space-y-6 relative z-10 animate-fade-in">
        
        {/* Animated Movie Logo Badge */}
        <div className="relative group cursor-pointer" onClick={() => setStep(2)}>
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-1 bg-neutral-900 border border-neutral-800">
            <img
              src="/logo.jpeg"
              alt="MovieMates Logo"
              className="w-full h-full rounded-2xl object-cover border border-white/10 shadow-2xl"
            />
          </div>
          <span className="absolute -bottom-2 -right-2 bg-neutral-900 text-white p-2 rounded-xl border border-neutral-700">
            <Clapperboard className="w-4 h-4 text-purple-400" />
          </span>
        </div>

        {/* Cinematic Title & Tagline */}
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 bg-neutral-900 border border-neutral-800 px-3.5 py-1 rounded-full text-xs font-mono text-neutral-300">
            <span>MOVIEMATES APRESENTA</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            MovieMates
          </h1>

          <p className="text-xs sm:text-sm text-neutral-400 max-w-xs mx-auto leading-relaxed">
            Sua experiência definitiva de Watch Party, Cinema em Grupo e Reações em Tempo Real! 🍿✨
          </p>
        </div>

        {/* Step-by-step Animated Highlights */}
        <div className="w-full space-y-3 py-2">
          <div
            className={`p-3.5 rounded-2xl border transition-all duration-700 flex items-center space-x-3 text-left ${
              step >= 1
                ? 'bg-neutral-900 border-neutral-800 opacity-100 translate-y-0'
                : 'bg-neutral-900/30 border-transparent opacity-0 translate-y-4'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-purple-400 shrink-0">
              <Film className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Transmissão Sincronizada</h4>
              <p className="text-[11px] text-neutral-400">Assista filmes e vídeos com controle total do anfitrião</p>
            </div>
          </div>

          <div
            className={`p-3.5 rounded-2xl border transition-all duration-700 delay-300 flex items-center space-x-3 text-left ${
              step >= 2
                ? 'bg-neutral-900 border-neutral-800 opacity-100 translate-y-0'
                : 'bg-neutral-900/30 border-transparent opacity-0 translate-y-4'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-neutral-800 border border-neutral-700 flex items-center justify-center text-cyan-400 shrink-0">
              <Popcorn className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white">Reações Flutuantes no Vídeo</h4>
              <p className="text-[11px] text-neutral-400">Emojis animados subindo na tela em tempo real</p>
            </div>
          </div>
        </div>

        {/* Action Button: Continue to Quiz */}
        <button
          onClick={onStartQuiz}
          className="w-full py-4 bg-purple-600 hover:bg-purple-500 text-white font-black text-sm rounded-2xl border border-white/10 hover:scale-102 active:scale-95 transition-all flex items-center justify-center space-x-2.5 cursor-pointer shadow-lg"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Iniciar Quiz de Onboarding 🍿</span>
          <ChevronRight className="w-5 h-5" />
        </button>

      </div>

    </div>
  );
};
