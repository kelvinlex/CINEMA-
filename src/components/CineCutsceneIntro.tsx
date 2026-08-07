import React, { useState, useEffect } from 'react';
import { Film, Play, Sparkles, Popcorn, Volume2, VolumeX, Clapperboard, ChevronRight } from 'lucide-react';

interface CineCutsceneIntroProps {
  onStartQuiz: () => void;
}

export const CineCutsceneIntro: React.FC<CineCutsceneIntroProps> = ({ onStartQuiz }) => {
  const [step, setStep] = useState(0); // 0: Curtain/Title, 1: Presentation, 2: Ready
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
    <div className="fixed inset-0 z-50 bg-[#07080D] flex flex-col items-center justify-center p-6 text-white overflow-hidden select-none">
      
      {/* Dynamic Ambient Glow Background */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-cyan-600/15 rounded-full blur-[100px] pointer-events-none" />

      {/* Top Sound Toggle */}
      <button
        onClick={() => setMuted(!muted)}
        className="absolute top-6 right-6 p-3 rounded-full bg-neutral-900/80 border border-neutral-800 text-neutral-400 hover:text-white transition-all backdrop-blur-md z-10"
        title={muted ? 'Som Desativado' : 'Som Ativado'}
      >
        {muted ? <VolumeX className="w-5 h-5 text-purple-400" /> : <Volume2 className="w-5 h-5 text-cyan-400" />}
      </button>

      {/* Main Cutscene Stage Container */}
      <div className="max-w-md w-full flex flex-col items-center text-center space-y-6 relative z-10 animate-fade-in">
        
        {/* Animated Movie Logo Badge */}
        <div className="relative group cursor-pointer" onClick={() => setStep(2)}>
          <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl p-1 bg-gradient-to-tr from-purple-600 via-indigo-500 to-cyan-400 shadow-[0_0_50px_rgba(147,51,234,0.5)] animate-ambient-glow">
            <img
              src="/logo.jpeg"
              alt="MovieMates Logo"
              className="w-full h-full rounded-2xl object-cover border border-white/20 shadow-2xl"
            />
          </div>
          <span className="absolute -bottom-2 -right-2 bg-purple-600 text-white p-2 rounded-xl shadow-lg border border-purple-400 animate-bounce">
            <Clapperboard className="w-4 h-4" />
          </span>
        </div>

        {/* Cinematic Title & Tagline */}
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-2 bg-purple-950/80 border border-purple-800/60 px-3.5 py-1 rounded-full text-xs font-mono text-purple-300 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-spin" />
            <span>MOVIEMATES APRESENTA</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight bg-gradient-to-r from-white via-neutral-100 to-cyan-400 bg-clip-text text-transparent">
            MovieMates
          </h1>

          <p className="text-xs sm:text-sm text-neutral-300 max-w-xs mx-auto leading-relaxed">
            Sua experiência definitiva de Watch Party, Cinema em Grupo e Reações em Tempo Real! 🍿✨
          </p>
        </div>

        {/* Step-by-step Animated Highlights */}
        <div className="w-full space-y-3 py-2">
          <div
            className={`p-3.5 rounded-2xl border transition-all duration-700 flex items-center space-x-3 text-left ${
              step >= 1
                ? 'bg-neutral-900/80 border-purple-500/50 opacity-100 translate-y-0 shadow-lg'
                : 'bg-neutral-900/30 border-transparent opacity-0 translate-y-4'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-purple-950 border border-purple-700/60 flex items-center justify-center text-purple-400 shrink-0">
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
                ? 'bg-neutral-900/80 border-cyan-500/50 opacity-100 translate-y-0 shadow-lg'
                : 'bg-neutral-900/30 border-transparent opacity-0 translate-y-4'
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-700/60 flex items-center justify-center text-cyan-400 shrink-0">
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
          className="w-full py-4 bg-gradient-to-r from-purple-600 via-indigo-600 to-cyan-500 hover:from-purple-500 hover:to-cyan-400 text-white font-black text-sm rounded-2xl shadow-[0_10px_30px_rgba(147,51,234,0.4)] border border-white/20 hover:scale-102 active:scale-95 transition-all flex items-center justify-center space-x-2.5 cursor-pointer"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Iniciar Quiz de Onboarding 🍿</span>
          <ChevronRight className="w-5 h-5" />
        </button>

      </div>

    </div>
  );
};
