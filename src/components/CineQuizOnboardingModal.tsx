import React, { useState } from 'react';
import { Film, Sparkles, CheckCircle2, ChevronRight, Award, UserCheck, Camera, Popcorn } from 'lucide-react';
import { User } from '../types';

interface CineQuizOnboardingModalProps {
  isOpen: boolean;
  onComplete: (newUser: User) => void;
}

interface Question {
  id: number;
  question: string;
  options: { text: string; category: string }[];
}

const QUIZ_QUESTIONS: Question[] = [
  {
    id: 1,
    question: 'Qual é o seu gênero de filme favorito para maratonas em grupo?',
    options: [
      { text: '🚀 Ficção Científica & Aventura', category: 'scifi' },
      { text: '😱 Terror & Suspense Alucinante', category: 'horror' },
      { text: '😂 Comédia & Divertido', category: 'comedy' },
      { text: '🍿 Animação & Fantasia Épica', category: 'animation' }
    ]
  },
  {
    id: 2,
    question: 'Como você prefere acompanhar uma sessão no CineParty?',
    options: [
      { text: '💬 Comentando cada detalhe no chat em tempo real', category: 'chat' },
      { text: '🔥 Reagindo com emojis flutuantes sobre a tela', category: 'reactions' },
      { text: '🍿 100% focado no filme, pipoca na mão', category: 'focus' },
      { text: '👑 Organizando a sala e controlando o player', category: 'host' }
    ]
  },
  {
    id: 3,
    question: 'Qual dessas obras-primas não pode faltar na sua lista de filmes?',
    options: [
      { text: '🌌 Interstellar / Blade Runner 2049', category: 'scifi' },
      { text: '🕶️ Matrix / O Poderoso Chefão', category: 'classic' },
      { text: '🕷️ Homem-Aranha no Aranhaverso', category: 'animation' },
      { text: '🔪 Pânico / Invocação do Mal', category: 'horror' }
    ]
  },
  {
    id: 4,
    question: 'Qual é o melhor momento para marcar uma Watch Party?',
    options: [
      { text: '🌙 Madrugada adentro no fim de semana', category: 'night' },
      { text: '🍿 Sexta-feira à noite com pizza e amigos', category: 'friday' },
      { text: '☀️ Domingo relaxante à tarde', category: 'relax' },
      { text: '⚡ Qualquer hora é hora de ver filme!', category: 'anytime' }
    ]
  },
  {
    id: 5,
    question: 'Qual snack é absolutamente indispensável durante o filme?',
    options: [
      { text: '🍿 Pipoca bem amanteigada e quentinha', category: 'popcorn' },
      { text: '🍫 Chocolate & Doces variados', category: 'sweets' },
      { text: '🍕 Pizza bem recheada', category: 'pizza' },
      { text: '🥤 Refrigerante trincando de gelado', category: 'drink' }
    ]
  },
  {
    id: 6,
    question: 'Qual diretor ou estilo de cinema chama mais sua atenção?',
    options: [
      { text: '🎬 Christopher Nolan (Plot twists e sci-fi)', category: 'scifi' },
      { text: '🩸 Quentin Tarantino (Diálogos e ação clássica)', category: 'action' },
      { text: '✨ Hayao Miyazaki (Animações poéticas e belas)', category: 'animation' },
      { text: '🌌 Denis Villeneuve (Estética visual imersiva)', category: 'scifi' }
    ]
  },
  {
    id: 7,
    question: 'Em uma transmissão em grupo, qual costuma ser o seu papel?',
    options: [
      { text: '👑 O Anfitrião que escolhe os melhores vídeos', category: 'host' },
      { text: '🧐 O Crítico que analisa direção e trilha sonora', category: 'critic' },
      { text: '😂 O Engraçado que faz piadas no chat', category: 'fun' },
      { text: '🍿 O Espectador atento que não perde nada', category: 'spectator' }
    ]
  },
  {
    id: 8,
    question: 'Como você reage quando acontece uma reviravolta chocante no filme?',
    options: [
      { text: '😱 Envio emojis de impacto flutuando no vídeo!', category: 'reactions' },
      { text: '💬 Digito imediatamente no chat pra teorizar', category: 'chat' },
      { text: '⏸️ Peço pausa no botão de consenso pra comentar', category: 'pause' },
      { text: '😲 Fico em choque absoluto em silêncio', category: 'focus' }
    ]
  },
  {
    id: 9,
    question: 'Qual era / década do cinema é a sua favorita?',
    options: [
      { text: '🚀 Anos 80 & 90 (Clássicos inesquecíveis)', category: 'retro' },
      { text: '🎬 Anos 2000 (Grandes franquias e ação)', category: 'millennium' },
      { text: '✨ Cinema Moderno (Tecnologia e neons vibrantes)', category: 'modern' },
      { text: '📽️ Todas as eras têm seus tesouros!', category: 'all' }
    ]
  },
  {
    id: 10,
    question: 'O que torna a experiência do CineParty perfeita para você?',
    options: [
      { text: '⚡ Sincronização em tempo real sem atrasos', category: 'tech' },
      { text: '👥 Amigos reunidos conversando e se divertindo', category: 'social' },
      { text: '🍿 Reações visuais e clima de cinema em casa', category: 'cinema' },
      { text: '🤖 Recomendações inteligentes e filas de vídeos', category: 'ai' }
    ]
  }
];

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=200&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&q=80',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80'
];

export const CineQuizOnboardingModal: React.FC<CineQuizOnboardingModalProps> = ({
  isOpen,
  onComplete
}) => {
  const [currentStep, setCurrentStep] = useState(0); // 0-9: quiz, 10: profile setup
  const [answers, setAnswers] = useState<Record<number, number>>({});
  
  // Profile form state
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState(PRESET_AVATARS[0]);
  const [bio, setBio] = useState('Apaixonado por filmes, séries e maratonar no CineParty! 🍿');

  if (!isOpen) return null;

  const currentQ = QUIZ_QUESTIONS[currentStep];

  const handleSelectOption = (optionIndex: number) => {
    setAnswers((prev) => ({ ...prev, [currentStep]: optionIndex }));
    if (currentStep < 9) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Finished all 10 questions -> proceed to profile creation
      setCurrentStep(10);
    }
  };

  const getRankBadge = () => {
    // Generate a cinematic rank based on answers
    const values = Object.values(answers);
    const hasScifi = values.some(v => v === 0);
    const hasReactions = values.some(v => v === 1);
    if (hasScifi && hasReactions) return { title: '🚀 Maratonista Futurista', desc: 'Especialista em sci-fi e reações vibrantes em grupo!' };
    if (hasScifi) return { title: '🌌 Cinéfilo de Elite', desc: 'Fã de plot twists impressionantes e ficção científica.' };
    return { title: '🍿 Mestre da Pipoca', desc: 'Pronto para comandar a sala e maratonar em alto estilo!' };
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = name.trim() || 'Cinéfilo CineParty';
    const randomCode = Math.floor(1000000 + Math.random() * 9000000).toString();
    const rank = getRankBadge();

    const newUser: User = {
      id: `user-${Date.now()}`,
      userCode: randomCode,
      name: finalName,
      email: `${finalName.toLowerCase().replace(/\s+/g, '')}@cineparty.app`,
      avatar: avatar,
      bio: `${bio} | Rank: ${rank.title}`,
      role: 'moderator'
    };

    onComplete(newUser);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg animate-fade-in">
      <div className="w-full max-w-xl bg-[#10121A] border border-purple-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        
        {/* Glowing Background Ambiance */}
        <div className="absolute -top-24 -left-24 w-60 h-60 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-60 h-60 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />

        {currentStep < 10 ? (
          /* QUIZ QUESTIONS PHASE */
          <div>
            {/* Header & Progress Bar */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-red-600 flex items-center justify-center shadow-lg shadow-purple-950/60">
                  <Popcorn className="w-5 h-5 text-white animate-bounce" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-white">Quiz CineParty 🎬</h3>
                  <p className="text-[11px] text-purple-300">Descubra seu perfil cinemático</p>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-purple-400 bg-purple-950/80 px-3 py-1 rounded-full border border-purple-800/60">
                Pergunta {currentStep + 1} de 10
              </span>
            </div>

            {/* Progress Bar Line */}
            <div className="w-full h-2 bg-neutral-900 rounded-full mb-6 overflow-hidden border border-neutral-800">
              <div
                className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-red-500 transition-all duration-300 rounded-full"
                style={{ width: `${((currentStep + 1) / 10) * 100}%` }}
              />
            </div>

            {/* Question Card */}
            <h4 className="text-base sm:text-lg font-bold text-white mb-5 leading-snug">
              {currentQ.question}
            </h4>

            {/* Options Grid */}
            <div className="space-y-3 mb-6">
              {currentQ.options.map((opt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSelectOption(idx)}
                  className="w-full p-3.5 sm:p-4 rounded-2xl bg-neutral-900/80 hover:bg-purple-950/60 border border-neutral-800 hover:border-purple-500/60 text-xs sm:text-sm font-medium text-left text-neutral-200 hover:text-white transition-all flex items-center justify-between group active:scale-98 shadow-sm"
                >
                  <span>{opt.text}</span>
                  <ChevronRight className="w-4 h-4 text-neutral-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all shrink-0" />
                </button>
              ))}
            </div>

          </div>
        ) : (
          /* PROFILE SETUP PHASE (Step 10) */
          <form onSubmit={handleSaveProfile} className="space-y-5 animate-fade-in">
            <div className="text-center mb-4">
              <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-red-600 text-white shadow-xl shadow-purple-950/60 mb-2">
                <Award className="w-8 h-8 animate-pulse" />
              </div>
              <h3 className="text-lg font-black text-white">Quiz Concluído! 🎉</h3>
              <p className="text-xs text-purple-300 mt-0.5">
                Seu Rank: <span className="font-bold text-purple-400">{getRankBadge().title}</span>
              </p>
            </div>

            {/* Avatar Selector */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-2 text-center">
                Escolha seu Avatar de Cinéfilo:
              </label>
              <div className="flex items-center justify-center space-x-3 mb-3">
                {PRESET_AVATARS.map((url, idx) => (
                  <img
                    key={idx}
                    src={url}
                    alt={`Avatar ${idx}`}
                    onClick={() => setAvatar(url)}
                    className={`w-11 h-11 rounded-full object-cover cursor-pointer border-2 transition-all ${
                      avatar === url
                        ? 'border-purple-500 scale-110 shadow-lg shadow-purple-950/80 ring-2 ring-purple-400'
                        : 'border-neutral-800 opacity-60 hover:opacity-100 hover:scale-105'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Name Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Seu Nome ou Apelido no CineParty:
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Carlos Anfitrião ou PipocaMaster"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-900/90 border border-neutral-800 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-purple-500 shadow-inner"
              />
            </div>

            {/* Bio Input */}
            <div>
              <label className="block text-xs font-semibold text-neutral-300 mb-1">
                Sua Frase de Apresentação (Bio):
              </label>
              <input
                type="text"
                placeholder="Ex: Pronto para maratonar filmes sci-fi em grupo!"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full bg-neutral-900/90 border border-neutral-800 focus:border-purple-500 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none shadow-inner"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-gradient-to-r from-purple-700 via-indigo-600 to-red-600 hover:from-purple-600 hover:to-red-500 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-xl shadow-purple-950/80 border border-purple-500/40 hover:scale-102 active:scale-95 transition-all flex items-center justify-center space-x-2"
            >
              <UserCheck className="w-5 h-5" />
              <span>Salvar Perfil e Entrar no CineParty ✨</span>
            </button>
          </form>
        )}

      </div>
    </div>
  );
};
